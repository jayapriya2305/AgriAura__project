# AgriAura — Installation, Local Setup & Execution Guide

## 1. Prerequisites
- **XAMPP** (Apache + MySQL + PHP 8.x) installed at `C:\xampp`
- **Android Studio** (JDK bundled at `C:\Program Files\Android\Android Studio1\jbr`, Android SDK `platform-tools`)
- **Node.js 20+ / npm**
- **Python 3.12+** with `requests`, `selenium`, `webdriver-manager`, `openpyxl`

---

## 2. Backend & MySQL Setup
1. Start **MySQL** (`mysqld.exe --defaults-file="C:\xampp\mysql\bin\my.ini" --standalone`) and **Apache** (`httpd.exe -d "C:\xampp\apache"`) via XAMPP Control Panel or CLI.
2. Confirm `C:\xampp\htdocs\agriaura_api` contains the latest PHP files (synced 1:1 with `backend/`).
3. Ensure `agriaura_db` exists in MySQL on `localhost:3306` with all 9 tables preserved.
4. For OTP emails locally, keep your untracked `C:\xampp\htdocs\agriaura_api\mail_config.php` in place (never commit it).
5. JWT signing automatically uses `AGRIAURA_JWT_SECRET` env var or generates an untracked local `jwt_secret.key`.

---

## 3. React Website (`C:\xampp\htdocs\AgriAura_web`)
```powershell
Set-Location "C:\xampp\htdocs\AgriAura_web"
npm install
npm run dev -- --host      # Starts Vite dev server at http://localhost:5173 (proxies /api -> Apache)
npm run build              # Type-checks (tsc -b) & builds production bundle to dist/
```
Optional check: `npm audit --omit=dev` (verified: 0 vulnerabilities).

---

## 4. Android App (`com.priya.agriaura`)
```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio1\jbr"
Set-Location "<USER_HOME>\AndroidStudioProjects\frontend project\AgriAura"
.\gradlew.bat assembleDebug --offline --no-daemon
```
- **Emulator URL:** `RetrofitClient.BASE_URL = "http://10.0.2.2/agriaura_api/"` (default).
- **Physical Phone (same Wi-Fi):** Temporarily point to `http://<PC_LAN_IP>/agriaura_api/` (e.g., `http://192.168.1.25/agriaura_api/`).
- **Output APK:** `app\build\outputs\apk\debug\app-debug.apk`.

---

## 5. Running All 4 Automated Test Suites (1,200 Checks)
Ensure MySQL, Apache, and Vite (`127.0.0.1:5173`) are running, then execute:
```powershell
Set-Location "<USER_HOME>\Desktop\AgriAura_project"
python testing\mobile\run_mobile_tests.py
python testing\website\run_website_tests.py
python testing\security\run_security_tests.py
python testing\performance\run_performance_tests.py
python testing\generate_excel_workbook.py
```
Outputs are saved under `testing/<suite>/*_test_results.json` and `testing/test-cases/Complete_Software_Testing_Suite.xlsx`.
