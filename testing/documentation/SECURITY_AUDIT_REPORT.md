# AgriAura — Security Audit Report

**Branch:** `fix/security-and-ci-hardening`  
**Latest Pushed Commit:** `111d247845438f6a1678d445862c5d3603c01250`  
**Audit Date:** 2026-12-31

---

## 1. Executive Summary
- **Automated Security Suite (`SEC-001`–`SEC-300`):** **300 / 300 Passed** (`0 Critical, 0 High, 0 Medium, 0 Low`).
- **Web Production Dependencies (`npm audit --omit=dev`):** **0 vulnerabilities** (`info: 0, low: 0, moderate: 0, high: 0, critical: 0`).
- **Live Secret Files:** `backend/mail_config.php`, `backend/jwt_secret.key`, and `web_frontend/.env` are gitignored and absent from Git history.

---

## 2. Authentication, Token Storage & Authorization — A. COMPLETED
- **Android `SecureTokenStore.kt` (`SEC-173`):**
  - Uses built-in `AndroidKeyStore` + `AES/GCM/NoPadding` (256-bit key, 128-bit GCM auth tag, random IV stored as `Base64(IV):Base64(ciphertext)` under `jwt_token_enc`).
  - Zero deprecated `EncryptedSharedPreferences`, zero extra external dependencies, `minSdk = 24` compatible.
  - One-time migration encrypts and deletes any legacy plaintext `jwt_token` key.
  - `clearToken()` removes both `jwt_token_enc` and `jwt_token`.
  - Minor edge case noted: if `encrypt(legacy)` ever threw an exception during migration, both stored keys are cleared (fail-closed) while returning `legacy` in memory for that single call.
- **Android Logout (`ProfileDetailsScreen.kt`):** Removes only `user_id`, `user_name`, `user_username`, `user_email`, `user_phone`, calls `RetrofitClient.clearToken(context)`, and clears navigation back stack (`popUpTo(0) { inclusive = true }`, `launchSingleTop = true`).
- **Android Password Masking (`LoginScreen.kt`):** Uses `PasswordVisualTransformation()`.
- **Retrofit JWT Interceptor (`RetrofitClient.kt`):** Attaches `Authorization: Bearer <token>` on outgoing requests when signed in.
- **Web JWT Handling (`AuthContext.tsx`, `sessionStorage.ts`, `apiClient.ts`):** Attaches `Authorization: Bearer <token>`, clears session on HTTP `401` and logout. Outdated comments corrected.
- **PHP Backend Authorization (`jwt_helper.php`):**
  - All 13 user-scoped endpoints enforce `require_auth_user(...)` and validate authenticated user ID ownership (returning HTTP `401` / `403` on missing, invalid, expired, or mismatched tokens).
  - Secret loaded from `AGRIAURA_JWT_SECRET` environment variable or gitignored local `jwt_secret.key`.

---

## 3. Injection, Transport, Manifest & CORS Checks — A. COMPLETED
- **SQL Injection Protection:** 0 raw SQL variable interpolations found across all 27 PHP files; all database queries use prepared statements.
- **Password & OTP Hashing:** `login.php`, `register.php`, `reset_password.php`, `send_otp.php`, and `verify_otp.php` use `password_hash` / `password_verify`.
- **Android Manifest & Network Security:**
  - `android:allowBackup="false"`
  - `android:usesCleartextTraffic="false"`
  - `network_security_config.xml` sets `<base-config cleartextTrafficPermitted="false" />`, allowing HTTP strictly for local dev hosts (`10.0.2.2`, `127.0.0.1`, `localhost`, `192.168.1.25`).
  - `FileProvider` and `CalendarAlertReceiver` are `exported="false"`; only launcher `MainActivity` is `exported="true"`.
- **CORS:** Zero PHP endpoints emit `Access-Control-Allow-Origin: *`.

---

## 4. Git History Credential Scan & Rotation Advice
| Check | Result | Action Required |
| --- | --- | --- |
| Private keys (`-----BEGIN ... PRIVATE KEY-----`) | **0 matches** | None |
| Gmail app passwords (`GMAIL_APP_PASSWORD`) | **0 matches in Git history** (`mail_config.php` is gitignored) | Keep out of Git; rotate if ever shared outside local machine. |
| Cloud/GitHub API keys (`AIza...`, `ghp_...`, `AKIA...`, `sk-...`) | **0 matches** | None |
| Non-empty MySQL `root` passwords | **0 matches** | None |
| `AGRIAURA_JWT_SECRET` references in commit `ad31c71` | **Present in 4 CI workflows** (`.github/workflows/1-mobile-testing.yml`, `2-website-testing.yml`, `3-security-testing.yml`, `4-performance-testing.yml`) — ephemeral CI-only test secrets, **not production secrets**. | **C. NOT SAFE TO AUTOMATE (Hardening recommendation):** Move CI JWT secret values to GitHub Actions repository Secrets (`${{ secrets.AGRIAURA_JWT_SECRET }}`). Never reuse any CI secret in production. |

*(No secret values are displayed in this report.)*

---

## 5. Pre-Production Security Actions Required
1. **Production API HTTPS** — **B. BLOCKED:** Replace `10.0.2.2` in `RetrofitClient.BASE_URL` with your production HTTPS domain and remove local dev HTTP entries from release `network_security_config.xml`.
2. **Database Credentials** — **C. NOT SAFE TO AUTOMATE:** Replace local XAMPP `localhost`/`root`/empty password in `backend/db.php` with environment-based least-privilege MySQL credentials on production.
3. **Exclude Development Test Scripts** — **C. NOT SAFE TO AUTOMATE:** Ensure `test_login.php`, `test_register.php`, and `test_otp.html` are not copied to production Apache web root.
4. **SMTP Credentials** — **B. BLOCKED:** Provide production SMTP app password via environment variables or untracked server config (`mail_config.php`), never in Git.
5. **Android Release Hardening** — **B. BLOCKED:** Configure release signing keystore and review ProGuard/R8 (`isMinifyEnabled = true` if desired after testing reflection/Gson/TFLite rules).
