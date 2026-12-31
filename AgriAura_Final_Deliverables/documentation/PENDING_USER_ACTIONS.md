# AgriAura — Pending User Actions & Blockers

**Branch:** `fix/security-and-ci-hardening`  
**Latest Pushed Commit:** `111d247845438f6a1678d445862c5d3603c01250`  
**Updated:** 2026-12-31

---

## B. BLOCKED (Requires Your Hardware, Credentials, Email, URL, or Data)

1. **Physical Android Device Testing (`iQOO Z9s Pro`)**
   - **Blocker:** No device attached via ADB (`adb devices -l` is empty).
   - **Action needed:** Enable Wireless Debugging on your phone (same Wi-Fi as PC `192.168.1.25`), run `adb pair` + `adb connect`, and confirm so Login (masked password), **Log Out** confirmation/token clear/back-stack block/preserved weather & calendar prefs, Garden CRUD, and OTP reset can be tested on hardware.

2. **Privacy Policy Email & Public HTTPS Hosting (`DEF-009`)**
   - **Blocker:** Real monitored email address and public HTTPS URL cannot be invented.
   - **Action needed:** Provide support email replacing `<CONTACT_EMAIL>` and host `testing/documentation/PRIVACY_POLICY_DRAFT.md` at a public HTTPS URL; approve adding the in-app link.

3. **Missing 9 Crop Database Records (`DEF-006`)**
   - **Blocker:** Verified agronomic values (`soil_type`, `season`, `water_sunlight`, `fertilizer`, `ph_min`, `ph_max`) must not be guessed.
   - **Action needed:** Supply verified data for `Paddy`, `Potato`, `Wheat`, `Cabbage`, `Banana`, `Garlic`, `Turmeric`, `Raddish` (and confirm whether to normalize spelling to `Radish`), and `Sugarcane` in `testing/database/proposed_missing_crops.sql`. Also confirm whether to fix the minor encoding character in `crops` row `1` (`Tomato`: `Loamy soil pH 6.0?7.5` → `Loamy soil pH 6.0–7.5`).

4. **Production Domain, TLS/HTTPS & Release Keystore**
   - **Blocker:** Production server URL and Android upload signing keystore do not exist yet.
   - **Action needed:** Provide production HTTPS API domain (to switch `RetrofitClient.BASE_URL` and production `VITE_API_BASE_URL` cleanly via build configs) and generate/secure your private Android upload keystore locally (never paste passwords or keystores in chat).

---

## C. NOT SAFE TO AUTOMATE (Requires Your Explicit Approval)

1. **Commit & Push the 5 New Documentation Files**
   - `FINAL_PROJECT_AUDIT.md`, `FINAL_TEST_RESULTS.md`, `SECURITY_AUDIT_REPORT.md`, `PRODUCTION_READINESS_CHECKLIST.md`, and `PENDING_USER_ACTIONS.md` (plus refreshed local test JSONs/XLSX timestamps) are currently **uncommitted** on `fix/security-and-ci-hardening`.
   - Say **"approve commit and push docs"** if you want them committed and pushed to `origin/fix/security-and-ci-hardening`.

2. **Open / Merge Pull Request into `main`**
   - Only after physical-device testing passes and you review the branch.

3. **Move CI `AGRIAURA_JWT_SECRET` to GitHub Actions Secrets**
   - Requires setting the secret in GitHub repository settings and updating `.github/workflows/*.yml` to reference `${{ secrets.AGRIAURA_JWT_SECRET }}`.

4. **Production Server Hardening (`db.php`, `mail_config.php`, Dev Test Scripts)**
   - Do not modify local XAMPP defaults or delete `test_login.php` / `test_register.php` / `test_otp.html` without approval; exclude them during production deployment and inject DB/SMTP/JWT credentials via environment variables.

5. **Execute `proposed_missing_crops.sql` on `agriaura_db`**
   - Will not be run until you approve verified values and take a DB backup.

---

## A. Already Completed (No Further Action Needed)
- Android Keystore AES-256-GCM JWT storage (`SecureTokenStore.kt`).
- Android `LoginScreen.kt` password masking (`PasswordVisualTransformation`).
- Android `ProfileDetailsScreen.kt` **Log Out** button + `AlertDialog` (preserves weather/calendar prefs, clears JWT + user keys + back stack).
- Android `DiseaseDetectionScreen.kt` honest unavailable notice (zero fake results).
- Web outdated JWT comments fixed (`AppRoutes.tsx`, `RouteGuards.tsx`, `AuthContext.tsx`).
- Existing Web TFLite Disease Detection preserved unchanged.
- Android `assembleDebug` (`14s`), React `vite build` (`925ms`), `npm audit --omit=dev` (`0` vulns).
- All 4 automated test suites: **1,200 / 1,200 Passed** (`0 Critical, 0 High, 0 Medium, 0 Low`).
- All 4 GitHub Actions workflows on commit `111d247`: **4 / 4 `success`**.
- Local Android (99 `.kt`), Web `src` (78 files), and PHP backend (27 `.php`) **100% synchronized**.
- OTP / Forgot Password / Reset Password / MySQL data **completely preserved**.
