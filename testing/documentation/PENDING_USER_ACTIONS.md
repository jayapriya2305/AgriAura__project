# AgriAura — Final Pending User Actions

**Branch:** `fix/security-and-ci-hardening` | **Latest Pushed Commit:** `c58712ef751fb20a2efe4e382abca3a96d7c53a3`

## REQUIRES MY INPUT
1. **Privacy Policy fields:** `<LEGAL_ENTITY_OR_DEVELOPER_NAME>`, `<EFFECTIVE_DATE>`, `<CONTACT_EMAIL>`, and `<PUBLIC_HTTPS_POLICY_URL>` in `PRIVACY_POLICY_FINAL_TEMPLATE.md`.
2. **Production domains & credentials:** HTTPS API domain, web origin, non-root MySQL creds, production JWT secret, and SMTP app password (configured on server using `production_templates/` — never pasted in chat).
3. **Android release signing keystore:** Generate locally using `production_templates/keystore.properties.example`.
4. **Verified crop rows (`DEF-006`):** Agronomic values for 9 missing crops (`Paddy`, `Potato`, `Wheat`, `Cabbage`, `Banana`, `Garlic`, `Turmeric`, `Raddish`/`Radish`, `Sugarcane`) + decision on `Tomato` `soil_type` encoding (`6.0?7.5`).
5. **Physical-device evidence (optional for archive):** Attach device screenshots/Logcat if you want individual hardware test cases marked independently verified.

## REQUIRES EXPLICIT APPROVAL
1. Commit & push newly created `production_templates/`, `PRIVACY_POLICY_FINAL_TEMPLATE.md`, `MISSING_CROPS_DATA_CHECKLIST.md`, `PULL_REQUEST_SUMMARY.md`, and refreshed reports/PDF to `origin/fix/security-and-ci-hardening`.
2. Open / merge Pull Request (`fix/security-and-ci-hardening` → `main`) — see `PULL_REQUEST_SUMMARY.md`.
3. Migrate CI `AGRIAURA_JWT_SECRET` values into GitHub Actions Secrets (`production_templates/github_actions_secrets_template.md`).
4. Execute any SQL inserts/updates on `agriaura_db`.
5. Deploy to production or submit to Google Play Store.
