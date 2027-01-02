"""
Generates a GitHub Actions Job Summary Markdown report directly from the actual
executed JSON test result files (zero hardcoded pass/fail counts).
Writes to $GITHUB_STEP_SUMMARY when running in CI, or stdout when run locally.
"""

import json
import os
from pathlib import Path

ROOT = Path(__file__).parent


def load_stats(rel_path: str):
    p = ROOT / rel_path
    if not p.exists():
        return {"total": 0, "passed": 0, "failed": 0, "blocked": 0, "not_exec": 0, "duration": None, "sev": {}}
    data = json.loads(p.read_text(encoding="utf-8"))
    summary = data.get("summary", {})
    total = int(data.get("total", sum(summary.values())))
    passed = int(summary.get("Passed", 0))
    failed = int(summary.get("Failed", 0))
    blocked = int(summary.get("Blocked", 0))
    not_exec = int(summary.get("Not Executed", max(0, total - passed - failed - blocked)))
    dur = data.get("duration_s")
    if dur is None:
        ms_sum = sum(float(r.get("duration_ms", 0) or 0) for r in data.get("results", []))
        dur = round(ms_sum / 1000.0, 1) if ms_sum else 0.0
    sev = data.get("failed_by_severity", {"Critical": 0, "High": 0, "Medium": 0, "Low": 0})
    return {
        "total": total,
        "passed": passed,
        "failed": failed,
        "blocked": blocked,
        "not_exec": not_exec,
        "duration": dur,
        "sev": sev,
    }


def main():
    web = load_stats("website/website_test_results.json")
    mob = load_stats("mobile/mobile_test_results.json")
    sec = load_stats("security/security_test_results.json")
    perf = load_stats("performance/performance_test_results.json")

    grand_total = web["total"] + mob["total"] + sec["total"] + perf["total"]
    grand_pass = web["passed"] + mob["passed"] + sec["passed"] + perf["passed"]
    grand_fail = web["failed"] + mob["failed"] + sec["failed"] + perf["failed"]
    grand_block = web["blocked"] + mob["blocked"] + sec["blocked"] + perf["blocked"]

    lines = [
        "# AgriAura — Automated Test Results Summary",
        "",
        "### 1. Selenium Web E2E Tests",
        f"- **Total Tests:** {web['total']} | **Passed:** {web['passed']} | **Failed:** {web['failed']} | **Blocked:** {web['blocked']} | **Pending:** {web['not_exec']} | **Duration:** {web['duration']}s",
        "",
        "### 2. Android Mobile & API Tests",
        f"- **Total Tests:** {mob['total']} | **Passed:** {mob['passed']} | **Failed:** {mob['failed']} | **Blocked (No Emulator in CI):** {mob['blocked']} | **Duration:** {mob['duration']}s",
        "",
        "### 3. Security & Vulnerability Scan",
        f"- **Checks:** {sec['total']} | **Passed:** {sec['passed']} | **Failed:** {sec['failed']}",
        f"- **Failed Severity:** Critical: {sec['sev'].get('Critical', 0)} | High: {sec['sev'].get('High', 0)} | Medium: {sec['sev'].get('Medium', 0)} | Low: {sec['sev'].get('Low', 0)}",
        "",
        "### 4. API Load & Performance Tests",
        f"- **Cases:** {perf['total']} | **Passed:** {perf['passed']} | **Failed:** {perf['failed']} | **Duration:** {perf['duration']}s",
        "",
        "| Suite | Total | Passed | Failed | Blocked |",
        "| --- | ---: | ---: | ---: | ---: |",
        f"| Selenium Web E2E | {web['total']} | {web['passed']} | {web['failed']} | {web['blocked']} |",
        f"| Android Mobile & API | {mob['total']} | {mob['passed']} | {mob['failed']} | {mob['blocked']} |",
        f"| Security & Vulnerability | {sec['total']} | {sec['passed']} | {sec['failed']} | {sec['blocked']} |",
        f"| API Load & Performance | {perf['total']} | {perf['passed']} | {perf['failed']} | {perf['blocked']} |",
        f"| **Total** | **{grand_total}** | **{grand_pass}** | **{grand_fail}** | **{grand_block}** |",
        "",
        "Download the **`agriaura-full-test-suite-report`** artifact below for **`Complete_Software_Testing_Suite.xlsx`**, JSON results, and security/performance reports.",
        "",
        "*Job summary generated automatically at run-time from executed JSON test outputs.*",
        "",
    ]
    md = "\n".join(lines)

    summary_path = os.environ.get("GITHUB_STEP_SUMMARY", "").strip()
    if summary_path:
        with open(summary_path, "a", encoding="utf-8") as fh:
            fh.write(md)
        print(f"Wrote job summary to {summary_path}")
    else:
        print(md)


if __name__ == "__main__":
    main()
