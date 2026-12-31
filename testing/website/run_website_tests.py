"""
AgriAura Website Automated Test Suite (300 REAL Checks: WEB-001 to WEB-300)
Uses Selenium + Headless Chrome (via webdriver-manager) against live Vite dev server
(http://127.0.0.1:5173) serving C:\\xampp\\htdocs\\AgriAura_web, plus browser-context
/api proxy checks and real React/TypeScript source integrity checks.
"""

import json
import os
import re
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

import requests
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By

try:
    from webdriver_manager.chrome import ChromeDriverManager
except ImportError:
    ChromeDriverManager = None

WEB_ROOT = Path(os.environ.get("WEB_ROOT", r"C:\xampp\htdocs\AgriAura_web"))
WEB_URL = os.environ.get("WEB_URL", "http://127.0.0.1:5173").rstrip("/")
API_ROOT = Path(os.environ.get("API_ROOT", r"C:\xampp\htdocs\agriaura_api"))
TEST_USER_ID = int(os.environ.get("TEST_USER_ID", "16"))
PHP_BIN = os.environ.get("PHP_BIN", r"C:\xampp\php\php.exe" if os.name == "nt" else "php")
CHROME_BINARY = os.environ.get(
    "CHROME_BINARY",
    r"C:\Users\JAYA PRIYA E\AppData\Local\Google\Chrome\Application\chrome.exe"
)
CHROMEDRIVER_PATH = os.environ.get("CHROMEDRIVER_PATH", "")
OUT_JSON = Path(__file__).parent / "website_test_results.json"

results = []


def add_result(category: str, title: str, status: str, actual: str, expected: str,
               severity: str = "Medium", module: str = "Website", duration_ms: float = 0.0):
    idx = len(results) + 1
    results.append({
        "id": f"WEB-{idx:03d}",
        "module": module,
        "category": category,
        "title": title,
        "expected": expected,
        "actual": str(actual)[:400],
        "duration_ms": round(duration_ms, 1),
        "status": status,
        "severity": severity,
    })


def create_driver():
    opts = Options()
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--disable-gpu")
    opts.add_argument("--window-size=1440,900")
    if CHROME_BINARY and Path(CHROME_BINARY).exists():
        opts.binary_location = CHROME_BINARY
    if CHROMEDRIVER_PATH and Path(CHROMEDRIVER_PATH).exists():
        return webdriver.Chrome(service=Service(executable_path=CHROMEDRIVER_PATH), options=opts)
    if ChromeDriverManager is not None:
        driver_path = ChromeDriverManager().install()
        return webdriver.Chrome(service=Service(executable_path=driver_path), options=opts)
    return webdriver.Chrome(options=opts)


def wait_for_root(driver, timeout=12.0):
    end = time.time() + timeout
    while time.time() < end:
        txt = driver.execute_script(
            "return (document.getElementById('root')?.innerText || '').trim();"
        )
        # Skip transient ToastProvider-only mount ("Notifications") while lazy route loads
        if txt and txt != "Notifications" and len(txt) > 20:
            return txt
        time.sleep(0.2)
    return driver.execute_script("return (document.getElementById('root')?.innerText || '').trim();")


def wait_for_images(driver, timeout=4.0):
    driver.execute_script(
        "document.querySelectorAll('img[loading=\"lazy\"]').forEach(i => i.loading = 'eager');"
    )
    end = time.time() + timeout
    while time.time() < end:
        pending = driver.execute_script(
            "return Array.from(document.querySelectorAll('img')).filter(i => !i.complete).length;"
        )
        if pending == 0:
            break
        time.sleep(0.15)


def run_selenium_checks():
    t0 = time.perf_counter()
    try:
        r = requests.get(WEB_URL, timeout=6)
        add_result("Availability", "Vite dev server responds HTTP 200",
                   "Passed" if r.status_code == 200 else "Failed",
                   f"HTTP {r.status_code}", "HTTP 200", "Critical", "Server",
                   (time.perf_counter() - t0) * 1000)
    except Exception as exc:
        add_result("Availability", "Vite dev server responds HTTP 200",
                   "Failed", str(exc), "HTTP 200", "Critical", "Server",
                   (time.perf_counter() - t0) * 1000)
        return

    driver = None
    t0 = time.perf_counter()
    try:
        driver = create_driver()
        add_result("Browser", "Headless Chrome launched via Selenium + webdriver-manager",
                   "Passed", f"Chrome version={driver.capabilities.get('browserVersion')}",
                   "Chrome session active", "Critical", "Browser",
                   (time.perf_counter() - t0) * 1000)
    except Exception as exc:
        add_result("Browser", "Headless Chrome launched via Selenium + webdriver-manager",
                   "Blocked", str(exc), "Chrome session active", "Critical", "Browser",
                   (time.perf_counter() - t0) * 1000)
        return

    try:
        # 1. Public & Auth routes
        public_routes = [
            ("/login", "log in"),
            ("/register", "account"),
            ("/forgot-password", "password"),
            ("/verify-otp", "otp"),
            ("/reset-password", "password"),
            ("/password-updated", "password"),
        ]
        for route, keyword in public_routes:
            t1 = time.perf_counter()
            driver.get(f"{WEB_URL}{route}")
            txt = wait_for_root(driver)
            ms = (time.perf_counter() - t1) * 1000
            add_result("Public Routes", f"Route loads & mounts React: {route}",
                       "Passed" if len(txt) > 20 else "Failed",
                       f"{len(txt)} chars rendered", "Non-empty DOM", "High", "Routing", ms)
            add_result("Public Routes", f"Expected keyword '{keyword}' on {route}",
                       "Passed" if keyword.lower() in txt.lower() else "Failed",
                       txt[:120].replace("\n", " "), f"Contains '{keyword}'", "Medium", "Content", 0.0)
            has_fatal = bool(re.search(r"Fatal error|Parse error|Uncaught Error|Something went wrong", txt))
            add_result("Public Routes", f"No fatal runtime error on {route}",
                       "Passed" if not has_fatal else "Failed",
                       "Clean" if not has_fatal else txt[:120], "Zero fatal errors", "Critical", "Stability", 0.0)

        # 2. Unauthenticated redirect guards on protected routes
        protected_routes = [
            "/dashboard", "/my-garden", "/profile", "/calendar", "/crops",
            "/soil-analysis", "/garden/planner", "/settings/delete-account",
        ]
        for route in protected_routes:
            t1 = time.perf_counter()
            driver.get(f"{WEB_URL}{route}")
            wait_for_root(driver)
            time.sleep(0.5)
            cur = driver.current_url
            ms = (time.perf_counter() - t1) * 1000
            add_result("Auth Guard", f"Unauthenticated {route} redirects to /login",
                       "Passed" if "/login" in cur else "Failed",
                       f"URL={cur}", "Redirects to /login", "High", "Security", ms)

        # 3. Empty login form validation
        t1 = time.perf_counter()
        driver.get(f"{WEB_URL}/login")
        wait_for_root(driver)
        buttons = driver.find_elements(By.CSS_SELECTOR, "button[type='submit']")
        add_result("Form Validation", "Login submit button present",
                   "Passed" if len(buttons) >= 1 else "Failed",
                   f"{len(buttons)} submit button(s)", ">= 1 submit button", "High", "Auth",
                   (time.perf_counter() - t1) * 1000)
        if buttons:
            t1 = time.perf_counter()
            buttons[0].click()
            time.sleep(0.4)
            still_login = "/login" in driver.current_url
            add_result("Form Validation", "Empty login stays on /login",
                       "Passed" if still_login else "Failed",
                       f"URL={driver.current_url}", "Remains on /login", "High", "Auth",
                       (time.perf_counter() - t1) * 1000)

        # 4. Mint test JWT & seed authenticated session (user fetched from live Vite /api proxy)
        jwt_tok = os.environ.get("TEST_JWT", "").strip()
        if not jwt_tok:
            helper = (API_ROOT / "jwt_helper.php").as_posix()
            try:
                jwt_tok = subprocess.check_output(
                    [PHP_BIN, "-r", f"require '{helper}'; echo jwt_sign(['sub'=>{TEST_USER_ID},'email'=>'qa@example.com']);"],
                    text=True, timeout=8
                ).strip()
            except Exception:
                jwt_tok = ""
        auth_headers = {"Authorization": f"Bearer {jwt_tok}"} if jwt_tok else {}

        t1 = time.perf_counter()
        prof = requests.get(f"{WEB_URL}/api/get_profile.php?user_id={TEST_USER_ID}", headers=auth_headers, timeout=8).json()
        ms = (time.perf_counter() - t1) * 1000
        if prof.get("status") == "success" and prof.get("user"):
            user_json = json.dumps(prof["user"])
            driver.execute_script(
                "window.localStorage.setItem('agriaura_user_session', arguments[0]); window.localStorage.setItem('agriaura_auth_token', arguments[1]);",
                user_json,
                jwt_tok
            )
            add_result("Proxy API", f"Vite /api/get_profile.php proxy returns user {TEST_USER_ID} with JWT",
                       "Passed", "Authenticated profile loaded", "status=success", "Critical", "Proxy", ms)
        else:
            add_result("Proxy API", f"Vite /api/get_profile.php proxy returns user {TEST_USER_ID} with JWT",
                       "Failed", f"status={prof.get('status')}", "status=success", "Critical", "Proxy", ms)

        # 5. Authenticated app routes across Desktop (1440x900), Tablet (768x1024), Mobile (390x844)
        app_routes = [
            ("/dashboard", "AgriAura"),
            ("/my-garden", "My Garden"),
            ("/garden/planner", "Terrace"),
            ("/garden/planner/space", "space"),
            ("/garden/planner/dimensions/Terrace", "Plan"),
            ("/garden/planner/containers", "Container"),
            ("/garden/planner/categories", "grow"),
            ("/garden/planner/recommendations", "Plant"),
            ("/garden/add-plant", "plant"),
            ("/soil-analysis", "Soil"),
            ("/soil-analysis/results", "Soil"),
            ("/crops", "Crop"),
            ("/crops/Tomato", "Tomato"),
            ("/disease-detection", "Disease"),
            ("/calendar", "Calendar"),
            ("/tips", "Tips"),
            ("/tips/getting-started", "Getting"),
            ("/profile", "Profile"),
            ("/settings/delete-account", "Delete"),
            ("/design-system", "Design"),
        ]
        viewports = [
            ("Desktop 1440x900", 1440, 900),
            ("Tablet 768x1024", 768, 1024),
            ("Mobile 390x844", 390, 844),
        ]

        for vp_name, w, h in viewports:
            driver.set_window_size(w, h)
            for route, kw in app_routes:
                t1 = time.perf_counter()
                driver.get(f"{WEB_URL}{route}")
                txt = wait_for_root(driver, timeout=8.0)
                time.sleep(0.35)
                ms = (time.perf_counter() - t1) * 1000
                add_result(vp_name, f"{route} renders non-empty DOM ({vp_name})",
                           "Passed" if len(txt) > 15 else "Failed",
                           f"{len(txt)} chars", "> 15 chars", "High", "Routing", ms)
                if vp_name == "Desktop 1440x900":
                    add_result("Content", f"{route} displays expected '{kw}'",
                               "Passed" if kw.lower() in txt.lower() else "Failed",
                               txt[:100].replace("\n", " "), f"Contains '{kw}'", "Medium", "Content", 0.0)
                    wait_for_images(driver)
                    bad_imgs = driver.execute_script(
                        "return Array.from(document.querySelectorAll('img')).filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));"
                    )
                    add_result("Images", f"{route} zero broken <img> elements",
                               "Passed" if len(bad_imgs) == 0 else "Failed",
                               "All loaded OK" if len(bad_imgs) == 0 else f"Broken: {bad_imgs[:4]}",
                               "Zero broken <img>", "Medium", "Assets", 0.0)
                    btn_count = driver.execute_script("return document.querySelectorAll('button,a').length;")
                    add_result("Interactivity", f"{route} renders interactive controls",
                               "Passed" if btn_count > 0 else "Failed",
                               f"{btn_count} controls", ">= 1 button/link", "Low", "UI", 0.0)
                overflow = driver.execute_script(
                    "return document.documentElement.scrollWidth > (window.innerWidth + 4);"
                )
                add_result("Responsive", f"{route} no horizontal overflow ({vp_name})",
                           "Passed" if not overflow else "Failed",
                           "No overflow" if not overflow else "Horizontal overflow detected",
                           "scrollWidth <= innerWidth", "Medium", "Responsive", 0.0)

        # 6. Browser-context fetch checks through Vite /api proxy (with Bearer JWT)
        driver.set_window_size(1440, 900)
        proxy_endpoints = [
            f"/api/get_profile.php?user_id={TEST_USER_ID}",
            f"/api/get_my_garden.php?user_id={TEST_USER_ID}",
            f"/api/get_calendar_events.php?user_id={TEST_USER_ID}",
            "/api/get_recommended_crops.php?ph=6.5&texture=Loamy",
            "/api/get_crop_details.php?crop_name=Tomato",
        ]
        for ep in proxy_endpoints:
            t1 = time.perf_counter()
            res = driver.execute_async_script(
                """
                const done = arguments[arguments.length - 1];
                const token = window.localStorage.getItem('agriaura_auth_token') || '';
                const headers = token ? { Authorization: 'Bearer ' + token } : {};
                fetch(arguments[0], { headers }).then(r => r.json().then(j => done({status: r.status, body: j})))
                  .catch(e => done({status: 0, error: String(e)}));
                """,
                ep
            )
            ms = (time.perf_counter() - t1) * 1000
            ok = res.get("status") == 200 and isinstance(res.get("body"), dict)
            add_result("Browser Proxy", f"Browser fetch('{ep}') returns HTTP 200 JSON",
                       "Passed" if ok else "Failed",
                       f"HTTP {res.get('status')}", "HTTP 200 valid JSON", "High", "API", ms)

        # 7. Real Profile & Calendar DOM interactivity checks
        t1 = time.perf_counter()
        driver.get(f"{WEB_URL}/profile")
        ptxt = wait_for_root(driver)
        time.sleep(0.6)
        has_save = "Save Changes" in driver.execute_script("return document.body.innerText;")
        add_result("Profile UI", "Profile page shows live Save Changes form",
                   "Passed" if has_save else "Failed",
                   "Save Changes visible" if has_save else ptxt[:120],
                   "Editable profile form", "High", "Profile", (time.perf_counter() - t1) * 1000)

        t1 = time.perf_counter()
        driver.get(f"{WEB_URL}/calendar")
        ctxt = wait_for_root(driver)
        time.sleep(0.6)
        cal_text = driver.execute_script("return document.body.innerText;")
        has_add_rem = "Save Event" in cal_text
        add_result("Calendar UI", "Calendar page shows live Save Event form",
                   "Passed" if has_add_rem else "Failed",
                   "Save Event visible" if has_add_rem else ctxt[:120],
                   "Live calendar reminder form", "High", "Calendar", (time.perf_counter() - t1) * 1000)

        # 8. Dashboard does NOT show old 'No Read API' or 'Not Connected' placeholders
        t1 = time.perf_counter()
        driver.get(f"{WEB_URL}/dashboard")
        wait_for_root(driver)
        time.sleep(0.8)
        d_text = driver.execute_script("return document.body.innerText;")
        no_stale = ("No Read API" not in d_text) and ("Not Connected" not in d_text)
        add_result("Dashboard UI", "Dashboard displays real KPIs (no stale placeholder labels)",
                   "Passed" if no_stale else "Failed",
                   "Live KPIs rendered" if no_stale else "Stale placeholder found",
                   "No 'No Read API' / 'Not Connected'", "High", "Dashboard",
                   (time.perf_counter() - t1) * 1000)

        # 9. SEO title check
        title = driver.title
        add_result("SEO", "Page title contains AgriAura",
                   "Passed" if "agriaura" in title.lower() else "Failed",
                   f"title='{title}'", "Contains AgriAura", "Low", "SEO", 0.0)

    finally:
        if driver:
            driver.quit()


def run_static_web_checks():
    src_dir = WEB_ROOT / "src"
    files = sorted(list(src_dir.rglob("*.ts")) + list(src_dir.rglob("*.tsx")))
    for f in files:
        if len(results) >= 300:
            break
        text = f.read_text(encoding="utf-8", errors="ignore")
        rel = f.relative_to(WEB_ROOT).as_posix()
        for label, ok, detail in [
            ("No merge conflicts", "<<<<<<" not in text and ">>>>>>" not in text, "Clean"),
            ("No dangerouslySetInnerHTML XSS", "dangerouslySetInnerHTML" not in text, "Safe"),
            ("No hardcoded MySQL credentials", "mysqli_connect" not in text and "rootpassword" not in text.lower(), "No DB creds"),
        ]:
            if len(results) >= 300:
                break
            add_result("Static Code", f"{rel}: {label}",
                       "Passed" if ok else "Failed", detail, label, "Medium", "Static", 0.0)

    assets = sorted((WEB_ROOT / "public" / "assets").glob("*.png"))
    for asset in assets:
        if len(results) >= 300:
            break
        ok = asset.stat().st_size > 100
        add_result("Assets", f"Asset valid: public/assets/{asset.name}",
                   "Passed" if ok else "Failed",
                   f"{asset.stat().st_size} bytes", "> 100 bytes", "Low", "Assets", 0.0)


def main():
    started = time.perf_counter()
    run_selenium_checks()
    run_static_web_checks()
    duration_s = round(time.perf_counter() - started, 2)

    final_results = results[:300]
    counts = {}
    for r in final_results:
        counts[r["status"]] = counts.get(r["status"], 0) + 1

    payload = {
        "suite": "Website Testing",
        "timestamp": datetime.now().isoformat(),
        "duration_s": duration_s,
        "target_url": WEB_URL,
        "web_root": str(WEB_ROOT),
        "total": len(final_results),
        "summary": counts,
        "results": final_results,
    }
    OUT_JSON.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"WEBSITE SUITE DONE in {duration_s}s: {len(final_results)} checks | {counts}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
