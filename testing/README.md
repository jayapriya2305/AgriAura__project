# AgriAura — Automated Software Testing Framework

Complete, isolated, non-destructive software testing framework covering **1,200 unique automated test cases** across Mobile, Website, Security, and Load/Performance testing, with Excel reporting and GitHub Actions CI/CD integration.

## Directory Structure
```text
testing/
├── mobile/
│   ├── run_mobile_tests.py            # 300 checks (MOB-001 to MOB-300)
│   └── mobile_test_results.json
├── website/
│   ├── run_website_tests.py           # 300 Selenium checks (WEB-001 to WEB-300)
│   └── website_test_results.json
├── security/
│   ├── run_security_tests.py          # 300 checks (SEC-001 to SEC-300)
│   └── security_test_results.json
├── performance/
│   ├── run_performance_tests.py       # 300 checks (PERF-001 to PERF-300)
│   └── performance_test_results.json
├── database/                          # Schema, seed catalog & review SQL
├── documentation/                     # Audit, security, privacy & release reports
├── test-cases/
│   └── Complete_Software_Testing_Suite.xlsx   # 5-sheet, 16-column Excel workbook
├── generate_excel_workbook.py         # Merges all 4 JSON reports into Excel
└── README.md
```

## Prerequisites
- **XAMPP** (Apache on port `80` + MySQL `agriaura_db` on port `3306` + PHP 8.x)
- **Node.js 20+** (for Vite dev server serving `AgriAura_web` on `http://127.0.0.1:5173`)
- **Python 3.12+** with:
  ```bash
  pip install requests selenium webdriver-manager openpyxl
  ```
- **Google Chrome** (matching ChromeDriver is auto-managed by `webdriver-manager`)

## How to Run All 4 Suites Locally
Ensure MySQL, Apache, and Vite (`npm run dev -- --host`) are running, then run:

```powershell
# 1. Mobile Application Testing (MOB-001 to MOB-300)
python testing\mobile\run_mobile_tests.py

# 2. Website Testing via Selenium + Headless Chrome (WEB-001 to WEB-300)
python testing\website\run_website_tests.py

# 3. Security & Vulnerability Testing (SEC-001 to SEC-300)
python testing\security\run_security_tests.py

# 4. Load & Performance Testing (PERF-001 to PERF-300)
python testing\performance\run_performance_tests.py

# 5. Generate 5-Sheet Excel Workbook (1,200 unique cases, 16 columns)
python testing\generate_excel_workbook.py
```

## Excel Workbook (`testing/test-cases/Complete_Software_Testing_Suite.xlsx`)
- **Worksheets (5):** `Summary Dashboard`, `Mobile Application Testing`, `Website Testing`, `Security Testing`, `Load and Performance Testing`.
- **Columns (16):** Test Case ID, Platform, Module, Testing Type, Test Scenario, Preconditions, Test Steps, Test Data, Expected Result, Actual Result, Execution Status, Priority, Severity, Automation Status, Evidence Reference, Remarks.
- Includes frozen headers, AutoFilter, status/priority/severity dropdown validations, conditional formatting, and formula-driven Pass % / Progress % / Severity breakdown.

## GitHub Actions CI/CD Workflows (`.github/workflows/`)
1. `1-mobile-testing.yml` — Mobile Application Automated Testing
2. `2-website-testing.yml` — Website Automated Testing (Selenium + Chrome)
3. `3-security-testing.yml` — Security and Vulnerability Testing
4. `4-performance-testing.yml` — Load and Performance Testing

All 4 support `push` and manual `workflow_dispatch` triggers and upload reports + `Complete_Software_Testing_Suite.xlsx` as workflow artifacts.

## Safety & Known Limitations
- All suites are **non-destructive** and never alter database schemas, user records, or OTP flows.
- Interactive on-device UI/tap tests require a physical Android phone or emulator connected via ADB.
- Performance tests use controlled local virtual-user ramps (`1`, `5`, `10`, `20` VUs), representing simulated load rather than production traffic.
