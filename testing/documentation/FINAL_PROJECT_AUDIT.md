# AgriAura — Final Project Audit

**Branch:** `fix/security-and-ci-hardening`  
**Latest Pushed Commit:** `111d247845438f6a1678d445862c5d3603c01250`  
**Audit Date:** 2026-12-31  
**Architecture:** Existing Android App (Kotlin + Jetpack Compose) + React/Vite Website (`AgriAura_web` / `web_frontend/`) → Existing PHP REST APIs (`agriaura_api` / `backend/`) → Shared MySQL Database (`agriaura_db`).

---

## 1. Classification Key
- **A. COMPLETED** — Verified working via source inspection, live API/DB checks, builds, and automated tests.
- **B. BLOCKED** — Cannot be completed without user hardware, credentials, support email, hosting URL, or data approval.
- **C. NOT SAFE TO AUTOMATE** — Requires explicit owner approval before modifying live data, removing files, deploying, or merging.

---

## 2. Repository & Source Synchronization — A. COMPLETED
- **Git branch:** `fix/security-and-ci-hardening` tracking `origin/fix/security-and-ci-hardening`. `main` remains untouched at `b8aa3fd`.
- **Android Kotlin sync:** 99 local `.kt` files == 99 repo `.kt` files (**0 diffs**).
- **Web `src` sync:** 78 local `.ts/.tsx/.css` files == 78 repo files (**0 diffs**).
- **PHP backend sync:** 27 `.php` files in `backend/` == 27 `.php` files in `C:\xampp\htdocs\agriaura_api` (**100% SYNC**).
- **Ignored sensitive/dev files (verified via `.gitignore`):** `backend/mail_config.php`, `backend/jwt_secret.key`, `backend/test_login.php`, `backend/test_register.php`, `backend/test_otp.html`, `web_frontend/.env`, `web_frontend/node_modules/`, `web_frontend/dist/`.

---

## 3. Android Application Audit (`com.priya.agriaura`)
| Area | Status | Notes |
| --- | --- | --- |
| Package & build | **A. COMPLETED** | `com.priya.agriaura`, `assembleDebug --offline --no-daemon` passed in `14s` (39 up-to-date). |
| Navigation & screens | **A. COMPLETED** | Splash, Login, Register, Forgot/OTP/Reset (untouched), Home, Profile, Calendar, Weather, Space Selection, Plan Space, Containers, What to Grow, Plant Recommendations, Add Plant, My Garden, Soil Analysis, Recommended Crops, Crop Details. |
| Password masking | **A. COMPLETED** | `LoginScreen.kt` password field uses `PasswordVisualTransformation()`. |
| Encrypted JWT storage | **A. COMPLETED** | `SecureTokenStore.kt` uses built-in `AndroidKeyStore` + `AES/GCM/NoPadding` (256-bit key, random IV, legacy plaintext migration, `clearToken()`). Zero deprecated `EncryptedSharedPreferences`. |
| Logout & session isolation | **A. COMPLETED (code)** / **B. BLOCKED (hardware tap test)** | `ProfileDetailsScreen.kt` adds **Log Out** button + `AlertDialog`, removes only `user_id`, `user_name`, `user_username`, `user_email`, `user_phone`, calls `RetrofitClient.clearToken(context)`, clears back stack with `popUpTo(0) { inclusive = true }` + `launchSingleTop = true`. Zero overlap with `WeatherService` or `CalendarAlertHelper` keys. |
| Disease detection screen | **A. COMPLETED** | `DiseaseDetectionScreen.kt` shows an honest unavailable/not-yet-supported message with no hardcoded demo predictions. |
| Drawable assets | **A. COMPLETED** | 97 `R.drawable.*` references checked vs 111 files on disk (**0 missing**). |
| Manifest & network config | **A. COMPLETED (dev)** / **B. BLOCKED (prod)** | `allowBackup="false"`, `usesCleartextTraffic="false"`, `network_security_config.xml` enforces HTTPS externally and allows HTTP only for local dev IPs (`10.0.2.2`, `127.0.0.1`, `localhost`, `192.168.1.25`). Production release requires HTTPS `RetrofitClient.BASE_URL` and removing local dev IP rules. |
| Release signing & minification | **B. BLOCKED** | `app/build.gradle.kts` has `isMinifyEnabled = false` and no `signingConfigs` yet (requires release keystore). |

---

## 4. React / Vite Website Audit (`AgriAura_web` / `web_frontend/`)
| Area | Status | Notes |
| --- | --- | --- |
| Production build | **A. COMPLETED** | `tsc -b && vite build` succeeded in `925ms` (0 errors). Pre-existing `@tensorflow/tfjs-tflite` chunk-size and `eval` warning preserved unchanged. |
| Auth & JWT integration | **A. COMPLETED** | `AuthContext.tsx`, `sessionStorage.ts`, and `apiClient.ts` store/attach `Authorization: Bearer <token>`, handle `401` expiry, and clear session on logout. Outdated JWT comments corrected in `AppRoutes.tsx`, `RouteGuards.tsx`, and `AuthContext.tsx`. |
| Pages & responsiveness | **A. COMPLETED** | All 300 Selenium headless Chrome checks passed across Desktop (`1440x900`), Tablet (`768x1024`), and Mobile (`390x844`). |
| Existing TFLite Disease Detection | **A. COMPLETED (unchanged)** | `plant_disease_model.tflite` (11,186,664 bytes), `labels.json` (1,359 bytes), and 11 WASM runtime files present and untouched per instructions. Guidance entries exist for 2 of 38 classes (`Apple___Cedar_apple_rust`, `Tomato___healthy`); remaining 36 honestly report no guidance entry. |
| Asset integrity | **A. COMPLETED** | 26 literal `/assets/` refs verified (**0 missing**). All 9 MySQL crop override filenames (`chili.png`, `cucumber.png`, `beans.png`, `mint.png`, `tulsi.png`, `rose.png`, `ladies_finger.png`, `coriander.png`, `sunflower.png`), `radish.png`, `crop_raddish.png`, and `crops.png` exist on both Web and Android. |
| Dependency vulnerabilities | **A. COMPLETED** | `npm audit --omit=dev`: `0` vulnerabilities across all severities. |

---

## 5. PHP Backend & MySQL (`agriaura_db`) Audit
- **PHP Security & Integrity — A. COMPLETED:**
  - All 13 user-scoped endpoints enforce `require_auth_user(...)` via HS256 JWT (`jwt_helper.php` returns HTTP `401`/`403`).
  - Zero raw SQL variable interpolation (`prepare(` used across all query endpoints).
  - Zero wildcard CORS (`Access-Control-Allow-Origin: *` absent from all PHP files).
  - Password hashing/verification (`password_hash`/`password_verify`) active on `login.php`, `register.php`, `reset_password.php`, `send_otp.php`, `verify_otp.php`.
  - OTP, Forgot Password, and Reset Password files were **not modified**.
- **MySQL Database Integrity — A. COMPLETED (preserved untouched):**
  - Tables: `calendar_events`, `crops`, `garden_space_details`, `password_resets`, `plants`, `user_containers`, `user_garden`, `user_grow_preferences`, `users`.
  - Live row counts: `crops=14`, `plants=36`, `users=8`, `user_garden=13`, `calendar_events=0`, `garden_space_details=31`, `user_containers=134`, `user_grow_preferences=30`.
- **Crop Data Findings — B. BLOCKED / C. NOT SAFE TO AUTOMATE:**
  - Existing 14 `agriaura_db.crops` rows: `Tomato`, `Chili`, `Brinjal`, `Ladies Finger`, `Onion`, `Cucumber`, `Carrot`, `Beans`, `Spinach`, `Coriander`, `Mint`, `Tulsi`, `Rose`, `Sunflower`.
  - 5 exact matches with Android `RecommendedCropsScreen.kt`: `Tomato`, `Carrot`, `Spinach`, `Onion`, `Brinjal`.
  - **9 missing from DB:** `Paddy`, `Potato`, `Wheat`, `Cabbage`, `Banana`, `Garlic`, `Turmeric`, `Raddish` (spelling mismatch vs `Radish` in `plantList`), `Sugarcane`. Review template saved in `testing/database/proposed_missing_crops.sql` (**NOT executed**).
  - Minor data note: row `1` (`Tomato`) has `soil_type = 'Loamy soil pH 6.0?7.5'` (`?` encoding artifact from en-dash), and rows `10–14` (`Coriander`, `Mint`, `Tulsi`, `Rose`, `Sunflower`) have `ph_min=NULL, ph_max=NULL`.
- **Development-only PHP files — C. NOT SAFE TO AUTOMATE:**
  - `test_login.php`, `test_register.php`, and `test_otp.html` exist locally (gitignored). Do not deploy them to production Apache; remove or exclude during production packaging after owner approval.
- **Database Credentials — C. NOT SAFE TO AUTOMATE:**
  - `backend/db.php` uses local XAMPP defaults (`localhost`, `root`, empty password). Switch to environment-based non-root credentials in production deployment.

---

## 6. Issues Requiring Action Before Release
1. **Physical-device testing** — **B. BLOCKED** (no Android device connected via ADB).
2. **Privacy Policy hosting & support email** — **B. BLOCKED** (needs `<CONTACT_EMAIL>`, public HTTPS URL, and in-app/Play Console link).
3. **Production HTTPS `BASE_URL` & release signing** — **B. BLOCKED** (needs production API domain and release keystore).
4. **9 missing crop rows & Tomato `soil_type` encoding** — **B. BLOCKED / C. NOT SAFE TO AUTOMATE** (requires verified agronomic data & approval).
5. **Production exclusion of `test_login.php`, `test_register.php`, `test_otp.html` & env-based `db.php`** — **C. NOT SAFE TO AUTOMATE** (keep local XAMPP working; apply only on production server).
6. **Hardening GitHub Actions `AGRIAURA_JWT_SECRET`** — **C. NOT SAFE TO AUTOMATE** (move CI-only test secret strings in `.github/workflows/*.yml` to GitHub Actions Secrets).
