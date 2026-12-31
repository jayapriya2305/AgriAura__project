# AgriAura — Production Readiness Checklist

**Branch:** `fix/security-and-ci-hardening`  
**Latest Pushed Commit:** `111d247845438f6a1678d445862c5d3603c01250`  
**Status:** Development & CI **READY** | Public Production / Play Store **BLOCKED** pending items below.

---

## 1. Production HTTPS API Configuration — B. BLOCKED
- [ ] Provision production domain with valid TLS/HTTPS certificate.
- [ ] Update Android `RetrofitClient.BASE_URL` (prefer `BuildConfig` per buildType: debug = local dev, release = `https://<YOUR_API_DOMAIN>/agriaura_api/`).
- [ ] Remove local development IP entries (`10.0.2.2`, `127.0.0.1`, `localhost`, `192.168.1.25`) from release `network_security_config.xml` (use `src/debug/res/xml/network_security_config.xml` for dev HTTP only).
- [ ] Set `VITE_API_BASE_URL` in production web build environment (same-origin reverse proxy `/api` recommended, or exact HTTPS origin matching backend CORS).
- [ ] Confirm Apache/PHP serves `display_errors = Off`, `log_errors = On`, and hides directory listing (`Options -Indexes`).

## 2. Environment-Based Database & Secret Credentials — C. NOT SAFE TO AUTOMATE
- [ ] Create a dedicated non-root MySQL user with privileges limited to `agriaura_db` (`SELECT, INSERT, UPDATE, DELETE`).
- [ ] Update production `backend/db.php` to read `AGRIAURA_DB_HOST`, `AGRIAURA_DB_USER`, `AGRIAURA_DB_PASS`, `AGRIAURA_DB_NAME` from server environment variables (keeping local XAMPP defaults working only locally).
- [ ] Set a strong random `AGRIAURA_JWT_SECRET` (≥ 64 hex chars) via server environment variables (never commit to Git, never reuse CI workflow secret).
- [ ] Supply production SMTP credentials (`GMAIL_APP_PASSWORD` or dedicated transactional mailer) via environment variable / untracked server-only `mail_config.php`.
- [ ] Exclude `test_login.php`, `test_register.php`, `test_otp.html`, `.git/`, and `testing/` from production Apache document root.

## 3. Safe Production Deployment Configuration — B. BLOCKED
- [ ] Web: deploy contents of `npm run build` (`dist/`) behind HTTPS static host or Nginx/Apache SPA fallback (`try_files $uri /index.html`).
- [ ] API: deploy only runtime PHP files (`backend/*.php` + `backend/phpmailer/` excluding test scripts) with proper file permissions.
- [ ] Verify PHP extensions enabled: `mysqli`, `json`, `openssl`, `mbstring`.
- [ ] Move GitHub Actions `AGRIAURA_JWT_SECRET` into repository Secrets.

## 4. Privacy Policy Finalization & Public Hosting — B. BLOCKED
- [ ] Replace `<CONTACT_EMAIL>` in `testing/documentation/PRIVACY_POLICY_DRAFT.md` with a real monitored support email address.
- [ ] Add legal/developer controller name and final publish date.
- [ ] Host the finalized Privacy Policy at a **public HTTPS URL** (no login required).
- [ ] Add a clickable link to the hosted Privacy Policy inside the Android app (e.g., Profile / About) and in Google Play Console.

## 5. Android Release Signing & Build Instructions — B. BLOCKED
1. Generate a private release upload keystore (**never commit `.jks`/`.keystore` or passwords to Git**):
   ```powershell
   keytool -genkey -v -keystore agriaura-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias agriaura
   ```
2. Store keystore path/passwords outside Git (e.g., untracked `keystore.properties` referenced from `app/build.gradle.kts`, or CI secrets).
3. Configure `signingConfigs.create("release")` and assign to `buildTypes.release`.
4. Build signed release **AAB** (required for Play Store) or **APK**:
   ```powershell
   $env:JAVA_HOME = "C:\Program Files\Android\Android Studio1\jbr"
   .\gradlew.bat bundleRelease
   .\gradlew.bat assembleRelease
   ```
5. Verify signed output on a real Android device before uploading to Play Console internal testing track.

## 6. Google Play Store Data Safety Checklist — B. BLOCKED
Declare accurately based on actual app behavior:
- **Account Info:** Name, email address, phone number, username (collected for account creation, authentication, profile, and OTP password reset; encrypted in transit over HTTPS in production; deletable via in-app **Delete Account**).
- **Location (Optional):** Approximate/precise location used only for live weather requests to `api.open-meteo.com` (not tied to account IDs; falls back to Vellore or manual city if denied).
- **Camera / Photos (Optional):** Local image capture/selection only; no server upload in current Android release.
- **Notifications (Optional, Android 13+):** Local calendar reminder alerts only.
- **Data Deletion:** In-app account deletion already implemented (`DeleteAccountScreen.kt` + `delete_account.php`).

## 7. Production Backup & Rollback Plan — C. NOT SAFE TO AUTOMATE
- [ ] Automate daily compressed `mysqldump` backups of `agriaura_db` stored off-server with retention policy and periodic restore drills:
  ```powershell
  mysqldump -u <DB_USER> -p --single-transaction --routines agriaura_db > agriaura_backup_YYYY-MM-DD.sql
  ```
- [ ] Snapshot Apache PHP directory + React `dist/` bundle before each release so rollback is a fast directory swap.
- [ ] Keep previous signed Android AAB version code recorded in Play Console for staged rollout halt if crash rate spikes.
- [ ] Store an encrypted offline copy of `AGRIAURA_JWT_SECRET` and Android upload keystore in a secure password manager (losing upload key requires Play App Signing reset).
