# -*- coding: utf-8 -*-
"""
Comprehensive backend & database test suite for SchemeFinder.
Tests MySQL connectivity, exact 25 scheme count, search/filtering,
multilingual EN/KN/HI records, documents, eligibility engine operators,
missing info handling, and all 5 sample citizen profiles.
"""
import json
import os
import sys

import pytest

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND_DIR = os.path.join(PROJECT_ROOT, "backend")
sys.path.insert(0, BACKEND_DIR)

from app import create_app  # noqa: E402
from db import test_db_connection as check_db_connection  # noqa: E402
from eligibility_engine import evaluate_criterion  # noqa: E402
from i18n import ELIGIBILITY_DISCLAIMER  # noqa: E402


@pytest.fixture(scope="module")
def client():
    app = create_app()
    app.config["TESTING"] = True
    with app.test_client() as c:
        yield c


@pytest.fixture(scope="module")
def sample_profiles():
    path = os.path.join(PROJECT_ROOT, "tests", "sample_profiles.json")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def test_database_connectivity_and_exact_scheme_count(client):
    db_info = check_db_connection()
    assert db_info["connected"] is True
    assert db_info["scheme_count"] == 25

    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.get_json()
    assert data["status"] == "ok"
    assert data["database"] == "connected"
    assert data["scheme_count"] == 25


def test_list_all_25_unique_schemes_and_distribution(client):
    res = client.get("/api/schemes?lang=en")
    assert res.status_code == 200
    data = res.get_json()
    assert data["count"] == 25
    schemes = data["schemes"]
    slugs = [s["slug"] for s in schemes]
    assert len(set(slugs)) == 25

    central = [s for s in schemes if s["government_level"] == "CENTRAL"]
    state = [s for s in schemes if s["government_level"] == "STATE"]
    assert len(central) == 14
    assert len(state) == 11


def test_multilingual_schemes_en_kn_hi(client):
    for lang in ("en", "kn", "hi"):
        res = client.get(f"/api/schemes?lang={lang}")
        assert res.status_code == 200
        data = res.get_json()
        assert data["language"] == lang
        assert data["count"] == 25
        for s in data["schemes"]:
            assert s["name"].strip() != ""
            assert s["short_summary"].strip() != ""
            assert s["category_name"].strip() != ""

    # Confirm Kannada and Hindi differ from English for PM-KISAN
    en_doc = client.get("/api/schemes/pm-kisan?lang=en").get_json()["scheme"]
    kn_doc = client.get("/api/schemes/pm-kisan?lang=kn").get_json()["scheme"]
    hi_doc = client.get("/api/schemes/pm-kisan?lang=hi").get_json()["scheme"]
    assert en_doc["name"] != kn_doc["name"]
    assert en_doc["name"] != hi_doc["name"]


def test_search_and_filters(client):
    # Keyword search
    res = client.get("/api/schemes?q=KISAN&lang=en")
    assert res.status_code == 200
    slugs = [s["slug"] for s in res.get_json()["schemes"]]
    assert "pm-kisan" in slugs

    # Category filter
    res_cat = client.get("/api/schemes?category=education&lang=en")
    assert res_cat.status_code == 200
    edu_schemes = res_cat.get_json()["schemes"]
    assert len(edu_schemes) >= 2
    assert all(s["category_slug"] == "education" for s in edu_schemes)

    # State & Gov level filter
    res_ka = client.get("/api/schemes?gov_level=STATE&state=Karnataka&lang=en")
    assert res_ka.status_code == 200
    ka_schemes = res_ka.get_json()["schemes"]
    assert len(ka_schemes) == 11
    assert all(s["state_name"] == "Karnataka" for s in ka_schemes)

    # Beneficiary filter
    res_ben = client.get("/api/schemes?beneficiary=senior-citizens&lang=en")
    assert res_ben.status_code == 200
    ben_slugs = [s["slug"] for s in res_ben.get_json()["schemes"]]
    assert "ignoaps" in ben_slugs
    assert "sandhya-suraksha-karnataka" in ben_slugs


def test_scheme_details_documents_and_sources_for_all_25(client):
    all_schemes = client.get("/api/schemes?lang=en").get_json()["schemes"]
    for item in all_schemes:
        slug = item["slug"]
        detail_res = client.get(f"/api/schemes/{slug}?lang=en")
        assert detail_res.status_code == 200
        scheme = detail_res.get_json()["scheme"]
        assert len(scheme["documents"]) >= 1
        assert len(scheme["sources"]) >= 1
        assert scheme["official_apply_url"].startswith("https://")

        docs_res = client.get(f"/api/schemes/{slug}/documents?lang=kn")
        assert docs_res.status_code == 200
        assert docs_res.get_json()["count"] == len(scheme["documents"])

    # 404 on invalid slug
    missing = client.get("/api/schemes/non-existent-scheme-xyz")
    assert missing.status_code == 404


def test_categories_states_beneficiaries_and_i18n_endpoints(client):
    cats = client.get("/api/categories?lang=en").get_json()["categories"]
    assert len(cats) == 8
    assert sum(c["scheme_count"] for c in cats) == 25

    states = client.get("/api/states?lang=kn").get_json()["states"]
    assert len(states) == 2

    bens = client.get("/api/beneficiaries?lang=hi").get_json()["beneficiaries"]
    assert len(bens) == 12

    i18n_hi = client.get("/api/i18n/hi").get_json()
    assert i18n_hi["language"] == "hi"
    assert i18n_hi["disclaimer"] == ELIGIBILITY_DISCLAIMER["hi"]


def test_unit_all_eligibility_operators():
    assert evaluate_criterion("EQUALS", "Karnataka", "Karnataka") is True
    assert evaluate_criterion("EQUALS", "Karnataka", "Maharashtra") is False
    assert evaluate_criterion("NOT_EQUALS", "General", "SC") is True
    assert evaluate_criterion("NOT_EQUALS", "General", "General") is False
    assert evaluate_criterion("IN", "BPL,AAY", "bpl") is True
    assert evaluate_criterion("IN", "BPL,AAY", "APL") is False
    assert evaluate_criterion("GREATER_THAN", "0", 1.5) is True
    assert evaluate_criterion("GREATER_THAN", "0", 0) is False
    assert evaluate_criterion("GREATER_THAN_OR_EQUAL", "60", 60) is True
    assert evaluate_criterion("LESS_THAN", "150000", 120000) is True
    assert evaluate_criterion("LESS_THAN_OR_EQUAL", "450000", 450000) is True
    assert evaluate_criterion("BETWEEN", "18,40", 25) is True
    assert evaluate_criterion("BETWEEN", "18,40", 41) is False
    assert evaluate_criterion("EQUALS", "true", "") is None
    assert evaluate_criterion("EQUALS", "true", None) is None


def test_eligibility_missing_information_handling(client):
    # Minimal profile with only state=Karnataka -> many schemes should need more info,
    # while non-Karnataka is not failed yet.
    res = client.post(
        "/api/eligibility/check",
        json={"lang": "en", "profile": {"state": "Karnataka"}},
    )
    assert res.status_code == 200
    data = res.get_json()
    assert data["disclaimer"] == ELIGIBILITY_DISCLAIMER["en"]
    assert set(data["results"].keys()) == {
        "matches",
        "needs_more_info",
        "does_not_match",
    }
    assert data["summary"]["needs_more_info_count"] > 0
    for item in data["results"]["needs_more_info"]:
        assert len(item["missing_conditions"]) >= 1

    # Non-Karnataka resident -> all 11 Karnataka state schemes must be in does_not_match
    res_mh = client.post(
        "/api/eligibility/check",
        json={"lang": "en", "profile": {"state": "Maharashtra"}},
    )
    mh_data = res_mh.get_json()
    mh_failed_slugs = {s["slug"] for s in mh_data["results"]["does_not_match"]}
    assert "gruha-lakshmi-karnataka" in mh_failed_slugs
    assert "yuva-nidhi-karnataka" in mh_failed_slugs
    assert "sandhya-suraksha-karnataka" in mh_failed_slugs


def test_eligibility_exclusion_rules(client):
    # Income tax paying farmer -> excluded from PM-KISAN
    res = client.post(
        "/api/eligibility/check",
        json={
            "lang": "en",
            "profile": {
                "age": 40,
                "occupation": "farmer",
                "owns_agricultural_land": True,
                "land_area_acres": 3,
                "is_income_tax_payer": True,
                "is_govt_employee": False,
            },
        },
    )
    data = res.get_json()
    failed_map = {s["slug"]: s for s in data["results"]["does_not_match"]}
    assert "pm-kisan" in failed_map
    assert any("Excluded:" in f for f in failed_map["pm-kisan"]["failed_conditions"])


def test_eligibility_five_sample_profiles(client, sample_profiles):
    # 1. Student (Karnataka)
    r_student = client.post(
        "/api/eligibility/check",
        json={"lang": "en", "profile": sample_profiles["student_karnataka"]["profile"]},
    ).get_json()
    m_student = {s["slug"] for s in r_student["results"]["matches"]}
    assert "pm-usp-csss" in m_student
    assert "vidyasiri-karnataka" in m_student
    assert "shakti-karnataka" in m_student

    # 2. Farmer (Karnataka)
    r_farmer = client.post(
        "/api/eligibility/check",
        json={"lang": "en", "profile": sample_profiles["farmer_karnataka"]["profile"]},
    ).get_json()
    m_farmer = {s["slug"] for s in r_farmer["results"]["matches"]}
    assert "pm-kisan" in m_farmer
    assert "pmfby" in m_farmer
    assert "krishi-bhagya-karnataka" in m_farmer

    # 3. Woman beneficiary
    r_woman = client.post(
        "/api/eligibility/check",
        json={"lang": "en", "profile": sample_profiles["woman_beneficiary"]["profile"]},
    ).get_json()
    m_woman = {s["slug"] for s in r_woman["results"]["matches"]}
    assert "gruha-lakshmi-karnataka" in m_woman
    assert "pmuy" in m_woman
    assert "udyogini-karnataka" in m_woman
    assert "sukanya-samriddhi-yojana" in m_woman
    assert "bhagya-lakshmi-karnataka" in m_woman

    # 4. Senior citizen
    r_senior = client.post(
        "/api/eligibility/check",
        json={"lang": "en", "profile": sample_profiles["senior_citizen"]["profile"]},
    ).get_json()
    m_senior = {s["slug"] for s in r_senior["results"]["matches"]}
    assert "ab-pmjay" in m_senior
    assert "ignoaps" in m_senior
    assert "sandhya-suraksha-karnataka" in m_senior

    # 5. Low-income family
    r_low = client.post(
        "/api/eligibility/check",
        json={"lang": "en", "profile": sample_profiles["low_income_family"]["profile"]},
    ).get_json()
    m_low = {s["slug"] for s in r_low["results"]["matches"]}
    assert "anna-bhagya-karnataka" in m_low
    assert "pmay-g" in m_low
    assert "basava-vasati-karnataka" in m_low
    assert "atal-pension-yojana" in m_low


def test_input_validation_and_contact_endpoint(client):
    bad_elig = client.post(
        "/api/eligibility/check",
        json={"lang": "en", "profile": {"age": -5, "annual_income": -100}},
    )
    assert bad_elig.status_code == 400
    assert "age" in bad_elig.get_json()["errors"]
    assert "annual_income" in bad_elig.get_json()["errors"]

    bad_contact = client.post("/api/contact", json={"name": "A", "email": "bad", "subject": "", "message": "hi"})
    assert bad_contact.status_code == 400

    ok_contact = client.post(
        "/api/contact",
        json={
            "lang": "kn",
            "name": "Test Citizen",
            "email": "citizen@example.com",
            "subject": "Scheme feedback",
            "message": "Testing the multilingual SchemeFinder contact endpoint.",
        },
    )
    assert ok_contact.status_code == 200
    assert ok_contact.get_json()["status"] == "ok"
