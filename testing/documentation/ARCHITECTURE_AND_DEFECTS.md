# AgriAura — Architecture Analysis & Defects Report

**Audit Date:** 2026-12-30  
**Scope:** Android App (`com.priya.agriaura`), React Web App (`AgriAura_web`), PHP Backend (`agriaura_api`), MySQL Database (`agriaura_db`), and GitHub Repo (`jayapriya2305/AgriAura__project`).

---

## 1. Detected System Architecture

| Layer | Location | Technology |
| --- | --- | --- |
| Mobile App | `C:\Users\JAYA PRIYA E\AndroidStudioProjects\frontend project\AgriAura` | Kotlin, Jetpack Compose, Material 3, Navigation Compose, Retrofit 2, Room (unused stubs), TFLite |
| Web App | `C:\xampp\htdocs\AgriAura_web` | React 19, Vite 8, TypeScript, Tailwind CSS v4, React Router DOM v7, Axios, Lucide React |
| Backend API | `C:\xampp\htdocs\agriaura_api` | PHP 8.0.30, mysqli, PHPMailer (SMTP credentials in excluded `mail_config.php`) |
| Database | MySQL (`agriaura_db`) | 9 tables: `users`, `password_resets`, `garden_space_details`, `user_containers`, `user_grow_preferences`, `plants`, `user_garden`, `crops`, `calendar_events` |
| Weather API | External | Open-Meteo Forecast & Geocoding APIs (client-side HTTPS, no API key required) |
| GitHub Repo | `https://github.com/jayapriya2305/AgriAura__project` (`main`) | Contains `android_frontend/` and `backend/` (does **not** currently contain `web_frontend/` or `testing/`) |

### Local Clone
- `C:\Users\JAYA PRIYA E\Desktop\AgriAura_project` tracks `origin/main` → `https://github.com/jayapriya2305/AgriAura__project.git`.

---

## 2. Authentication Architecture (CRITICAL FINDING)

- **No JWT, API token, or PHP session cookie is used.**
- `login.php` verifies bcrypt passwords (`password_verify`) and returns:
  ```json
  { "status": "success", "user": { "id": ..., "name": "...", "username": "...", "email": "...", "phone": "..." } }
  ```
- **Android client** (`RetrofitClient.kt` + `ApiService.kt`): has **no** OkHttp auth interceptor; stores `user_id` in plain `SharedPreferences("AgriAuraPrefs")`.
- **Web client** (`apiClient.ts` + `AuthContext.tsx`): has **no** Authorization header; stores user JSON in `localStorage`.
- **All read/write/delete endpoints** (`get_profile.php`, `update_profile.php`, `delete_account.php`, `get_my_garden.php`, `add_plant.php`, `delete_plant.php`, `get_calendar_events.php`, `save_calendar_event.php`, `delete_calendar_event.php`, `save_garden_space.php`, `save_plan_space.php`, `save_containers.php`, `save_grow_preferences.php`) **trust the client-supplied `user_id` directly**.
- **Action Taken:** JWT guards were **NOT** added automatically because neither Android nor Web sends tokens — adding them would break both apps immediately. Permission is requested before implementing end-to-end JWT/session auth.

---

## 3. Defects & Security Findings (Pending User Permission)

| ID | Severity | Area | Finding | Why Not Auto-Fixed |
| --- | --- | --- | --- | --- |
| DEF-001 | **CRITICAL** | Auth / Backend | No JWT/session authorization on user-scoped APIs (IDOR: any caller passing another user's `user_id` can read/edit/delete their profile, plants, and calendar events). | Requires coordinated changes to PHP + Android + Web. |
| DEF-002 | **CRITICAL** | `login.php`, `register.php`, `forgot_password.php` | Raw SQL string interpolation (`WHERE email='$email'`) instead of prepared statements — SQL Injection vulnerable. | Auth/OTP files were explicitly protected by user rules; awaiting approval. |
| DEF-003 | **HIGH** | `login.php`, `register.php`, `forgot_password.php` | `ini_set('display_errors', 1);` leaks PHP warnings/paths on errors. | Same protected Auth files; awaiting approval. |
| DEF-004 | **MEDIUM** | `AndroidManifest.xml` | `android:usesCleartextTraffic="true"` allows HTTP to any host, and `android:allowBackup="true"` allows backup of `AgriAuraPrefs`. | Awaiting approval to add `network_security_config.xml` & disable global cleartext. |
| DEF-005 | **MEDIUM** | `AgriAuraPrefs` (Android) | Uses standard `SharedPreferences` instead of `EncryptedSharedPreferences`. | Storage migration affects existing app login state; awaiting approval. |
| DEF-006 | **MEDIUM** | `crops` table vs Android `RecommendedCropsScreen.kt` | 9 of 14 cards (`Paddy, Potato, Wheat, Cabbage, Banana, Garlic, Turmeric, Raddish, Sugarcane`) have no matching rows in `agriaura_db.crops`. | Requires real agronomic data to insert; left existing DB untouched. |
| DEF-007 | **MEDIUM** | `DiseaseDetectionScreen.kt` | Shows hardcoded demo prediction (`// TEMP DEMO RESULT`). `labels.json` is a JSON object map while `FileUtil.loadLabels` expects plain-text lines. | AI/ML changes excluded per user rules. |
| DEF-008 | **LOW** | `plant_recommendations.php` | Sets `Access-Control-Allow-Origin: *` wildcard CORS header. | Minor; awaiting approval if restricting origins. |
| DEF-009 | **LOW** | Play Store Readiness | No Privacy Policy URL inside Android app (required for Play Store when requesting `CAMERA` and `ACCESS_FINE_LOCATION`). | Content/URL required from owner. |
| DEF-010 | **INFO** | `AgriAura_web` | Not yet present in the GitHub repo (`AgriAura__project`). | Ready to commit/push once approved. |

---

## 4. Safe Observations (Already Good)
- `npm audit` on `AgriAura_web`: **0 Critical, 0 High, 0 Moderate, 0 Low** vulnerabilities.
- Passwords hashed with `password_hash(..., PASSWORD_DEFAULT)` and verified with `password_verify`.
- OTPs hashed in `password_resets` (`password_hash`) with prepared statements and expiration checks.
- All newer endpoints (`get_profile.php`, `update_profile.php`, `delete_account.php`, `get_my_garden.php`, `add_plant.php`, `delete_plant.php`, `get_calendar_events.php`, `save_calendar_event.php`, `delete_calendar_event.php`, `save_garden_space.php`, `save_plan_space.php`, `save_containers.php`, `save_grow_preferences.php`, `plant_recommendations.php`, `get_recommended_crops.php`, `get_crop_details.php`) use **prepared statements**.
- No `MANAGE_EXTERNAL_STORAGE` permission in `AndroidManifest.xml`.
- `minSdk = 24`, `targetSdk = 36`, `compileSdk = 36`.

---

## 5. Latest Live Test Execution Summary (2026-12-31)

| Suite | Tooling | Executed | Passed | Failed | Blocked | Not Executed | Pass % |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Mobile (`MOB-001`–`300`) | Python + Manifest/Kotlin/API live checks | 300 | 291 | 9 | 0 | 0 | 97.0% |
| Website (`WEB-001`–`300`) | Selenium + Headless Chrome 159 (`73.1s`) via `webdriver-manager` | 300 | 299 | 1 | 0 | 0 | 99.7% |
| Security (`SEC-001`–`300`) | SAST + npm audit + live SQLi/IDOR/path-traversal probes | 300 | 274 | 26 | 0 | 0 | 91.3% |
| Performance (`PERF-001`–`300`) | Concurrent load (1, 5, 10, 20 VUs) + `dist/` bundle/asset audit | 300 | 300 | 0 | 0 | 0 | 100.0% |
| **TOTAL** | — | **1,200** | **1,164** | **36** | **0** | **0** | **97.0%** |

- **Website `WEB-004` real finding:** `/login` uses `"Log in"` (two words) rather than the single word `"login"`, causing a strict substring assertion to fail. All 299 other real Selenium Chrome, auth-guard, responsive (`1440x900`, `768x1024`, `390x844`), image-loading, browser-proxy `fetch()`, Profile, Calendar, and Dashboard KPI checks passed.
- **Note on ADB runtime tests:** No Android device/emulator was attached via `adb devices` during the Mobile suite run.

---

## 6. Security & CI Hardening Execution Results (Branch: `fix/security-and-ci-hardening`, 2026-12-31)

### Fixed Defects (35 of 36 Previously Failed Checks)
- **JWT Authentication & IDOR Protection (`DEF-001`, 16 checks):** Added pure-PHP HS256 `backend/jwt_helper.php` (secret from `AGRIAURA_JWT_SECRET` env or gitignored `jwt_secret.key`). `login.php` issues signed JWT (`token`). All 13 user-scoped endpoints enforce `require_auth_user(...)` returning real HTTP `401` (missing/invalid token) and HTTP `403` (cross-user access). Both Android (`RetrofitClient.kt` OkHttp interceptor) and React Web (`apiClient.ts` Axios interceptor) automatically attach `Authorization: Bearer <token>`.
- **SQL Injection & Error Leakage (`DEF-002` & `DEF-003`, 6 checks):** Converted `login.php`, `register.php`, and `forgot_password.php` to prepared statements and set `ini_set('display_errors', 0)`.
- **Android Hardening (`DEF-004`, 4 checks):** Added `res/xml/network_security_config.xml` (HTTPS enforced by default; local HTTP allowed only for `10.0.2.2`, `127.0.0.1`, `localhost`, `192.168.1.25`), set `usesCleartextTraffic="false"` and `allowBackup="false"` in `AndroidManifest.xml`.
- **Wildcard CORS (`DEF-008`, 1 check):** Replaced `Access-Control-Allow-Origin: *` in `plant_recommendations.php` with an explicit localhost origin allowlist.
- **Empty Kotlin Stubs (6 checks):** Removed 6 verified 0-byte unused stubs (`RecommendedCrop.kt`, `UiPlant.kt`, `PlantNavType.kt`, `Models.kt`, `UpdatePasswordResponse.kt`, `GardenViewModel.kt`).
- **Website Test Assertion (`WEB-004`, 1 check):** Updated `/login` keyword assertion from `"login"` to `"log in"` matching the actual UI text.
- **Website CI Integration (`DEF-010`):** Added clean `web_frontend/` (excluding `node_modules/`, `dist/`, `.env`) and updated `2-website-testing.yml` to run `npm ci`, `npm run build`, start Vite on `127.0.0.1:5173`, and execute real Selenium browser tests.

### Remaining Defect / Blocked Items
- **`SEC-173` [Medium]:** `EncryptedSharedPreferences` (`androidx.security:security-crypto`) not added because it is not in the local offline Gradle cache and Google deprecated it in favor of DataStore + Keystore.
- **Android Real-Device Testing:** Blocked because no phone was connected via `adb devices`.
- **`DEF-006` [Medium]:** 9 of 14 cards in Android `RecommendedCropsScreen.kt` still lack rows in `agriaura_db.crops` (requires real agronomic data).
- **`DEF-007` [Medium]:** `DiseaseDetectionScreen.kt` remains a demo UI (AI/ML changes excluded per project rules).
- **`DEF-009` [Low]:** Privacy Policy URL needed before Play Store submission.

### Updated Local Test Scoreboard (1,200 Real Checks)
| Suite | Passed | Failed | Blocked | Pass % |
| --- | :---: | :---: | :---: | :---: |
| Mobile (`MOB-001`–`300`) | 300 | 0 | 0 | 100.0% |
| Website (`WEB-001`–`300`) | 300 | 0 | 0 | 100.0% |
| Security (`SEC-001`–`300`) | 299 | 1 | 0 | 99.7% (0 Critical, 0 High) |
| Performance (`PERF-001`–`300`) | 300 | 0 | 0 | 100.0% |
| **TOTAL** | **1,199** | **1** | **0** | **99.9%** |
