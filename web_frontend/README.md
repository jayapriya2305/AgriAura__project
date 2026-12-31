# AgriAura Web Application

Responsive **React + Vite + TypeScript** web counterpart of the **AgriAura** Android application, built against the **existing PHP REST APIs (`agriaura_api`)** and shared **MySQL database (`agriaura_db`)** following the **CPA40 — Android to Web Application (12-Step Guide)**.

---

## 1. Project Overview

AgriAura helps home gardeners plan terrace, balcony, window sill, indoor, and rooftop gardens, match crops to soil conditions (pH & texture), track saved plants and watering schedules, manage calendar reminders, check live weather, and review organic gardening guides — using the **exact same user accounts and database records** as the Android app.

---

## 2. Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend Framework | React 19 + TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 (custom AgriAura `@theme` design tokens) |
| Routing | React Router DOM v7 (lazy-loaded route code splitting) |
| HTTP Client | Axios (centralized client + interceptors + error normalization) |
| Icons | Lucide React |
| Backend | Existing PHP REST APIs (`C:\xampp\htdocs\agriaura_api`) |
| Database | Existing MySQL (`agriaura_db`) |
| Live Weather | Open-Meteo Forecast & Geocoding APIs (no API key required) |

---

## 3. System Architecture

```text
Existing Android App (Kotlin + Jetpack Compose) ─┐
                                                 ├── Existing PHP REST APIs (agriaura_api) ── MySQL (agriaura_db)
New React Website (React + Vite + TypeScript) ───┘
                                                 └── Open-Meteo Live Weather API (client-side HTTPS)
```

- Single source of truth: both Android and Web read and write the **same MySQL tables** via the **same PHP endpoints**.
- In local development, Vite proxies `/api/*` → `http://localhost/agriaura_api/*` to avoid browser CORS issues.
- Zero Firebase, zero hardcoded mock users, zero fake statistics.

---

## 4. Folder Structure

```text
AgriAura_web/
├── public/
│   ├── assets/                 # Copied AgriAura Android PNG drawables (logo, plants, crops, spaces, containers, tips)
│   ├── models/                 # Existing TFLite plant disease model + labels.json
│   └── tflite-wasm/            # WASM runtime assets (for pre-existing DiseaseDetectionPage)
├── src/
│   ├── components/
│   │   ├── PageHeader.tsx
│   │   ├── PlannerStepper.tsx
│   │   └── ui/                 # Badge, Button, Card, DataTable, Dialog/ConfirmDialog, EmptyState, Input, Select, Skeleton
│   ├── hooks/                  # useAuth, useDebounce, useToast
│   ├── layouts/                # AppShell (responsive sidebar + native <dialog> drawer), AuthLayout
│   ├── pages/
│   │   ├── auth/               # Login, Register, ForgotPassword, OtpVerification, ResetPassword, PasswordUpdated
│   │   ├── crops/              # CropsCatalogPage, CropDetailPage
│   │   ├── garden/             # TerraceIntro, SpaceSelection, PlanSpace, ContainerSelection, WhatToGrow, PlantRecommendations, AddPlant, MyGarden
│   │   ├── soil/               # SoilAnalysisPage, SoilResultsPage
│   │   ├── tips/               # TipsHubPage, TipsDetailPage, tipsData.ts
│   │   ├── CalendarPage.tsx    # Custom MySQL events + real plant watering/planting reminders
│   │   ├── DashboardPage.tsx   # Live KPIs, Weather banner, Core modules, Crop Directory, Plant Preview
│   │   ├── DeleteAccountPage.tsx
│   │   ├── DesignSystemPage.tsx
│   │   ├── DiseaseDetectionPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   └── ProfilePage.tsx     # Live profile fetch, Edit Profile & Save Changes
│   ├── routes/                 # AppRoutes, RouteGuards, navigation
│   ├── services/               # apiClient, authService, calendarService, cropService, gardenService, plantService, weatherService
│   ├── store/                  # AuthContext, GardenPlannerContext, ToastContext, sessionStorage
│   ├── types/                  # api, auth, calendar, crop, disease, garden, plant, weather
│   ├── utils/                  # assetMap, cn, plantSchedule, validation
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env
├── .env.example
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 5. Android-to-Web Feature Comparison

| Feature | Android Screen | Web Page / Route | Status |
| --- | --- | --- | --- |
| Splash / Welcome | `SplashScreen.kt` | Redirect to `/login` or `/dashboard` | Implemented |
| Login | `LoginScreen.kt` | `/login` | Implemented & Shared DB |
| Registration | `CreateAccountScreen.kt` | `/register` | Implemented & Shared DB |
| Forgot Password | `ForgotPasswordScreen.kt` | `/forgot-password` | Implemented |
| OTP Verification | `OtpVerificationScreen.kt` | `/verify-otp` | Implemented |
| Reset Password | `NewCredentialsScreen.kt` | `/reset-password` | Implemented |
| Password Updated | `PasswordUpdatedScreen.kt` | `/password-updated` | Implemented |
| Home Dashboard | `HomeScreen.kt` | `/dashboard` | Implemented (real KPIs + Weather) |
| Live Weather | `HomeScreen.kt` + `WeatherService.kt` | `/dashboard` weather banner + city dialog | Implemented (Open-Meteo + GPS/Vellore fallback) |
| Profile View & Edit | `ProfileDetailsScreen.kt` | `/profile` | Implemented (live GET + UPDATE) |
| Delete Account | `DeleteAccountScreen.kt` | `/settings/delete-account` | Implemented (live DELETE + confirm dialog) |
| Calendar & Reminders | `CalendarScreen.kt` | `/calendar` | Implemented (custom events + plant reminders) |
| Terrace Intro | `TerraceIntroScreen.kt` | `/garden/planner` | Implemented |
| Garden Space Selection | `CreateGardenScreen.kt` | `/garden/planner/space` | Implemented |
| Plan Space | `PlanSpaceScreen.kt` | `/garden/planner/dimensions/:spaceType` | Implemented |
| Container Selection | `ContainerSelectionScreen.kt` | `/garden/planner/containers` | Implemented |
| What to Grow | `WhatToGrowScreen.kt` | `/garden/planner/categories` | Implemented |
| Plant Recommendations | `PlantRecommendationsScreen.kt` | `/garden/planner/recommendations` | Implemented |
| Add Plant | `AddPlantScreen.kt` | `/garden/add-plant` | Implemented |
| My Garden & Delete Plant | `MyGardenDashboardScreen.kt` | `/my-garden` | Implemented (live GET + DELETE + watering cycle) |
| Soil Analysis | `SoilAnalysisScreen.kt` | `/soil-analysis` | Implemented |
| Soil Results | `SoilRecommendationScreen.kt` | `/soil-analysis/results` | Implemented |
| Recommended Crops | `RecommendedCropsScreen.kt` | `/crops` | Implemented (live from MySQL) |
| Crop Details | `CropDetailScreen.kt` | `/crops/:cropName` | Implemented (live from MySQL) |
| Tips & Learning Hub | `TipsScreen.kt` | `/tips`, `/tips/:topic` | Implemented |
| Disease Detection | `DiseaseDetectionScreen.kt` | `/disease-detection` | Pre-existing in web folder (no new AI/SLM/RAG added) |

---

## 6. PHP API Integration Documentation

All calls route through the centralized Axios client (`src/services/apiClient.ts`) using `VITE_API_BASE_URL` (default `/api`, proxied to `http://localhost/agriaura_api`).

| Service | Method | Endpoint | Purpose |
| --- | --- | --- | --- |
| `authService` | POST | `/register.php` | Create new user account |
| `authService` | POST | `/login.php` | Authenticate existing user |
| `authService` | POST | `/forgot_password.php` | Password recovery check |
| `authService` | POST | `/send_otp.php` | Send OTP email |
| `authService` | POST | `/verify_otp.php` | Verify OTP code |
| `authService` | POST | `/reset_password.php` | Update password after OTP |
| `authService` | GET | `/get_profile.php?user_id=...` | Fetch logged-in user profile |
| `authService` | POST | `/update_profile.php` | Update `name` and `phone` |
| `authService` | POST | `/delete_account.php` | Delete user and associated records |
| `gardenService` | POST | `/save_garden_space.php` | Save space dimensions |
| `gardenService` | POST | `/save_plan_space.php` | Save plan space |
| `gardenService` | POST | `/save_containers.php` | Save selected containers |
| `gardenService` | POST | `/save_grow_preferences.php` | Save plant categories |
| `plantService` | POST | `/plant_recommendations.php` | Fetch matching plants |
| `plantService` | POST | `/add_plant.php` | Add plant to `user_garden` |
| `plantService` | GET | `/get_my_garden.php?user_id=...` | Fetch user's saved plants |
| `plantService` | POST | `/delete_plant.php` | Delete user's plant by row ID |
| `calendarService` | GET | `/get_calendar_events.php?user_id=...` | Fetch user's reminders |
| `calendarService` | POST | `/save_calendar_event.php` | Save reminder for a date |
| `calendarService` | POST | `/delete_calendar_event.php` | Delete user's reminder |
| `cropService` | GET | `/get_recommended_crops.php?ph=...&texture=...` | Match crops by soil pH & texture |
| `cropService` | GET | `/get_crop_details.php?crop_name=...` | Fetch full crop cultivation details |

---

## 7. Database Integration Overview (`agriaura_db`)

Shared tables accessed via `agriaura_api`:
- `users` — accounts (`id, name, username, email, phone, password, created_at`)
- `password_resets` — OTP verification records
- `garden_space_details` — user garden dimensions
- `user_containers` — user container selections
- `user_grow_preferences` — user plant category preferences
- `plants` — 36-plant master catalog
- `user_garden` — saved plants per user (`planting_date` in `dd/MM/yyyy` drives the 2-day watering cycle)
- `crops` — 14-crop cultivation database (`soil_type, season, water_sunlight, fertilizer, image_name, ph_min, ph_max`)
- `calendar_events` — custom reminders per user (`id, user_id, event_date, title, description, created_at`)

---

## 8. AI, SLM, and RAG Details

Per the CPA40 Step 8 guidelines: **no new AI, SLM, or RAG features were added**. The pre-existing `DiseaseDetectionPage.tsx` (with local TFLite WASM assets in `public/models` and `public/tflite-wasm`) was preserved as-is without inventing new models or backend endpoints.

---

## 9. Installation, Environment Variables & Local Execution

### Prerequisites
- **XAMPP** with **Apache** and **MySQL** running (`agriaura_api` in `C:\xampp\htdocs\agriaura_api` and database `agriaura_db`).
- **Node.js 20+** and **npm**.

### Environment Variables (`.env`)
```env
VITE_API_BASE_URL=/api
VITE_API_PROXY_TARGET=http://localhost
```
For production deployment behind Apache/Nginx, set `VITE_API_BASE_URL` to your deployed PHP API URL (e.g., `/agriaura_api` when served from the same host, with CORS headers configured if cross-origin).

### Run Locally
```powershell
cd C:\xampp\htdocs\AgriAura_web
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Production Build & Preview
```powershell
npm run build
npm run preview
```

---

## 10. Testing & Verification Report

- **TypeScript + Production Build:** `npm run build` (`tsc -b && vite build`) → **Passed (`✓ built in 2.34s`, exit code 0)** with route-level code splitting.
- **Cross-Platform Shared Data Tests (via live `http://localhost/agriaura_api`):**
  - `get_profile.php?user_id=16` → returned real user `epriya` (`priya1123jaya@gmail.com`).
  - `get_my_garden.php?user_id=16` → returned 11 real saved plants.
  - `save_calendar_event.php` → `get_calendar_events.php` → `delete_calendar_event.php` → full CRUD round-trip verified and test row removed.
- **Static Assets:** All 53 missing Android drawable PNGs were copied into `public/assets/` so every plant, crop, container, space, and tip card displays its matching AgriAura artwork.

---

## 11. Known Limitations

- **Live Weather network requirement:** Open-Meteo requires outbound HTTPS access from the browser (cached weather or a clear retry state is shown when offline).
- **PHP session/token auth:** Existing PHP endpoints trust `user_id` supplied by the client without JWT/session cookies. Protected React routes improve UX only; server-side authentication tokens should be added before public internet deployment.
- **Browser vs. Native Notifications:** Calendar reminders save to MySQL and sync across Android and Web; native `AlarmManager` push notifications run on Android only.
- **TFLite Bundle Size Warning:** The pre-existing `@tensorflow/tfjs-tflite` chunk produces a Vite chunk-size and `eval` warning during production bundling (lazy-loaded only when visiting `/disease-detection`).
- **Missing manual UI verification:** Interactive browser walkthroughs of every form, camera preview, live Open-Meteo response, and OTP email delivery should be performed in a browser with internet connectivity and SMTP configured in `mail_config.php`.
