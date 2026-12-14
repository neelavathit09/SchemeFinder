# -*- coding: utf-8 -*-
"""
Parameterized SQL query helpers for schemes, categories, beneficiaries, states, documents, and sources.
"""
from db import get_db_cursor
from i18n import normalize_lang


def get_categories(lang="en"):
    code = normalize_lang(lang)
    with get_db_cursor(dictionary=True) as cursor:
        cursor.execute(
            """
            SELECT
                sc.id,
                sc.slug,
                sc.icon_name,
                sc.display_order,
                ct.name,
                ct.description,
                COUNT(s.id) AS scheme_count
            FROM scheme_categories sc
            JOIN category_translations ct
              ON ct.category_id = sc.id AND ct.language_code = %s
            LEFT JOIN schemes s
              ON s.category_id = sc.id
            GROUP BY sc.id, sc.slug, sc.icon_name, sc.display_order, ct.name, ct.description
            ORDER BY sc.display_order ASC
            """,
            (code,),
        )
        return cursor.fetchall()


def get_beneficiaries(lang="en"):
    code = normalize_lang(lang)
    with get_db_cursor(dictionary=True) as cursor:
        cursor.execute(
            """
            SELECT
                sb.id,
                sb.slug,
                bt.name,
                COUNT(sbm.scheme_id) AS scheme_count
            FROM scheme_beneficiaries sb
            JOIN beneficiary_translations bt
              ON bt.beneficiary_id = sb.id AND bt.language_code = %s
            LEFT JOIN scheme_beneficiary_mapping sbm
              ON sbm.beneficiary_id = sb.id
            GROUP BY sb.id, sb.slug, bt.name
            ORDER BY bt.name ASC
            """,
            (code,),
        )
        return cursor.fetchall()


def get_available_states(lang="en"):
    code = normalize_lang(lang)
    with get_db_cursor(dictionary=True) as cursor:
        cursor.execute(
            """
            SELECT
                s.state_name,
                COUNT(*) AS scheme_count
            FROM schemes s
            GROUP BY s.state_name
            ORDER BY CASE WHEN s.state_name = 'All India' THEN 0 ELSE 1 END, s.state_name ASC
            """
        )
        rows = cursor.fetchall()
    # Provide clean localized labels for state dropdown
    labels = {
        "en": {"All India": "All India (Central Schemes)", "Karnataka": "Karnataka"},
        "kn": {"All India": "ಭಾರತದಾದ್ಯಂತ (ಕೇಂದ್ರ ಯೋಜನೆಗಳು)", "Karnataka": "ಕರ್ನಾಟಕ"},
        "hi": {"All India": "संपूर्ण भारत (केंद्रीय योजनाएं)", "Karnataka": "कर्नाटक"},
    }
    state_labels = labels[code]
    for r in rows:
        r["label"] = state_labels.get(r["state_name"], r["state_name"])
    return rows


def list_schemes(
    lang="en",
    q="",
    category="",
    state="",
    gov_level="",
    beneficiary="",
    featured=None,
):
    code = normalize_lang(lang)
    where_clauses = []
    params = [code, code, code]  # for st, ct, bt joins

    if q and q.strip():
        like_term = f"%{q.strip()}%"
        where_clauses.append(
            """(
                st.name LIKE %s
                OR st.short_summary LIKE %s
                OR st.description LIKE %s
                OR st.benefits LIKE %s
                OR st.department LIKE %s
                OR EXISTS (
                    SELECT 1 FROM scheme_translations st_en
                    WHERE st_en.scheme_id = s.id AND st_en.language_code = 'en'
                      AND (st_en.name LIKE %s OR st_en.short_summary LIKE %s OR st_en.benefits LIKE %s)
                )
                OR EXISTS (
                    SELECT 1 FROM scheme_tag_mapping stm2
                    JOIN scheme_tags tg2 ON tg2.id = stm2.tag_id
                    WHERE stm2.scheme_id = s.id AND tg2.tag_name LIKE %s
                )
            )"""
        )
        params.extend([like_term] * 9)

    if category and category.strip():
        where_clauses.append("sc.slug = %s")
        params.append(category.strip())

    if state and state.strip():
        st_val = state.strip()
        if st_val == "Karnataka_All":
            # Both Karnataka-specific and All India schemes applicable in Karnataka
            where_clauses.append("(s.state_name = 'Karnataka' OR s.state_name = 'All India')")
        else:
            where_clauses.append("s.state_name = %s")
            params.append(st_val)

    if gov_level and gov_level.strip().upper() in ("CENTRAL", "STATE"):
        where_clauses.append("s.government_level = %s")
        params.append(gov_level.strip().upper())

    if beneficiary and beneficiary.strip():
        where_clauses.append(
            """EXISTS (
                SELECT 1 FROM scheme_beneficiary_mapping sbm_f
                JOIN scheme_beneficiaries sb_f ON sb_f.id = sbm_f.beneficiary_id
                WHERE sbm_f.scheme_id = s.id AND sb_f.slug = %s
            )"""
        )
        params.append(beneficiary.strip())

    if featured is True:
        where_clauses.append("s.is_featured = 1")

    where_sql = f"WHERE {' AND '.join(where_clauses)}" if where_clauses else ""

    sql = f"""
        SELECT
            s.id,
            s.slug,
            s.government_level,
            s.state_name,
            s.applicable_states,
            s.is_featured,
            s.official_apply_url,
            s.verification_status,
            DATE_FORMAT(s.last_verified_date, '%Y-%m-%d') AS last_verified_date,
            sc.slug AS category_slug,
            sc.icon_name AS category_icon,
            ct.name AS category_name,
            st.name,
            st.short_summary,
            st.department,
            st.benefits,
            st.state_availability_label,
            GROUP_CONCAT(DISTINCT bt.name ORDER BY bt.name SEPARATOR ', ') AS beneficiaries_label,
            GROUP_CONCAT(DISTINCT sb.slug ORDER BY sb.slug SEPARATOR ',') AS beneficiary_slugs,
            (SELECT COUNT(*) FROM scheme_documents sd WHERE sd.scheme_id = s.id) AS document_count
        FROM schemes s
        JOIN scheme_translations st
          ON st.scheme_id = s.id AND st.language_code = %s
        JOIN scheme_categories sc
          ON sc.id = s.category_id
        JOIN category_translations ct
          ON ct.category_id = sc.id AND ct.language_code = %s
        LEFT JOIN scheme_beneficiary_mapping sbm
          ON sbm.scheme_id = s.id
        LEFT JOIN scheme_beneficiaries sb
          ON sb.id = sbm.beneficiary_id
        LEFT JOIN beneficiary_translations bt
          ON bt.beneficiary_id = sb.id AND bt.language_code = %s
        {where_sql}
        GROUP BY
            s.id, s.slug, s.government_level, s.state_name, s.applicable_states,
            s.is_featured, s.official_apply_url, s.verification_status, s.last_verified_date,
            sc.slug, sc.icon_name, ct.name, st.name, st.short_summary,
            st.department, st.benefits, st.state_availability_label
        ORDER BY s.is_featured DESC, s.id ASC
    """
    with get_db_cursor(dictionary=True) as cursor:
        cursor.execute(sql, tuple(params))
        rows = cursor.fetchall()
        for r in rows:
            r["is_featured"] = bool(r["is_featured"])
            r["beneficiary_slugs"] = (
                r["beneficiary_slugs"].split(",") if r["beneficiary_slugs"] else []
            )
        return rows


def get_scheme_documents(scheme_id, lang="en"):
    code = normalize_lang(lang)
    with get_db_cursor(dictionary=True) as cursor:
        cursor.execute(
            """
            SELECT
                sd.id,
                sd.doc_key,
                sd.requirement_status,
                sd.source_reference,
                sd.display_order,
                sdt.document_name,
                sdt.condition_note
            FROM scheme_documents sd
            JOIN scheme_document_translations sdt
              ON sdt.document_id = sd.id AND sdt.language_code = %s
            WHERE sd.scheme_id = %s
            ORDER BY sd.display_order ASC, sd.id ASC
            """,
            (code, scheme_id),
        )
        return cursor.fetchall()


def get_scheme_by_slug(slug, lang="en"):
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
                s.is_featured,
                s.official_apply_url,
                s.verification_status,
                DATE_FORMAT(s.last_verified_date, '%Y-%m-%d') AS last_verified_date,
                sc.slug AS category_slug,
                sc.icon_name AS category_icon,
                ct.name AS category_name,
                st.name,
                st.short_summary,
                st.description,
                st.department,
                st.benefits,
                st.eligibility_summary,
                st.application_procedure,
                st.state_availability_label,
                st.verification_notes
            FROM schemes s
            JOIN scheme_translations st
              ON st.scheme_id = s.id AND st.language_code = %s
            JOIN scheme_categories sc
              ON sc.id = s.category_id
            JOIN category_translations ct
              ON ct.category_id = sc.id AND ct.language_code = %s
            WHERE s.slug = %s
            LIMIT 1
            """,
            (code, code, slug.strip()),
        )
        scheme = cursor.fetchone()
        if not scheme:
            return None

        scheme["is_featured"] = bool(scheme["is_featured"])

        cursor.execute(
            """
            SELECT sb.slug, bt.name
            FROM scheme_beneficiary_mapping sbm
            JOIN scheme_beneficiaries sb ON sb.id = sbm.beneficiary_id
            JOIN beneficiary_translations bt ON bt.beneficiary_id = sb.id AND bt.language_code = %s
            WHERE sbm.scheme_id = %s
            ORDER BY bt.name ASC
            """,
            (code, scheme["id"]),
        )
        scheme["beneficiaries"] = cursor.fetchall()

        cursor.execute(
            """
            SELECT tg.tag_name
            FROM scheme_tag_mapping stm
            JOIN scheme_tags tg ON tg.id = stm.tag_id
            WHERE stm.scheme_id = %s
            ORDER BY tg.tag_name ASC
            """,
            (scheme["id"],),
        )
        scheme["tags"] = [row["tag_name"] for row in cursor.fetchall()]

        cursor.execute(
            """
            SELECT
                id,
                source_title,
                source_url,
                source_type,
                verification_status,
                DATE_FORMAT(verified_date, '%Y-%m-%d') AS verified_date,
                notes
            FROM scheme_sources
            WHERE scheme_id = %s
            ORDER BY id ASC
            """,
            (scheme["id"],),
        )
        scheme["sources"] = cursor.fetchall()

        cursor.execute(
            """
            SELECT
                ec.id,
                ec.rule_group_type,
                ec.group_code,
                ec.field_name,
                ec.operator,
                ec.expected_value,
                ec.is_state_restriction,
                ect.label
            FROM eligibility_criteria ec
            JOIN eligibility_criteria_translations ect
              ON ect.criterion_id = ec.id AND ect.language_code = %s
            WHERE ec.scheme_id = %s
            ORDER BY ec.display_order ASC, ec.id ASC
            """,
            (code, scheme["id"]),
        )
        scheme["eligibility_criteria"] = cursor.fetchall()

    scheme["documents"] = get_scheme_documents(scheme["id"], code)
    return scheme
