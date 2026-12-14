# -*- coding: utf-8 -*-
"""
Database-driven Eligibility Evaluation Engine for SchemeFinder.
Reads scheme rules from MySQL `eligibility_criteria` & `eligibility_criteria_translations`
with zero hardcoded scheme-specific rules.
"""
from collections import defaultdict
from db import get_db_cursor
from i18n import (
    ELIGIBILITY_DISCLAIMER,
    REASON_TEMPLATES,
    RESULT_CATEGORIES,
    normalize_lang,
)


def _is_missing(val):
    if val is None:
        return True
    if isinstance(val, str) and val.strip() == "":
        return True
    return False


def _to_bool_str(val):
    if isinstance(val, bool):
        return "true" if val else "false"
    s = str(val).strip().lower()
    if s in ("true", "1", "yes"):
        return "true"
    if s in ("false", "0", "no"):
        return "false"
    return s


def _to_float(val):
    return float(str(val).strip())


def evaluate_criterion(operator, expected_value, user_value):
    """
    Evaluate a single criterion against user_value.
    Returns: True (satisfied), False (failed), or None (missing / unevaluable).
    """
    if _is_missing(user_value):
        return None

    op = operator.upper()
    exp = str(expected_value).strip()

    if op in ("EQUALS", "NOT_EQUALS"):
        if exp.lower() in ("true", "false"):
            u_norm = _to_bool_str(user_value)
            e_norm = exp.lower()
            matched = u_norm == e_norm
        else:
            u_norm = str(user_value).strip().lower()
            e_norm = exp.lower()
            matched = u_norm == e_norm
        return matched if op == "EQUALS" else (not matched)

    if op == "IN":
        allowed = [item.strip().lower() for item in exp.split(",") if item.strip()]
        u_norm = str(user_value).strip().lower()
        return u_norm in allowed

    # Numeric operators
    try:
        u_num = _to_float(user_value)
    except (ValueError, TypeError):
        return None

    if op == "GREATER_THAN":
        return u_num > _to_float(exp)
    if op == "GREATER_THAN_OR_EQUAL":
        return u_num >= _to_float(exp)
    if op == "LESS_THAN":
        return u_num < _to_float(exp)
    if op == "LESS_THAN_OR_EQUAL":
        return u_num <= _to_float(exp)
    if op == "BETWEEN":
        parts = [p.strip() for p in exp.split(",")]
        if len(parts) != 2:
            return None
        low, high = _to_float(parts[0]), _to_float(parts[1])
        return low <= u_num <= high

    return None


def fetch_schemes_and_rules(lang="en"):
    """Load all schemes with localized metadata and DB-driven eligibility rules."""
    code = normalize_lang(lang)
    with get_db_cursor(dictionary=True) as cursor:
        cursor.execute(
            """
            SELECT
                s.id,
                s.slug,
                s.government_level,
                s.state_name,
                s.applicable_states,
                s.official_apply_url,
                s.verification_status,
                st.name,
                st.short_summary,
                st.state_availability_label,
                ct.name AS category_name,
                sc.slug AS category_slug
            FROM schemes s
            JOIN scheme_translations st
              ON st.scheme_id = s.id AND st.language_code = %s
            JOIN scheme_categories sc
              ON sc.id = s.category_id
            JOIN category_translations ct
              ON ct.category_id = sc.id AND ct.language_code = %s
            ORDER BY s.id ASC
            """,
            (code, code),
        )
        schemes = cursor.fetchall()

        cursor.execute(
            """
            SELECT
                ec.id,
                ec.scheme_id,
                ec.rule_group_type,
                ec.group_code,
                ec.field_name,
                ec.operator,
                ec.expected_value,
                ec.is_state_restriction,
                ec.display_order,
                ect.label,
                ect.missing_prompt
            FROM eligibility_criteria ec
            JOIN eligibility_criteria_translations ect
              ON ect.criterion_id = ec.id AND ect.language_code = %s
            ORDER BY ec.scheme_id ASC, ec.display_order ASC, ec.id ASC
            """,
            (code,),
        )
        rules = cursor.fetchall()

    rules_by_scheme = defaultdict(list)
    for r in rules:
        rules_by_scheme[r["scheme_id"]].append(r)

    return schemes, rules_by_scheme


def evaluate_scheme(scheme, rules, profile, lang="en"):
    """
    Evaluate one scheme against a user profile dict using DB rules.
    Returns result dict with status: 'matches' | 'needs_more_info' | 'does_not_match'.
    """
    code = normalize_lang(lang)
    tpl = REASON_TEMPLATES[code]

    mandatory_rules = [r for r in rules if r["rule_group_type"] == "MANDATORY"]
    exclusion_rules = [r for r in rules if r["rule_group_type"] == "EXCLUSION"]
    alt_rules = [r for r in rules if r["rule_group_type"] == "ALTERNATIVE"]

    satisfied = []
    failed = []
    missing = []
    seen_missing_fields = set()

    def add_missing(rule):
        key = (rule["field_name"], rule["label"])
        if key not in seen_missing_fields:
            seen_missing_fields.add(key)
            missing.append(
                {
                    "field_name": rule["field_name"],
                    "label": rule["label"],
                    "prompt": rule["missing_prompt"],
                }
            )

    # 1. Evaluate MANDATORY rules
    mandatory_failed = False
    for rule in mandatory_rules:
        res = evaluate_criterion(
            rule["operator"], rule["expected_value"], profile.get(rule["field_name"])
        )
        if res is True:
            satisfied.append(rule["label"])
        elif res is False:
            mandatory_failed = True
            failed.append(rule["label"])
        else:
            add_missing(rule)

    # 2. Evaluate EXCLUSION rules (grouped by group_code; all rules in a group must match to exclude)
    excl_groups = defaultdict(list)
    for rule in exclusion_rules:
        excl_groups[rule["group_code"]].append(rule)

    exclusion_triggered = False
    for g_code, g_rules in excl_groups.items():
        results = [
            (
                r,
                evaluate_criterion(
                    r["operator"], r["expected_value"], profile.get(r["field_name"])
                ),
            )
            for r in g_rules
        ]
        if all(res is True for _, res in results):
            exclusion_triggered = True
            for r, _ in results:
                failed.append(f"{tpl['excluded_prefix']}{r['label']}")
        elif any(res is False for _, res in results):
            # Exclusion condition definitively not triggered -> safe
            pass
        else:
            for r, res in results:
                if res is None:
                    add_missing(r)

    # 3. Evaluate ALTERNATIVE rule groups (OR across group_code, AND within each group_code)
    alt_groups = defaultdict(list)
    for rule in alt_rules:
        alt_groups[rule["group_code"]].append(rule)

    alt_satisfied = len(alt_groups) == 0
    alt_all_failed = False

    if alt_groups:
        group_statuses = []
        alt_missing_candidates = []
        alt_failed_labels = []

        for g_code, g_rules in alt_groups.items():
            g_results = [
                (
                    r,
                    evaluate_criterion(
                        r["operator"], r["expected_value"], profile.get(r["field_name"])
                    ),
                )
                for r in g_rules
            ]
            if any(res is False for _, res in g_results):
                group_statuses.append("FALSE")
                for r, res in g_results:
                    if res is False:
                        alt_failed_labels.append(r["label"])
            elif all(res is True for _, res in g_results):
                group_statuses.append("TRUE")
                for r, _ in g_results:
                    satisfied.append(r["label"])
            else:
                group_statuses.append("MISSING")
                for r, res in g_results:
                    if res is None:
                        alt_missing_candidates.append(r)

        if "TRUE" in group_statuses:
            alt_satisfied = True
        elif all(st == "FALSE" for st in group_statuses):
            alt_all_failed = True
            if alt_failed_labels:
                failed.extend(alt_failed_labels)
            else:
                failed.append(tpl["all_alt_failed"])
        else:
            # At least one alternative group is still potentially satisfiable
            for r in alt_missing_candidates:
                add_missing(r)

    # Deduplicate while preserving order
    satisfied = list(dict.fromkeys(satisfied))
    failed = list(dict.fromkeys(failed))

    # 4. Classify into the exact 3 required categories
    if mandatory_failed or exclusion_triggered or alt_all_failed:
        status = "does_not_match"
        reason_summary = tpl["failed"].format(failed_count=len(failed))
    elif not missing and alt_satisfied:
        status = "matches"
        reason_summary = tpl["matched"].format(count=len(satisfied))
    else:
        status = "needs_more_info"
        reason_summary = tpl["needs_info"].format(missing_count=len(missing))

    return {
        "scheme_id": scheme["id"],
        "slug": scheme["slug"],
        "name": scheme["name"],
        "short_summary": scheme["short_summary"],
        "category_name": scheme["category_name"],
        "category_slug": scheme["category_slug"],
        "government_level": scheme["government_level"],
        "state_availability_label": scheme["state_availability_label"],
        "official_apply_url": scheme["official_apply_url"],
        "verification_status": scheme["verification_status"],
        "status": status,
        "reason_summary": reason_summary,
        "satisfied_conditions": satisfied,
        "missing_conditions": missing,
        "failed_conditions": failed,
    }


def check_eligibility_for_profile(profile, lang="en"):
    """
    Evaluate all schemes in the database against the given profile.
    Does NOT persist the profile anywhere.
    """
    code = normalize_lang(lang)
    schemes, rules_by_scheme = fetch_schemes_and_rules(code)

    matches = []
    needs_more_info = []
    does_not_match = []

    for scheme in schemes:
        rules = rules_by_scheme.get(scheme["id"], [])
        evaluated = evaluate_scheme(scheme, rules, profile, lang=code)
        if evaluated["status"] == "matches":
            matches.append(evaluated)
        elif evaluated["status"] == "needs_more_info":
            needs_more_info.append(evaluated)
        else:
            does_not_match.append(evaluated)

    return {
        "language": code,
        "disclaimer": ELIGIBILITY_DISCLAIMER[code],
        "category_labels": RESULT_CATEGORIES[code],
        "summary": {
            "total_schemes": len(schemes),
            "matches_count": len(matches),
            "needs_more_info_count": len(needs_more_info),
            "does_not_match_count": len(does_not_match),
        },
        "results": {
            "matches": matches,
            "needs_more_info": needs_more_info,
            "does_not_match": does_not_match,
        },
    }
