# AgriAura — System Architecture & REST API Documentation

## 1. High-Level Architecture

```text
+-----------------------------------+      +------------------------------------+
|   AgriAura Android Application    |      |     AgriAura React Website         |
|  Kotlin + Jetpack Compose + Room  |      |   React 18 + Vite + TypeScript     |
|  Retrofit2 + OkHttp + Keystore    |      |   Axios + Tailwind + React Router  |
+-----------------+-----------------+      +------------------+-----------------+
                  |  HTTPS (prod) / HTTP (local dev)          |
                  |  Authorization: Bearer <HS256 JWT>        |
                  +---------------------+---------------------+
                                        v
                   +----------------------------------------+
                   |    PHP REST API Backend (agriaura_api) |
                   |   jwt_helper.php + Prepared Statements |
                   |   PHPMailer (SMTP OTP Reset Flow)      |
                   +--------------------+-------------------+
                                        | mysqli (prepared statements)
                                        v
                   +----------------------------------------+
                   |      MySQL Database (agriaura_db)      |
                   |  9 tables: users, password_resets,     |
                   |  crops, plants, user_garden,           |
                   |  calendar_events, garden_space_details,|
                   |  user_containers, user_grow_preferences|
                   +----------------------------------------+
```

External API (no user identifiers sent): **Open-Meteo** (`api.open-meteo.com`) for live weather.

---

## 2. Authentication & Session Design
- `POST login.php` verifies bcrypt password (`password_verify`) and returns user profile JSON + signed **HS256 JWT** (`jwt_sign(['sub' => $userId, 'email' => $email])`, 7-day expiry).
- **Android:** Stored encrypted via `SecureTokenStore.kt` (`AndroidKeyStore` + `AES/GCM/NoPadding`, random 12-byte IV). `RetrofitClient.kt` attaches `Authorization: Bearer <token>` via OkHttp Interceptor.
- **Web:** Stored in `localStorage` (`agriaura_auth_token` + `agriaura_user_session`). `apiClient.ts` attaches `Authorization: Bearer <token>` and clears session on HTTP `401`.
- **PHP Backend:** `require_auth_user($requestedUserId)` verifies signature, expiration, and ownership (`sub === user_id`), returning HTTP `401` (missing/invalid/expired token) or `403` (cross-user access attempt).

---

## 3. Complete REST API Endpoint Reference (21 Endpoints)

### Public / Authentication Endpoints
| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `POST` | `register.php` | Register new user account (`password_hash`) | Public |
| `POST` | `login.php` | Authenticate user, return profile + HS256 JWT | Public |
| `POST` | `forgot_password.php` | Password reset initiation (preserved untouched) | Public |
| `POST` | `send_otp.php` | Send hashed OTP email via PHPMailer SMTP | Public |
| `POST` | `verify_otp.php` | Verify submitted OTP against `password_resets` | Public |
| `POST` | `reset_password.php` | Update user password after OTP verification | Public |

### Catalog / Recommendation Endpoints
| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| `GET` | `get_recommended_crops.php?ph=&texture=&district=` | Query `crops` table by soil pH & texture | Public |
| `GET` | `get_crop_details.php?crop_name=` | Fetch agronomic details for one crop | Public |
| `POST` | `plant_recommendations.php` | Query `plants` by space, category & container | Public |

### User-Scoped Protected Endpoints (All 13 Require `Authorization: Bearer <JWT>`)
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `get_profile.php?user_id=` | Read logged-in user profile |
| `POST` | `update_profile.php` | Update name and phone number |
| `POST` | `delete_account.php` | Permanently delete account & cascade user records |
| `GET` | `get_calendar_events.php?user_id=` | Read user's calendar events |
| `POST` | `save_calendar_event.php` | Create/save a calendar reminder |
| `POST` | `delete_calendar_event.php` | Delete a calendar reminder |
| `GET` | `get_my_garden.php?user_id=` | Read user's saved garden plants |
| `POST` | `add_plant.php` | Add plant to `user_garden` |
| `POST` | `delete_plant.php` | Remove plant from `user_garden` |
| `POST` | `save_garden_space.php` | Save selected garden space type |
| `POST` | `save_plan_space.php` | Save garden area dimensions |
| `POST` | `save_containers.php` | Save container selections |
| `POST` | `save_grow_preferences.php` | Save plant category preferences |

---

## 4. Database Tables (`agriaura_db`)
| Table | Verified Live Row Count | Purpose |
| --- | ---: | --- |
| `users` | 8 | User accounts & hashed passwords |
| `password_resets` | — | Hashed password reset OTP records |
| `crops` | 14 | Crop catalog & soil/season details |
| `plants` | 36 | Plant recommendation catalog |
| `user_garden` | 13 | User-saved garden plants |
| `calendar_events` | 0 | User-created reminders |
| `garden_space_details` | 31 | User space types & measurements |
| `user_containers` | 134 | User container selections |
| `user_grow_preferences` | 30 | User growing category preferences |
