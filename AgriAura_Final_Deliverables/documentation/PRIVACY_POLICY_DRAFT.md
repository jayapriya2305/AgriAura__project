# AgriAura — Privacy Policy (DRAFT — Not Yet Hosted)

**Status:** Draft prepared for owner review prior to Google Play Store submission.  
**Last Updated:** 2026-12-31  
**Hosted URL:** *(Not yet published — host this policy at a public HTTPS URL before Play Store submission.)*

---

## 1. Overview
AgriAura ("the App" and "the Website") is a gardening and crop-care companion application built with Kotlin/Jetpack Compose (Android), React/TypeScript (Web), and a PHP + MySQL backend. This policy describes what data AgriAura actually collects, how it is used, where it is stored, and how users can manage or delete their data.

## 2. Information We Collect
- **Account Information (provided by you):** Full name, username, email address, phone number, and password (stored securely as a salted cryptographic hash via PHP `password_hash()` — never stored in plain text).
- **Garden & Planning Data (provided by you):** Selected garden space type, dimensions (length, width, unit), preferred container types, plant categories, saved garden plants, planting dates, and custom calendar reminders.
- **Optional Photos / Camera Access (`CAMERA`):** Used solely when you choose to capture or select a plant or garden image inside the app. Photos remain on your device unless an upload feature is explicitly enabled in a future release.
- **Location Data (`ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` — optional):** Used solely to request current local weather conditions from **Open-Meteo** (`api.open-meteo.com`). If you deny location permission, AgriAura falls back to the default city (Vellore) or any city name you manually enter.
- **Notifications (`POST_NOTIFICATIONS` — Android 13+ optional):** Used solely to deliver local reminders for your saved calendar events.

## 3. How We Use Your Information
- Create, authenticate, and manage your AgriAura account.
- Issue signed authentication tokens (JWT) to protect your personal garden, profile, and calendar records from unauthorized access.
- Send one-time password (OTP) verification emails exclusively when you request a password reset.
- Display your saved plants, watering schedules, calendar reminders, and live weather.

## 4. Local Device Storage & Security
- **Android:** Your session authentication token is encrypted at rest using **Android Keystore (AES-256-GCM)** via `SecureTokenStore`. App backups are disabled (`android:allowBackup="false"`), and network traffic enforces HTTPS for external hosts via `network_security_config.xml`.
- **Web:** Session user details and authentication token are stored in browser `localStorage` and cleared immediately on logout or account deletion.
- **Backend:** User passwords and password-reset OTPs are hashed with bcrypt/default PHP password hashing. All database queries use prepared statements.

## 5. Third-Party Services
- **Open-Meteo API:** Receives latitude/longitude coordinates (or city name) solely to return live temperature, humidity, and weather conditions. No account identifiers are sent to Open-Meteo.
- **SMTP Email Provider:** Used only when sending password-reset OTP emails triggered by you.

## 6. Data Retention & Account Deletion
You can edit your profile name and phone number or delete your account at any time. Deleting your account permanently removes your profile (`users`), saved plants (`user_garden`), calendar events (`calendar_events`), garden space measurements (`garden_space_details`), container selections (`user_containers`), and growing preferences (`user_grow_preferences`).

## 7. Contact & Play Store Pre-Submission Checklist
Before submitting AgriAura to the Google Play Store:
1. Replace `<CONTACT_EMAIL>` with a monitored support email address.
2. Host this finalized Privacy Policy at a **public HTTPS URL**.
3. Add a link to the hosted Privacy Policy inside the Android app (e.g., Profile / About screen) and in the Google Play Console **Data safety** form.
4. Confirm production API traffic uses **HTTPS** (removing local development IP rules from `network_security_config.xml` for release builds).
5. Ensure the Play Store Data safety declaration accurately lists Account Info, Optional Location (weather only), and Optional Camera (local image capture).

**Contact:** `<CONTACT_EMAIL>`
