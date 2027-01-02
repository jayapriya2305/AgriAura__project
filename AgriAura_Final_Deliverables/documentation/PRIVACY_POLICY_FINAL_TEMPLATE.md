# AgriAura — Privacy Policy (Publish-Ready Template)

**Operator / Legal Entity:** `<LEGAL_ENTITY_OR_DEVELOPER_NAME>`  
**Effective Date:** `<EFFECTIVE_DATE>`  
**Public Hosted URL:** `<PUBLIC_HTTPS_POLICY_URL>` *(Required before Play Store submission)*  
**Support Contact:** `<CONTACT_EMAIL>`  

---

## 1. Overview
This Privacy Policy explains how **AgriAura** ("we", "our", "the App", and "the Website"), a gardening and crop-care companion built with Kotlin/Jetpack Compose (Android), React/TypeScript (Web), and a PHP + MySQL backend, collects, uses, stores, and protects your information.

## 2. Information We Collect
- **Account Information (provided by you):** Full name, username, email address, phone number, and password. Passwords are stored exclusively as salted cryptographic hashes via PHP `password_hash()` — never in plain text.
- **Garden & Planning Data (provided by you):** Garden space type, dimensions, container selections, plant categories, saved garden plants, planting dates, and custom calendar reminders.
- **Optional Camera / Photos (`CAMERA`):** Used only when you choose to capture or select a plant or garden image on your device. Current Android releases do **not** upload photos to our backend server.
- **Optional Location (`ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`):** Used only to request local weather data from **Open-Meteo** (`api.open-meteo.com`). No account identifiers are sent to Open-Meteo. If denied, AgriAura uses the default city (Vellore) or a city you enter manually.
- **Optional Notifications (`POST_NOTIFICATIONS`, Android 13+):** Used solely to deliver local reminders for your saved calendar events.

## 3. How We Use Your Information
- Create, authenticate, and manage your AgriAura account.
- Issue signed HS256 JWT authentication tokens to isolate and protect your personal records.
- Send hashed one-time password (OTP) verification emails strictly when you request a password reset.
- Display saved plants, watering schedules, calendar reminders, and live weather.

## 4. Storage & Security
- **Android:** Authentication tokens are encrypted at rest with **Android Keystore (`AES/GCM/NoPadding`, 256-bit key)** via `SecureTokenStore`. App backups are disabled (`android:allowBackup="false"`), and external connections require HTTPS (`network_security_config.xml`).
- **Web:** Session user details and JWT token are stored in browser `localStorage` and cleared immediately on logout or HTTP `401` expiry.
- **Backend:** All database queries use prepared statements; passwords and OTPs are cryptographically hashed. Production deployment must use HTTPS (`TLS`).

## 5. Third-Party Services
- **Open-Meteo API:** Receives only coordinates or city name for weather forecasts.
- **SMTP Email Service:** Used only when sending user-requested OTP password-reset emails.
- **No Analytics SDKs / No Firebase / No Advertising Trackers:** AgriAura does not integrate Firebase, ad networks, or third-party behavioral tracking SDKs.

## 6. Data Retention & Account Deletion
You can update your profile or permanently delete your account inside AgriAura (**Delete Account** screen on Android and **Settings → Delete Account** on Web). Account deletion removes your profile (`users`), saved plants (`user_garden`), calendar events (`calendar_events`), garden space measurements (`garden_space_details`), container selections (`user_containers`), and growing preferences (`user_grow_preferences`).

## 7. Contact & Required Owner Fields Before Publishing
Before hosting this document publicly or submitting to Google Play Console, replace:
1. `<LEGAL_ENTITY_OR_DEVELOPER_NAME>`
2. `<EFFECTIVE_DATE>`
3. `<PUBLIC_HTTPS_POLICY_URL>`
4. `<CONTACT_EMAIL>`
5. Link `<PUBLIC_HTTPS_POLICY_URL>` inside the app (Profile / About) and Play Console Data safety form.
