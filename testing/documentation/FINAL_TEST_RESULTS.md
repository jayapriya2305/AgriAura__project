# AgriAura — Final Test Results (Closure Run)

**Branch:** `fix/security-and-ci-hardening`  
**Latest Pushed Commit:** `c58712ef751fb20a2efe4e382abca3a96d7c53a3`  
**Verification Date:** 2026-12-31

## 1. Build Verification
- **Android Debug Build:** `gradlew.bat assembleDebug --offline --no-daemon` → **BUILD SUCCESSFUL in 15s** (39 tasks up-to-date).
- **React Production Build:** `npm.cmd run build` → **✓ built in 1.37s** (0 errors; pre-existing TFJS chunk/`eval` warning unchanged).
- **`npm audit --omit=dev`:** **0 vulnerabilities** (`info: 0, low: 0, moderate: 0, high: 0, critical: 0`).

## 2. Automated Test Suites (1,200 / 1,200 Passed)
| Suite | Total | Passed | Failed | Skipped | Blocked | Notes |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Mobile Application Testing | 300 | **300** | 0 | 0 | 0 | Static + live API contract checks |
| Website Testing (Selenium + Chrome) | 300 | **300** | 0 | 0 | 0 | `73.22s` against `http://127.0.0.1:5173` |
| Security Testing | 300 | **300** | 0 | 0 | 0 | `0 Critical, 0 High, 0 Medium, 0 Low` |
| Load and Performance Testing | 300 | **300** | 0 | 0 | 0 | 1/5/10/20 VUs + JWT checks |
| **Total** | **1,200** | **1,200** | **0** | **0** | **0** | **100.0% Pass Rate** |

## 3. GitHub Actions CI (Commit `c58712ef751fb20a2efe4e382abca3a96d7c53a3`)
- `52996074959` — 1. Mobile Application Automated Testing: **completed / success**
- `52996074975` — 2. Website Automated Testing: **completed / success**
- `52996075050` — 3. Security and Vulnerability Testing: **completed / success**
- `52996074969` — 4. Load and Performance Testing: **completed / success**

## 4. Physical Android Device Testing Status
- **Owner status:** Reported completed on physical phone.
- **Evidence inspection:** `adb devices -l` is empty and no device screenshots or Logcat logs exist in the project folders. Individual test cases are therefore recorded as **Pending attached evidence** rather than falsely marked independently verified.
