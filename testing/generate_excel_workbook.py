"""
Builds testing/test-cases/Complete_Software_Testing_Suite.xlsx
5 worksheets (16-column college/enterprise QA schema):
  1. Summary Dashboard (formula-driven totals, Pass %, Progress %, Severity breakdown)
  2. Mobile Application Testing (300 rows: MOB-001 to MOB-300)
  3. Website Testing (300 rows: WEB-001 to WEB-300)
  4. Security Testing (300 rows: SEC-001 to SEC-300)
  5. Load and Performance Testing (300 rows: PERF-001 to PERF-300)
"""

import json
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).parent
OUT_XLSX = ROOT / "test-cases" / "Complete_Software_Testing_Suite.xlsx"

SUITES = [
    (
        "Mobile Application Testing",
        ROOT / "mobile" / "mobile_test_results.json",
        "Android (Kotlin + Compose)",
        "testing/mobile/mobile_test_results.json",
        "Android project build, manifest, assets & live PHP REST API reachable",
    ),
    (
        "Website Testing",
        ROOT / "website" / "website_test_results.json",
        "Web (React + Vite + TS)",
        "testing/website/website_test_results.json",
        "Vite dev server (127.0.0.1:5173), Apache & MySQL running with Headless Chrome",
    ),
    (
        "Security Testing",
        ROOT / "security" / "security_test_results.json",
        "Security (Android + Web + PHP)",
        "testing/security/security_test_results.json",
        "Local staging PHP API, MySQL, Android & Web source available (safe non-destructive checks)",
    ),
    (
        "Load and Performance Testing",
        ROOT / "performance" / "performance_test_results.json",
        "Performance (API + MySQL + Web)",
        "testing/performance/performance_test_results.json",
        "Local Apache, MySQL, and built React dist/ bundle available; controlled VU load (1–20 VUs)",
    ),
]

HEADERS = [
    "Test Case ID",
    "Platform",
    "Module",
    "Testing Type",
    "Test Scenario",
    "Preconditions",
    "Test Steps",
    "Test Data",
    "Expected Result",
    "Actual Result",
    "Execution Status",
    "Priority",
    "Severity",
    "Automation Status",
    "Evidence Reference",
    "Remarks",
]

HEADER_FILL = PatternFill(start_color="0B6A33", end_color="0B6A33", fill_type="solid")
HEADER_FONT = Font(color="FFFFFF", bold=True, size=10)
TITLE_FONT = Font(color="0B4F2F", bold=True, size=15)
SECTION_FONT = Font(color="0B4F2F", bold=True, size=11)
SUB_FILL = PatternFill(start_color="E9FBEA", end_color="E9FBEA", fill_type="solid")
ALT_FILL = PatternFill(start_color="F6FFF5", end_color="F6FFF5", fill_type="solid")

PASS_FILL = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
FAIL_FILL = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")
BLOCK_FILL = PatternFill(start_color="FEF3C7", end_color="FEF3C7", fill_type="solid")
NE_FILL = PatternFill(start_color="F3F4F6", end_color="F3F4F6", fill_type="solid")
CRIT_FILL = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")
HIGH_FILL = PatternFill(start_color="FFEDD5", end_color="FFEDD5", fill_type="solid")
MED_FILL = PatternFill(start_color="FEF9C3", end_color="FEF9C3", fill_type="solid")
LOW_FILL = PatternFill(start_color="E0F2FE", end_color="E0F2FE", fill_type="solid")

THIN_BORDER = Border(
    left=Side(style="thin", color="D4E6D7"),
    right=Side(style="thin", color="D4E6D7"),
    top=Side(style="thin", color="D4E6D7"),
    bottom=Side(style="thin", color="D4E6D7"),
)


def derive_priority(severity: str) -> str:
    s = (severity or "Medium").strip().capitalize()
    if s in ("Critical", "High", "Medium", "Low"):
        return s
    return "Medium"


def build_steps(platform: str, module: str, category: str, title: str) -> str:
    return (
        f"1. Prepare {platform} environment for module '{module}'.\n"
        f"2. Execute automated {category} check: {title}.\n"
        f"3. Capture response/DOM/static verification result and compare against expected output."
    )


def populate_suite_sheet(
    wb: Workbook,
    sheet_name: str,
    json_path: Path,
    platform: str,
    evidence_file: str,
    preconditions: str,
) -> int:
    ws = wb.create_sheet(title=sheet_name)
    ws.append(HEADERS)
    for col_idx in range(1, len(HEADERS) + 1):
        c = ws.cell(row=1, column=col_idx)
        c.fill = HEADER_FILL
        c.font = HEADER_FONT
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = THIN_BORDER
    ws.row_dimensions[1].height = 28

    rows = []
    if json_path.exists():
        data = json.loads(json_path.read_text(encoding="utf-8"))
        rows = data.get("results", [])

    for r in rows:
        tc_id = r.get("id", "")
        module = r.get("module", "")
        category = r.get("category", "")
        title = r.get("title", "")
        severity = derive_priority(r.get("severity", "Medium"))
        priority = severity
        dur_ms = r.get("duration_ms", 0)
        status = r.get("status", "Not Executed")
        test_data = f"Category={category}; Module={module}"
        remarks = f"Duration: {dur_ms} ms" if dur_ms else "Automated static/live verification"

        ws.append([
            tc_id,
            platform,
            module,
            category,
            title,
            preconditions,
            build_steps(platform, module, category, title),
            test_data,
            r.get("expected", ""),
            r.get("actual", ""),
            status,
            priority,
            severity,
            "Automated",
            f"{evidence_file}#{tc_id}",
            remarks,
        ])

    last_row = max(2, len(rows) + 1)
    for row_idx in range(2, last_row + 1):
        is_alt = row_idx % 2 == 1
        for col_idx in range(1, len(HEADERS) + 1):
            cell = ws.cell(row=row_idx, column=col_idx)
            cell.border = THIN_BORDER
            if is_alt and col_idx not in (11, 12, 13):
                cell.fill = ALT_FILL
            cell.alignment = Alignment(
                horizontal="center" if col_idx in (1, 11, 12, 13, 14) else "left",
                vertical="center",
                wrap_text=(col_idx in (5, 6, 7, 8, 9, 10, 15, 16)),
            )

    widths = [13, 25, 16, 18, 38, 30, 42, 24, 28, 38, 16, 11, 11, 15, 38, 24]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(HEADERS))}{last_row}"

    # Dropdown validations
    dv_status = DataValidation(type="list", formula1='"Passed,Failed,Blocked,Not Executed"', allow_blank=False)
    dv_level = DataValidation(type="list", formula1='"Critical,High,Medium,Low"', allow_blank=False)
    ws.add_data_validation(dv_status)
    ws.add_data_validation(dv_level)
    dv_status.add(f"K2:K{last_row}")
    dv_level.add(f"L2:M{last_row}")

    # Conditional formatting: Execution Status (K)
    status_range = f"K2:K{last_row}"
    ws.conditional_formatting.add(status_range, CellIsRule(operator="equal", formula=['"Passed"'], fill=PASS_FILL, font=Font(color="166534", bold=True)))
    ws.conditional_formatting.add(status_range, CellIsRule(operator="equal", formula=['"Failed"'], fill=FAIL_FILL, font=Font(color="991B1B", bold=True)))
    ws.conditional_formatting.add(status_range, CellIsRule(operator="equal", formula=['"Blocked"'], fill=BLOCK_FILL, font=Font(color="92400E", bold=True)))
    ws.conditional_formatting.add(status_range, CellIsRule(operator="equal", formula=['"Not Executed"'], fill=NE_FILL, font=Font(color="374151")))

    # Conditional formatting: Priority & Severity (L:M)
    level_range = f"L2:M{last_row}"
    ws.conditional_formatting.add(level_range, CellIsRule(operator="equal", formula=['"Critical"'], fill=CRIT_FILL, font=Font(color="991B1B", bold=True)))
    ws.conditional_formatting.add(level_range, CellIsRule(operator="equal", formula=['"High"'], fill=HIGH_FILL, font=Font(color="9A3412", bold=True)))
    ws.conditional_formatting.add(level_range, CellIsRule(operator="equal", formula=['"Medium"'], fill=MED_FILL, font=Font(color="854D0E")))
    ws.conditional_formatting.add(level_range, CellIsRule(operator="equal", formula=['"Low"'], fill=LOW_FILL, font=Font(color="075985")))

    return len(rows)


def build_summary_dashboard(wb: Workbook):
    ws = wb.create_sheet(title="Summary Dashboard", index=0)
    ws["A1"] = "AgriAura — Complete Software Testing Suite Dashboard"
    ws["A1"].font = TITLE_FONT
    ws.merge_cells("A1:I1")
    ws.row_dimensions[1].height = 30

    ws["A2"] = "Formula-driven executive dashboard merged from live automated JSON execution reports (1,200 unique checks)"
    ws["A2"].font = Font(italic=True, color="4E5D52", size=10)
    ws.merge_cells("A2:I2")

    dash_headers = [
        "Test Suite",
        "Total Cases",
        "Executed",
        "Passed",
        "Failed",
        "Blocked",
        "Not Executed",
        "Pass %",
        "Progress %",
    ]
    ws.cell(row=4, column=1, value="1. Suite-Wise Execution Summary").font = SECTION_FONT
    for col_idx, text in enumerate(dash_headers, start=1):
        c = ws.cell(row=5, column=col_idx, value=text)
        c.fill = HEADER_FILL
        c.font = HEADER_FONT
        c.alignment = Alignment(horizontal="center", vertical="center")
        c.border = THIN_BORDER
    ws.row_dimensions[5].height = 24

    for idx, (sheet_name, *_rest) in enumerate(SUITES, start=6):
        s_status = f"'{sheet_name}'!K2:K301"
        ws.cell(row=idx, column=1, value=sheet_name)
        ws.cell(row=idx, column=2, value=f"=COUNTA('{sheet_name}'!A2:A301)")
        ws.cell(row=idx, column=3, value=f'=COUNTIF({s_status},"Passed")+COUNTIF({s_status},"Failed")+COUNTIF({s_status},"Blocked")')
        ws.cell(row=idx, column=4, value=f'=COUNTIF({s_status},"Passed")')
        ws.cell(row=idx, column=5, value=f'=COUNTIF({s_status},"Failed")')
        ws.cell(row=idx, column=6, value=f'=COUNTIF({s_status},"Blocked")')
        ws.cell(row=idx, column=7, value=f'=COUNTIF({s_status},"Not Executed")')
        ws.cell(row=idx, column=8, value=f"=IF(C{idx}>0,D{idx}/C{idx},0)")
        ws.cell(row=idx, column=9, value=f"=IF(B{idx}>0,C{idx}/B{idx},0)")
        ws.cell(row=idx, column=8).number_format = "0.0%"
        ws.cell(row=idx, column=9).number_format = "0.0%"
        for col_idx in range(1, 10):
            c = ws.cell(row=idx, column=col_idx)
            c.border = THIN_BORDER
            c.alignment = Alignment(horizontal="left" if col_idx == 1 else "center", vertical="center")

    # Totals row
    tot_row = 10
    ws.cell(row=tot_row, column=1, value="TOTAL")
    for col_idx in range(2, 8):
        col_ltr = get_column_letter(col_idx)
        ws.cell(row=tot_row, column=col_idx, value=f"=SUM({col_ltr}6:{col_ltr}9)")
    ws.cell(row=tot_row, column=8, value="=IF(C10>0,D10/C10,0)").number_format = "0.0%"
    ws.cell(row=tot_row, column=9, value="=IF(B10>0,C10/B10,0)").number_format = "0.0%"
    for col_idx in range(1, 10):
        c = ws.cell(row=tot_row, column=col_idx)
        c.fill = SUB_FILL
        c.font = Font(bold=True, color="0B4F2F")
        c.border = THIN_BORDER
        c.alignment = Alignment(horizontal="left" if col_idx == 1 else "center", vertical="center")

    # Section 2: Severity Breakdown
    ws.cell(row=12, column=1, value="2. Severity Breakdown Across All Suites").font = SECTION_FONT
    sev_headers = ["Test Suite", "Critical", "High", "Medium", "Low", "Total"]
    for col_idx, text in enumerate(sev_headers, start=1):
        c = ws.cell(row=13, column=col_idx, value=text)
        c.fill = HEADER_FILL
        c.font = HEADER_FONT
        c.alignment = Alignment(horizontal="center", vertical="center")
        c.border = THIN_BORDER

    for idx, (sheet_name, *_rest) in enumerate(SUITES, start=14):
        s_sev = f"'{sheet_name}'!M2:M301"
        ws.cell(row=idx, column=1, value=sheet_name)
        ws.cell(row=idx, column=2, value=f'=COUNTIF({s_sev},"Critical")')
        ws.cell(row=idx, column=3, value=f'=COUNTIF({s_sev},"High")')
        ws.cell(row=idx, column=4, value=f'=COUNTIF({s_sev},"Medium")')
        ws.cell(row=idx, column=5, value=f'=COUNTIF({s_sev},"Low")')
        ws.cell(row=idx, column=6, value=f"=SUM(B{idx}:E{idx})")
        for col_idx in range(1, 7):
            c = ws.cell(row=idx, column=col_idx)
            c.border = THIN_BORDER
            c.alignment = Alignment(horizontal="left" if col_idx == 1 else "center", vertical="center")

    ws.cell(row=18, column=1, value="TOTAL")
    for col_idx in range(2, 7):
        col_ltr = get_column_letter(col_idx)
        ws.cell(row=18, column=col_idx, value=f"=SUM({col_ltr}14:{col_ltr}17)")
    for col_idx in range(1, 7):
        c = ws.cell(row=18, column=col_idx)
        c.fill = SUB_FILL
        c.font = Font(bold=True, color="0B4F2F")
        c.border = THIN_BORDER
        c.alignment = Alignment(horizontal="left" if col_idx == 1 else "center", vertical="center")

    # Section 3: Metadata / Notes
    ws.cell(row=20, column=1, value="3. Notes & Environment Summary").font = SECTION_FONT
    notes = [
        ("Project", "AgriAura — Kotlin/Jetpack Compose Android App + React/Vite Website + PHP REST API + MySQL (agriaura_db)"),
        ("Unique ID Ranges", "MOB-001 to MOB-300 | WEB-001 to WEB-300 | SEC-001 to SEC-300 | PERF-001 to PERF-300 (1,200 Total)"),
        ("Automation Stack", "Python + Requests + Selenium (Headless Chrome) + OWASP/Static Security Checks + Concurrent VU Load Runner"),
        ("Safety Guarantee", "Non-destructive local staging execution; existing database records & OTP flows preserved untouched"),
        ("Physical Device Note", "Android device interactive checks require connected phone/emulator via ADB; see documentation/FINAL_TEST_RESULTS.md"),
    ]
    for off, (k, v) in enumerate(notes, start=21):
        ws.cell(row=off, column=1, value=k).font = Font(bold=True, color="0B4F2F")
        ws.cell(row=off, column=2, value=v)
        ws.merge_cells(start_row=off, start_column=2, end_row=off, end_column=9)
        for col_idx in range(1, 10):
            c = ws.cell(row=off, column=col_idx)
            c.border = THIN_BORDER
            c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)

    widths = [32, 13, 13, 11, 11, 11, 14, 11, 13]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w

    ws.freeze_panes = "A6"


def main():
    wb = Workbook()
    wb.remove(wb.active)

    counts = {}
    for sheet_name, json_path, platform, evidence_file, preconditions in SUITES:
        counts[sheet_name] = populate_suite_sheet(wb, sheet_name, json_path, platform, evidence_file, preconditions)
    build_summary_dashboard(wb)

    OUT_XLSX.parent.mkdir(parents=True, exist_ok=True)
    wb.save(OUT_XLSX)
    print(f"WORKBOOK SAVED: {OUT_XLSX} | Row counts: {counts}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
