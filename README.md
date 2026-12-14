# SchemeFinder – Government Scheme Discovery Portal

**SchemeFinder** is a public-service web portal that helps Indian citizens—with a special focus on Karnataka—discover government welfare schemes, check preliminary eligibility using a database-driven rules engine, inspect scheme-specific required documents with an interactive checklist, and access verified official application websites in **English**, **Kannada (ಕನ್ನಡ)**, and **Hindi (हिन्दी)**.

---

## Fixed Technology Stack

- **Frontend:** React.js (Vite), HTML, CSS, JavaScript
- **Backend:** Python 3, Flask, Flask REST APIs
- **Database:** MySQL 8 (MySQL Workbench compatible SQL file)

---

## Key Features

- **25 Verified Unique Government Schemes:** 14 Central Government schemes + 11 Karnataka Government schemes across Agriculture, Education, Healthcare, Women Empowerment, Employment, Housing, Financial Assistance, and Senior Citizen Welfare.
- **3 Languages (`en`, `kn`, `hi`):** Header language selector translating navigation, forms, buttons, validation messages, eligibility results, categories, document checklists, and all 25 scheme records.
- **6 Complete Pages:** Home, Browse Schemes (with keyword search + category, state, Central/State, and beneficiary filters), Scheme Details, Preliminary Eligibility Checker, About, and Contact (with configurable placeholders).
- **Interactive Per-Scheme Document Checklist:** Tick/untick documents, track ready vs. pending progress, reset checklist, saved locally in browser without login.
- **Database-Driven Eligibility Engine:** Reads rules and operators (`EQUALS`, `NOT_EQUALS`, `IN`, `GREATER_THAN`, `GREATER_THAN_OR_EQUAL`, `LESS_THAN`, `LESS_THAN_OR_EQUAL`, `BETWEEN`, `MANDATORY`, `ALTERNATIVE`, `EXCLUSION`, state restrictions, and missing information handling) directly from MySQL and groups results into:
  1. **Matches Recorded Criteria**
  2. **Needs More Information**
  3. **Does Not Match Recorded Criteria**

---

## Project Folder Structure

```text
SchemeFinder/
├── backend/
│   ├── app.py                  # Flask REST API entry point
│   ├── config.py               # Environment variable configuration
│   ├── db.py                   # MySQL 8 connection pool & health check
│   ├── eligibility_engine.py   # Database-driven eligibility evaluation engine
│   ├── i18n.py                 # Backend EN/KN/HI translations & disclaimer
│   ├── queries.py              # Parameterized SQL queries
│   └── requirements.txt        # Python dependencies
├── database/
│   └── schemefinder_db.sql     # Complete MySQL 8 schema + 25 schemes + translations
├── documentation/
│   ├── API_DOCUMENTATION.md
│   └── SCHEME_VERIFICATION_REPORT.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/client.js
│       ├── components/
│       ├── context/LanguageContext.jsx
│       ├── i18n/translations.js
│       ├── pages/
│       ├── styles/main.css
│       └── test/
├── tests/
│   ├── sample_profiles.json    # 5 sample citizen profiles
│   └── test_backend_api.py     # Pytest backend, DB & eligibility test suite
├── .env.example
├── .gitignore
└── README.md
```

---

## Windows Setup Instructions (Beginner-Friendly)

### 1. Required Software Installation
Install the following free software on Windows:
1. **Python 3.10+** — Download from https://www.python.org/downloads/ (check **"Add Python to PATH"** during installation).
2. **Node.js (LTS 18+ or 20+)** — Download from https://nodejs.org/ (includes `npm`).
3. **MySQL 8 Community Server & MySQL Workbench** — Download from https://dev.mysql.com/downloads/installer/ (remember the `root` password you set during installation).
4. **Visual Studio Code** — Download from https://code.visualstudio.com/.

### 2. Open the Project in VS Code
1. Extract or open the `SchemeFinder` folder.
2. In VS Code, click **File → Open Folder...** and select the `SchemeFinder` directory.

### 3. Install Frontend Dependencies (Terminal 1)
Open a PowerShell/Command Prompt terminal in VS Code inside `SchemeFinder`:
```powershell
cd frontend
npm install
```
*(If PowerShell blocks `npm.ps1` due to execution policy, run `npm.cmd install` instead.)*

### 4. Install Python Backend Dependencies (Terminal 2)
Open a second terminal in VS Code inside `SchemeFinder`:
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```
*(Or if using global Python without venv: `pip install -r backend\requirements.txt`.)*

### 5. Configure MySQL
1. Open Windows **Services** (`Win + R` → `services.msc`) and make sure **MySQL80** is **Running**.
2. Open **MySQL Workbench** and connect to your local MySQL 8 instance (`127.0.0.1:3306`) using your `root` password.

### 6. Import the SQL File Using MySQL Workbench
1. In MySQL Workbench, click **File → Open SQL Script...**.
2. Browse to `SchemeFinder\database\schemefinder_db.sql` and click **Open**.
3. Click the **Execute (lightning bolt)** icon to create `schemefinder_db` and import all 25 schemes, translations, documents, sources, and eligibility rules.
4. Refresh the **Schemas** panel on the left and confirm `schemefinder_db` appears.
5. Verify the count by running:
   ```sql
   USE schemefinder_db;
   SELECT COUNT(*) FROM schemes;
   ```
   It must return `25`.

### 7. Configure Environment Variables
1. Copy `.env.example` in the project root to `.env`:
   ```powershell
   copy .env.example .env
   ```
2. Open `.env` in VS Code and update `DB_PASSWORD` with your MySQL `root` password:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_actual_mysql_password
   DB_NAME=schemefinder_db
   ```
   **Never commit `.env` to Git.**

### 8. Start the Flask Backend (Terminal 2)
In Terminal 2 (inside `SchemeFinder\backend` with your Python environment active):
```powershell
python app.py
```
You should see Flask running on `http://127.0.0.1:5000`.  
Test it in your browser by visiting `http://127.0.0.1:5000/api/health` (it should show `"database": "connected"` and `"scheme_count": 25`).

### 9. Start the React Frontend (Terminal 1)
In Terminal 1 (inside `SchemeFinder\frontend`):
```powershell
npm run dev
```
*(Or `npm.cmd run dev` if PowerShell execution policy restricts `npm.ps1`.)*

### 10. Open the Website in a Browser
Open your browser and go to:  
`http://localhost:5173`

### 11. Troubleshooting Common Errors
- **PowerShell `npm.ps1 cannot be loaded because running scripts is disabled`:** Use `npm.cmd install` and `npm.cmd run dev`, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell.
- **`Access denied for user 'root'@'localhost'` or `Unable to connect to the database`:** Check that MySQL80 service is running, verify `DB_PASSWORD` in `.env`, and restart `python app.py`.
- **`Unknown database 'schemefinder_db'`:** Re-import `database\schemefinder_db.sql` in MySQL Workbench.
- **Port `5000` or `5173` already in use:** Change `FLASK_PORT` in `.env` (and update `frontend/vite.config.js` proxy target if changing backend port).
- **Frontend shows empty data or CORS error:** Ensure Flask backend (`python app.py`) is running on port `5000` and `CORS_ORIGINS` in `.env` includes `http://localhost:5173`.

---

## Running Automated Tests

- **Backend & Database Tests (pytest):**
  ```powershell
  python -m pytest tests/test_backend_api.py -v
  ```
- **Frontend Tests (Vitest):**
  ```powershell
  cd frontend
  npm.cmd test
  ```

---

## Preliminary Screening Disclaimer

> "These results are preliminary screening based on recorded scheme criteria. Final eligibility and approval are determined by the concerned government department."
