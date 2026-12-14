# SchemeFinder – Flask REST API Documentation

Base URL (local development): `http://127.0.0.1:5000/api`  
Supported `?lang=` codes: `en` (English, default), `kn` (Kannada), `hi` (Hindi).

---

## 1. Health & Database Check

### `GET /api/health`
Verifies Flask API availability and MySQL 8 connection.

**Response `200 OK`:**
```json
{
  "status": "ok",
  "service": "SchemeFinder API",
  "database": "connected",
  "scheme_count": 25
}
```
Returns `503 Service Unavailable` if MySQL cannot be reached.

---

## 2. Schemes Discovery & Filtering

### `GET /api/schemes`
Lists all 25 schemes or filters dynamically using parameterized SQL queries.

**Query Parameters:**
- `lang` (`en` | `kn` | `hi`) — Language of scheme content, category, and beneficiaries.
- `q` — Keyword search across scheme name, summary, description, benefits, department, and tags.
- `category` — Category slug (e.g., `agriculture`, `education`, `healthcare`, `women-empowerment`, `employment`, `housing`, `financial-assistance`, `senior-citizens`).
- `state` — `All India`, `Karnataka`, or `Karnataka_All` (Central + Karnataka schemes).
- `gov_level` — `CENTRAL` or `STATE`.
- `beneficiary` — Beneficiary slug (e.g., `farmers`, `students`, `women`, `senior-citizens`).
- `featured` — `true` to return featured schemes only.

**Response `200 OK`:**
```json
{
  "language": "en",
  "count": 25,
  "schemes": [ ... ]
}
```

---

## 3. Individual Scheme Details

### `GET /api/schemes/<slug>?lang=en|kn|hi`
Returns full localized scheme details, benefits, eligibility summary, recorded rules, beneficiaries, tags, documents, and official verification sources.

**Response `404 Not Found`:** Returned if `<slug>` does not exist.

---

## 4. Scheme Required Documents

### `GET /api/schemes/<slug>/documents?lang=en|kn|hi`
Returns the ordered, scheme-specific list of required/optional/conditional/needs-verification documents with condition notes and official source references.

---

## 5. Categories, Beneficiaries, States, and Translations

- `GET /api/categories?lang=en|kn|hi` — Returns all 8 categories with scheme counts.
- `GET /api/beneficiaries?lang=en|kn|hi` — Returns all 12 beneficiary groups with scheme counts.
- `GET /api/states?lang=en|kn|hi` — Returns available state/region options.
- `GET /api/i18n/<lang>` — Returns backend localization metadata (disclaimer, result category titles, validation strings).

---

## 6. Database-Driven Eligibility Checker

### `POST /api/eligibility/check`
Evaluates a citizen profile dynamically against all rules stored in MySQL `eligibility_criteria`.  
**Privacy Guarantee:** Profiles are evaluated statelessly in memory and are **never saved** to MySQL or disk.

**Request Body:**
```json
{
  "lang": "en",
  "profile": {
    "age": 44,
    "gender": "male",
    "occupation": "farmer",
    "annual_income": 140000,
    "state": "Karnataka",
    "owns_agricultural_land": true,
    "land_area_acres": 2.5,
    "is_income_tax_payer": false,
    "is_govt_employee": false,
    "has_savings_bank_account": true,
    "has_fruits_id": true,
    "grows_notified_crop": true
  }
}
```

**Response `200 OK`:**
Returns:
- `disclaimer`: Official preliminary screening disclaimer.
- `category_labels`: Localized labels for the 3 categories.
- `summary`: `{ total_schemes, matches_count, needs_more_info_count, does_not_match_count }`.
- `results`:
  - `matches`: Schemes where all mandatory and alternative criteria passed and no exclusions triggered.
  - `needs_more_info`: Schemes not disqualified, with `missing_conditions` explaining which inputs are still needed.
  - `does_not_match`: Schemes with `failed_conditions` explaining unmet rules or triggered exclusions.

**Response `400 Bad Request`:** Returned on invalid JSON or invalid numeric inputs (e.g., negative income or age outside `0–120`).

---

## 7. Contact Inquiry Validation

### `POST /api/contact`
Validates contact form inputs (`name`, `email`, `subject`, `message`, `lang`) and returns a localized confirmation without permanently storing personal data.
