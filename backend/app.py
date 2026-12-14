# -*- coding: utf-8 -*-
"""
SchemeFinder Flask REST API Application.
"""
import re
from flask import Flask, jsonify, request
from flask_cors import CORS
from mysql.connector import Error as MySQLError

from config import Config
from db import test_db_connection
from eligibility_engine import check_eligibility_for_profile
from i18n import VALIDATION_MESSAGES, get_backend_i18n, normalize_lang
from queries import (
    get_available_states,
    get_beneficiaries,
    get_categories,
    get_scheme_by_slug,
    get_scheme_documents,
    list_schemes,
)


def create_app():
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})

    @app.errorhandler(MySQLError)
    def handle_db_error(_err):
        lang = normalize_lang(request.args.get("lang"))
        return (
            jsonify(
                {
                    "error": "database_error",
                    "message": VALIDATION_MESSAGES[lang]["db_error"],
                }
            ),
            500,
        )

    @app.get("/api/health")
    def health():
        try:
            db_info = test_db_connection()
            return (
                jsonify(
                    {
                        "status": "ok",
                        "service": "SchemeFinder API",
                        "database": "connected",
                        "scheme_count": db_info["scheme_count"],
                    }
                ),
                200,
            )
        except MySQLError:
            return (
                jsonify(
                    {
                        "status": "error",
                        "service": "SchemeFinder API",
                        "database": "disconnected",
                        "message": VALIDATION_MESSAGES["en"]["db_error"],
                    }
                ),
                503,
            )

    @app.get("/api/schemes")
    def api_list_schemes():
        lang = normalize_lang(request.args.get("lang"))
        q = request.args.get("q", "")
        category = request.args.get("category", "")
        state = request.args.get("state", "")
        gov_level = request.args.get("gov_level", "")
        beneficiary = request.args.get("beneficiary", "")
        featured_raw = request.args.get("featured", "")
        featured = True if featured_raw.lower() in ("1", "true", "yes") else None

        schemes = list_schemes(
            lang=lang,
            q=q,
            category=category,
            state=state,
            gov_level=gov_level,
            beneficiary=beneficiary,
            featured=featured,
        )
        return jsonify({"language": lang, "count": len(schemes), "schemes": schemes}), 200

    @app.get("/api/schemes/<slug>")
    def api_scheme_detail(slug):
        lang = normalize_lang(request.args.get("lang"))
        scheme = get_scheme_by_slug(slug, lang=lang)
        if not scheme:
            return (
                jsonify(
                    {
                        "error": "not_found",
                        "message": VALIDATION_MESSAGES[lang]["scheme_not_found"],
                    }
                ),
                404,
            )
        return jsonify({"language": lang, "scheme": scheme}), 200

    @app.get("/api/schemes/<slug>/documents")
    def api_scheme_documents(slug):
        lang = normalize_lang(request.args.get("lang"))
        scheme = get_scheme_by_slug(slug, lang=lang)
        if not scheme:
            return (
                jsonify(
                    {
                        "error": "not_found",
                        "message": VALIDATION_MESSAGES[lang]["scheme_not_found"],
                    }
                ),
                404,
            )
        docs = get_scheme_documents(scheme["id"], lang=lang)
        return (
            jsonify(
                {
                    "language": lang,
                    "scheme_slug": scheme["slug"],
                    "scheme_name": scheme["name"],
                    "count": len(docs),
                    "documents": docs,
                }
            ),
            200,
        )

    @app.get("/api/categories")
    def api_categories():
        lang = normalize_lang(request.args.get("lang"))
        categories = get_categories(lang=lang)
        return jsonify({"language": lang, "categories": categories}), 200

    @app.get("/api/beneficiaries")
    def api_beneficiaries():
        lang = normalize_lang(request.args.get("lang"))
        beneficiaries = get_beneficiaries(lang=lang)
        return jsonify({"language": lang, "beneficiaries": beneficiaries}), 200

    @app.get("/api/states")
    def api_states():
        lang = normalize_lang(request.args.get("lang"))
        states = get_available_states(lang=lang)
        return jsonify({"language": lang, "states": states}), 200

    @app.get("/api/i18n/<lang>")
    def api_i18n(lang):
        return jsonify(get_backend_i18n(lang)), 200

    @app.post("/api/eligibility/check")
    def api_eligibility_check():
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            lang = normalize_lang(request.args.get("lang"))
            return (
                jsonify(
                    {
                        "error": "validation_error",
                        "message": VALIDATION_MESSAGES[lang]["invalid_json"],
                    }
                ),
                400,
            )

        lang = normalize_lang(payload.get("lang") or request.args.get("lang"))
        profile = payload.get("profile") if isinstance(payload.get("profile"), dict) else payload
        msgs = VALIDATION_MESSAGES[lang]
        errors = {}

        # Validate numeric fields when provided
        age_val = profile.get("age")
        if age_val not in (None, ""):
            try:
                age_num = float(age_val)
                if age_num < 0 or age_num > 120:
                    errors["age"] = msgs["invalid_age"]
            except (ValueError, TypeError):
                errors["age"] = msgs["invalid_age"]

        inc_val = profile.get("annual_income")
        if inc_val not in (None, ""):
            try:
                if float(inc_val) < 0:
                    errors["annual_income"] = msgs["invalid_income"]
            except (ValueError, TypeError):
                errors["annual_income"] = msgs["invalid_income"]

        land_val = profile.get("land_area_acres")
        if land_val not in (None, ""):
            try:
                if float(land_val) < 0:
                    errors["land_area_acres"] = msgs["invalid_land"]
            except (ValueError, TypeError):
                errors["land_area_acres"] = msgs["invalid_land"]

        if errors:
            return jsonify({"error": "validation_error", "errors": errors}), 400

        result = check_eligibility_for_profile(profile, lang=lang)
        return jsonify(result), 200

    @app.post("/api/contact")
    def api_contact():
        payload = request.get_json(silent=True)
        lang = normalize_lang(
            (payload.get("lang") if isinstance(payload, dict) else None)
            or request.args.get("lang")
        )
        msgs = VALIDATION_MESSAGES[lang]

        if not isinstance(payload, dict):
            return jsonify({"error": "validation_error", "message": msgs["invalid_json"]}), 400

        name = str(payload.get("name", "")).strip()
        email = str(payload.get("email", "")).strip()
        subject = str(payload.get("subject", "")).strip()
        message = str(payload.get("message", "")).strip()

        errors = {}
        if len(name) < 2:
            errors["name"] = msgs["contact_name_required"]
        if not email or not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
            errors["email"] = msgs["contact_email_invalid"]
        if len(subject) < 2:
            errors["subject"] = msgs["contact_subject_required"]
        if len(message) < 10:
            errors["message"] = msgs["contact_message_required"]

        if errors:
            return jsonify({"error": "validation_error", "errors": errors}), 400

        # Privacy & Security: Do NOT store contact personal information permanently
        return jsonify({"status": "ok", "message": msgs["contact_success"]}), 200

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host=Config.FLASK_HOST, port=Config.FLASK_PORT, debug=Config.FLASK_DEBUG)
