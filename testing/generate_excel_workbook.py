"""
Builds testing/test-cases/Complete_Software_Testing_Suite.xlsx
5 worksheets:
  1. Mobile Application Testing (300 rows)
  2. Website Testing (300 rows)
  3. Security Testing (300 rows)
  4. Load and Performance Testing (300 rows)
  5. Summary Dashboard (formula-driven totals, Pass %, Execution Progress %)
"""

import json
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).parent
OUT_XLSX = ROOT / "test-cases" / "Complete_Software_Testing_Suite.xlsx"

SUITES = [
    ("Mobile Application Testing", ROOT / "mobile" / "mobile_test_results.json"),
    ("Website Testing", ROOT / "website" / "website_test_results.json"),
    ("Security Testing", ROOT / "security" / "security_test_results.json"),
    ("Load and Performance Testing", ROOT / "performance" / "performance_test_results.json"),
]

HEADERS = [
    "Test Case ID",
    "Module",
    "Category",
    "Test Case Title",
    "Expected Result",
    "Actual Result",
    "Severity",
    "Time (ms)",
    "Status",
]

HEADER_FILL = PatternFill(start_color="0B6A33", end_color="0B6A33", fill_type="solid")
HEADER_FONT = Font(color="FFFFFF", bold=True, size=11)
TITLE_FONT = Font(color="0B4F2F", bold=True, size=15)
SUB_FILL = PatternFill(start_color="E9FBEA", end_color="E9FBEA", fill_type="solid")

PASS_FILL = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
FAIL_FILL = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")
BLOCK_FILL = PatternFill(start_color="FEF3C7", end_color="FEF3C7", fill_type="solid")
NE_FILL = PatternFill(start_color="F3F4F6", end_color="F3F4F6", fill_type="solid")

THIN_BORDER = Border(
    left=Side(style="thin", color="D4E6D7"),
    right=Side(style="thin", color="D4E6D7"),
    top=Side(style="thin", color="D4E6D7"),
    bottom=Side(style="thin", color="D4E6D7"),
)


def populate_suite_sheet(wb: Workbook, sheet_name: str, json_path: Path) -> int:
    ws = wb.create_sheet(title=sheet_name)
    ws.append(HEADERS)
    for col_idx in range(1, len(HEADERS) + 1):
        c = ws.cell(row=1, column=col_idx)
        c.fill = HEADER_FILL
        c.font = HEADER_FONT
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = THIN_BORDER
    ws.row_dimensions[1].height = 24

    rows = []
    if json_path.exists():
        data = json.loads(json_path.read_text(encoding="utf-8"))
        rows = data.get("results", [])

    for r in rows:
        ws.append([
            r.get("id", ""),
            r.get("module", ""),
            r.get("category", ""),
            r.get("title", ""),
            r.get("expected", ""),
            r.get("actual", ""),
            r.get("severity", "Medium"),
            r.get("duration_ms", 0),
            r.get("status", "Not Executed"),
        ])

    last_row = max(2, len(rows) + 1)
    for row_idx in range(2, last_row + 1):
        for col_idx in range(1, len(HEADERS) + 1):
            cell = ws.cell(row=row_idx, column=col_idx)
            cell.border = THIN_BORDER
            cell.alignment = Alignment(vertical="center", wrap_text=(col_idx in (4, 5, 6)))

    widths = [14, 16, 20, 44, 30, 44, 12, 11, 15]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[chr(64 + i)].width = w

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:I{last_row}"

    # Status dropdown validation
    dv = DataValidation(type="list", formula1='"Passed,Failed,Blocked,Not Executed"', allow_blank=False)
    ws.add_data_validation(dv)
    dv.add(f"I2:I{last_row}")

    # Conditional formatting on Status column
    status_range = f"I2:I{last_row}"
    ws.conditional_formatting.add(status_range, CellIsRule(operator="equal", formula=['"Passed"'], fill=PASS_FILL, font=Font(color="166534", bold=True)))
    ws.conditional_formatting.add(status_range, CellIsRule(operator="equal", formula=['"Failed"'], fill=FAIL_FILL, font=Font(color="991B1B", bold=True)))
    ws.conditional_formatting.add(status_range, CellIsRule(operator="equal", formula=['"Blocked"'], fill=BLOCK_FILL, font=Font(color="92400E", bold=True)))
    ws.conditional_formatting.add(status_range, CellIsRule(operator="equal", formula=['"Not Executed"'], fill=NE_FILL, font=Font(color="374151")))

    return len(rows)


def build_summary_dashboard(wb: Workbook):
    ws = wb.create_sheet(title="Summary Dashboard", index=0)
    ws["A1"] = "AgriAura — Complete Software Testing Suite Dashboard"
    ws["A1"].font = TITLE_FONT
    ws.merge_cells("A1:H1")
    ws.row_dimensions[1].height = 30

    ws["A2"] = "Formula-driven summary merged from real automated JSON test execution outputs"
    ws["A2"].font = Font(italic=True, color="4E5D52", size=10)
    ws.merge_cells("A2:H2")

    dash_headers = [
        "Test Suite",
        "Total Cases",
        "Executed",
        "Passed",
        "Failed",
        "Blocked",
        "Not Executed",
        "Pass %",
    ]
    ws.append([])
    ws.append(dash_headers)
    for col_idx in range(1, len(dash_headers) + 1):
        c = ws.cell(row=4, column=col_idx)
        c.fill = HEADER_FILL
        c.font = HEADER_FONT
        c.alignment = Alignment(horizontal="center", vertical="center")
        c.border = THIN_BORDER

    for idx, (sheet_name, _) in enumerate(SUITES, start=5):
        s_ref = f"'{sheet_name}'!I2:I301"
        ws.cell(row=idx, column=1, value=sheet_name)
        ws.cell(row=idx, column=2, value=f"=COUNTA('{sheet_name}'!A2:A301)")
        ws.cell(row=idx, column=3, value=f'=COUNTIF({s_ref},"Passed")+COUNTIF({s_ref},"Failed")+COUNTIF({s_ref},"Blocked")')
        ws.cell(row=idx, column=4, value=f'=COUNTIF({s_ref},"Passed")')
        ws.cell(row=idx, column=5, value=f'=COUNTIF({s_ref},"Failed")')
        ws.cell(row=idx, column=6, value=f'=COUNTIF({s_ref},"Blocked")')
        ws.cell(row=idx, column=7, value=f'=COUNTIF({s_ref},"Not Executed")')
        ws.cell(row=idx, column=8, value=f"=IF(C{idx}>0,D{idx}/C{idx},0)")
        ws.cell(row=idx, column=8).number_format = "0.0%"
        for col_idx in range(1, 9):
            c = ws.cell(row=idx, column=col_idx)
            c.border = THIN_BORDER
            c.alignment = Alignment(horizontal="left" if col_idx == 1 else "center", vertical="center")

    # Totals row
    tot_row = 9
    ws.cell(row=tot_row, column=1, value="TOTAL")
    for col_idx in range(2, 8):
        col_ltr = chr(64 + col_idx)
        ws.cell(row=tot_row, column=col_idx, value=f"=SUM({col_ltr}5:{col_ltr}8)")
    ws.cell(row=tot_row, column=8, value="=IF(C9>0,D9/C9,0)")
    ws.cell(row=tot_row, column=8).number_format = "0.0%"
    for col_idx in range(1, 9):
        c = ws.cell(row=tot_row, column=col_idx)
        c.fill = SUB_FILL
        c.font = Font(bold=True, color="0B4F2F")
        c.border = THIN_BORDER
        c.alignment = Alignment(horizontal="left" if col_idx == 1 else "center", vertical="center")

    # Execution Progress row
    ws.cell(row=11, column=1, value="Overall Execution Progress %").font = Font(bold=True)
    ws.cell(row=11, column=2, value="=IF(B9>0,C9/B9,0)").number_format = "0.0%"
    ws.cell(row=11, column=2).font = Font(bold=True, color="0B6A33")

    widths = [32, 14, 14, 12, 12, 12, 14, 12]
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[chr(64 + i)].width = w

    ws.freeze_panes = "A5"


def main():
    wb = Workbook()
    # Remove default blank sheet
    wb.remove(wb.active)

    counts = {}
    for sheet_name, json_path in SUITES:
        counts[sheet_name] = populate_suite_sheet(wb, sheet_name, json_path)
    build_summary_dashboard(wb)

    OUT_XLSX.parent.mkdir(parents=True, exist_ok=True)
    wb.save(OUT_XLSX)
    print(f"WORKBOOK SAVED: {OUT_XLSX} | Row counts: {counts}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
