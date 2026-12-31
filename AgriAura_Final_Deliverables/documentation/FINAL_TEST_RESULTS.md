# AgriAura — Final Test Results

**Branch:** `fix/security-and-ci-hardening`  
**Latest Pushed Commit:** `111d247845438f6a1678d445862c5d3603c01250`  
**Execution Date:** 2026-12-31

---

## 1. Build Results — A. COMPLETED
| Build | Command | Result | Notes |
| --- | --- | --- | --- |
| Android Debug APK | `gradlew.bat assembleDebug --offline --no-daemon` (JDK `Android Studio1\jbr`) | **BUILD SUCCESSFUL in 14s** | 39 actionable tasks: 39 up-to-date. |
| React / Vite Production Bundle | `npm.cmd run build` (`tsc -b && vite build`) | **Built in 925ms** | 0 TypeScript or build errors. Pre-existing `@tensorflow/tfjs-tflite` chunk-size and `eval` warning unchanged. |

---

## 2. Automated Test Suites (Fresh Local Execution) — A. COMPLETED
| Suite | Timestamp | Total | Passed | Failed | Skipped | Blocked | Notes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Mobile Application Testing | `2026-12-31T21:17:01` | 300 | **300** | 0 | 0 | 0 | Static + live API contract checks. |
| Website Testing (Selenium + Chrome) | `2026-12-31T21:18:20` | 300 | **300** | 0 | 0 | 0 | `73.24s` against `http://127.0.0.1:5173` (`C:\xampp\htdocs\AgriAura_web`). |
| Security Testing | `2026-12-31T21:17:04` | 300 | **300** | 0 | 0 | 0 | `0 Critical, 0 High, 0 Medium, 0 Low`. |
| Load and Performance Testing | `2026-12-31T21:18:32` | 300 | **300** | 0 | 0 | 0 | 1/5/10/20 VUs + JWT Bearer + `dist/` checks. |
| **Total** | | **1,200** | **1,200** | **0** | **0** | **0** | **100.0% Pass Rate** |

**Master Excel Workbook:** `testing/test-cases/Complete_Software_Testing_Suite.xlsx` regenerated cleanly with 5 sheets (`Summary Dashboard` + 4 suites, 300 rows each).

---

## 3. GitHub Actions CI Results (Commit `111d247845438f6a1678d445862c5d3603c01250`) — A. COMPLETED
| Workflow | Run ID | Status | Conclusion | Link |
| --- | --- | --- | --- | --- |
| 1. Mobile Application Automated Testing | `52991104362` | `completed` | **success** | https://github.com/jayapriya2305/AgriAura__project/actions/runs/52991104362 |
| 2. Website Automated Testing | `52991104410` | `completed` | **success** | https://github.com/jayapriya2305/AgriAura__project/actions/runs/52991104410 |
| 3. Security and Vulnerability Testing | `52991104369` | `completed` | **success** | https://github.com/jayapriya2305/AgriAura__project/actions/runs/52991104369 |
| 4. Load and Performance Testing | `52991104412` | `completed` | **success** | https://github.com/jayapriya2305/AgriAura__project/actions/runs/52991104412 |

*(Note: The 5 new markdown documentation files created in this turn are uncommitted docs-only files and have not yet been pushed to trigger a new CI run.)*

---

## 4. Physical Device Testing — B. BLOCKED
- **ADB Check:** `adb.exe devices -l` returned an empty list (`List of devices attached`).
- **Status:** Physical-device testing on `iQOO Z9s Pro` has **NOT** been executed.
- **Unverified on real hardware:** APK install, Login with masked password, **Log Out** confirmation dialog, on-device encrypted token removal, Back navigation prevention after logout, preserved weather/calendar preferences, live garden CRUD, and OTP password reset flow.

### Wireless Debugging Steps to Connect `iQOO Z9s Pro`
1. Connect the phone and PC to the same Wi-Fi network (PC LAN IP: `192.168.1.25`).
2. On the phone: **Settings → Developer options → Wireless debugging → On**.
3. Tap **Pair device with pairing code** and run:
   ```powershell
   & "<USER_HOME>\AppData\Local\Android\Sdk\platform-tools\adb.exe" pair <PHONE_IP>:<PAIRING_PORT> <6_DIGIT_CODE>
   ```
4. Read the main IP & port on the Wireless debugging screen and run:
   ```powershell
   & "<USER_HOME>\AppData\Local\Android\Sdk\platform-tools\adb.exe" connect <PHONE_IP>:<DEBUG_PORT>
   & "<USER_HOME>\AppData\Local\Android\Sdk\platform-tools\adb.exe" devices -l
   ```
5. Temporarily point `RetrofitClient.BASE_URL` to `http://192.168.1.25/agriaura_api/` for physical LAN testing (never ship this LAN IP in production).

---

## 5. Known Warnings (Non-Blocking)
- **Vite build warning:** Pre-existing `@tensorflow/tfjs-tflite` chunk size (>500 kB) and direct `eval` warning inside `node_modules/@tensorflow/tfjs-tflite/dist/tf-tflite.fesm.js` (kept intentionally untouched to preserve existing Web TFLite Disease Detection).
- **Gradle Kapt warning:** `Kapt currently doesn't support language version 2.0+. Falling back to 1.9.` (build succeeds cleanly).
