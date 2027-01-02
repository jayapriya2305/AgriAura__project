# Pull Request Summary (Draft — Do Not Open/Merge Without Approval)

**Title:** `Harden AgriAura security, add web_frontend & CI, and finalize release deliverables`  
**Base Branch:** `main` (`b8aa3fd`)  
**Compare Branch:** `fix/security-and-ci-hardening` (`c58712ef751fb20a2efe4e382abca3a96d7c53a3`)

## Commits Included
1. `ad31c71` — Harden PHP/Android/Web security with JWT auth, add `web_frontend`, and full Selenium CI.
2. `111d247` — Add `SecureTokenStore.kt` (Android Keystore AES-256-GCM), `LoginScreen.kt` password masking, `ProfileDetailsScreen.kt` Log Out dialog, honest `DiseaseDetectionScreen.kt`, Web JWT comment fixes, `proposed_missing_crops.sql`, and `PRIVACY_POLICY_DRAFT.md`.
3. `c58712e` — Fix empty Web `/crops` catalog query (`CropsCatalogPage.tsx`), sanitize local paths, add redacted screenshots, `AgriAura_Final_Deliverables/` (`PDF`, `MD`, Excel workbook, JSON reports, docs).

## Verification Summary
- **Android Debug Build:** `BUILD SUCCESSFUL`
- **React Production Build:** `built` (0 errors, `npm audit --omit=dev`: `0` vulnerabilities)
- **Automated Regression Suites:** `1,200 / 1,200 Passed` (Mobile 300, Website Selenium 300, Security 300, Performance 300)
- **GitHub Actions on `c58712e`:** All 4 workflows **`completed / success`**:
  - `52996074959` — Mobile Application Automated Testing
  - `52996074975` — Website Automated Testing
  - `52996075050` — Security and Vulnerability Testing
  - `52996074969` — Load and Performance Testing
- **Preserved Unchanged:** Existing OTP / Forgot Password / Reset Password flows, existing MySQL database records, and existing Web TFLite Disease Detection.

## Pre-Merge Checklist (For Owner Review)
- [ ] Attach/confirm physical-device test evidence (`iQOO Z9s Pro` screenshots or Logcat) if required for final sign-off.
- [ ] Review production config templates (`production_templates/`) before live deployment.
- [ ] Confirm no secrets or personal data appear in diff (`git diff main...fix/security-and-ci-hardening`).
