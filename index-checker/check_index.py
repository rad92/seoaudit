#!/usr/bin/env python3
"""
GSC Index Checker
=================

Checks whether the URLs in your clients' sitemaps are indexed by Google,
using the official Google Search Console URL Inspection API.

How the Excel workbook is laid out
----------------------------------
One tab per client. At the top of each tab:

    A1: Sitemap URL        B1: https://www.client.com/sitemap.xml
    A2: GSC Property       B2: sc-domain:client.com   (or https://www.client.com/)
    A3: Re-check after     B3: 7   (days; a URL is not re-inspected until it is this old)

Row 5 holds the column headers and the URLs start on row 6. The script
fills in the URLs from the sitemap and adds the index status for each one.
A "Summary" tab with totals for every client is rebuilt on each run.

Tabs named "Summary", or whose names start with "_" or "#", are skipped.

Usage
-----
    python check_index.py --init                 # create a template workbook
    python check_index.py                        # check every client tab
    python check_index.py --sheet "Acme"         # check just one tab
    python check_index.py --sitemaps-only        # only refresh URL lists, no API calls
    python check_index.py --force                # re-inspect everything, ignore B3

See README.md for the full setup tutorial.
"""

from __future__ import annotations

import argparse
import datetime as dt
import gzip
import sys
import time
from pathlib import Path

import requests
from defusedxml import ElementTree as ET
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

HERE = Path(__file__).resolve().parent

DEFAULT_WORKBOOK = HERE / "clients.xlsx"
DEFAULT_SERVICE_ACCOUNT = HERE / "service-account.json"
DEFAULT_OAUTH_CLIENT = HERE / "client_secret.json"
DEFAULT_OAUTH_TOKEN = HERE / "token.json"

SCOPES = ["https://www.googleapis.com/auth/webmasters.readonly"]
DAILY_QUOTA = 2000          # Google's limit: 2,000 inspections per property per day
SAVE_EVERY = 25             # save the workbook every N inspections
DEFAULT_RECHECK_DAYS = 7

SUMMARY_SHEET = "Summary"
HEADER_ROW = 5
FIRST_DATA_ROW = HEADER_ROW + 1

HEADERS = [
    "URL",
    "In Sitemap",
    "Indexed?",
    "Verdict",
    "Coverage State",
    "Indexing State",
    "Last Crawl",
    "Crawled As",
    "Page Fetch",
    "Robots.txt",
    "Google Canonical",
    "User Canonical",
    "Canonical Match",
    "Last Checked",
    "GSC Link",
    "Error",
]
COL = {name: i + 1 for i, name in enumerate(HEADERS)}  # header name -> column number
WIDTHS = {
    "URL": 60, "In Sitemap": 11, "Indexed?": 10, "Verdict": 10, "Coverage State": 34,
    "Indexing State": 18, "Last Crawl": 17, "Crawled As": 12, "Page Fetch": 18,
    "Robots.txt": 12, "Google Canonical": 45, "User Canonical": 45,
    "Canonical Match": 15, "Last Checked": 17, "GSC Link": 12, "Error": 50,
}

FILL = {
    "green": PatternFill("solid", fgColor="C6EFCE"),
    "yellow": PatternFill("solid", fgColor="FFEB9C"),
    "red": PatternFill("solid", fgColor="FFC7CE"),
    "grey": PatternFill("solid", fgColor="EDEDED"),
    "header": PatternFill("solid", fgColor="1F4E78"),
    "config": PatternFill("solid", fgColor="DDEBF7"),
}
VERDICT_FILL = {"PASS": "green", "PARTIAL": "yellow", "NEUTRAL": "red", "FAIL": "red"}

USER_AGENT = "Mozilla/5.0 (compatible; GSC-Index-Checker/1.0)"
DATE_FMT = "yyyy-mm-dd hh:mm"


# --------------------------------------------------------------------------- #
# Google API authentication
# --------------------------------------------------------------------------- #
def build_service(service_account_file: Path, oauth_client_file: Path, token_file: Path):
    """Return a Search Console API client.

    Uses a service account if its JSON key exists, otherwise falls back to
    OAuth (sign in with your own Google account in the browser).
    """
    from googleapiclient.discovery import build

    if service_account_file.exists():
        from google.oauth2 import service_account

        creds = service_account.Credentials.from_service_account_file(
            str(service_account_file), scopes=SCOPES
        )
        print(f"Auth: service account {creds.service_account_email}")
    elif oauth_client_file.exists():
        from google.auth.transport.requests import Request
        from google.oauth2.credentials import Credentials
        from google_auth_oauthlib.flow import InstalledAppFlow

        creds = None
        if token_file.exists():
            creds = Credentials.from_authorized_user_file(str(token_file), SCOPES)
        if not creds or not creds.valid:
            if creds and creds.expired and creds.refresh_token:
                try:
                    creds.refresh(Request())
                except Exception:
                    creds = None
            if not creds or not creds.valid:
                flow = InstalledAppFlow.from_client_secrets_file(str(oauth_client_file), SCOPES)
                creds = flow.run_local_server(port=0)
            token_file.write_text(creds.to_json())
        print("Auth: your Google account (OAuth)")
    else:
        sys.exit(
            "No Google credentials found.\n"
            f"Put your service account key at: {service_account_file}\n"
            f"(or an OAuth client file at: {oauth_client_file}).\n"
            "See README.md, steps 2-4."
        )
    return build("searchconsole", "v1", credentials=creds, cache_discovery=False)


# --------------------------------------------------------------------------- #
# Sitemaps
# --------------------------------------------------------------------------- #
def _local(tag: str) -> str:
    return tag.rsplit("}", 1)[-1]


def fetch_sitemap_urls(url: str, session: requests.Session, seen: set | None = None,
                       depth: int = 0) -> list[str]:
    """Return every page URL in a sitemap, following sitemap indexes."""
    seen = set() if seen is None else seen
    if url in seen or depth > 5:
        return []
    seen.add(url)

    resp = session.get(url, timeout=60)
    resp.raise_for_status()
    content = resp.content
    if content[:2] == b"\x1f\x8b":  # gzipped sitemap
        content = gzip.decompress(content)

    root = ET.fromstring(content)
    locs = []
    for entry in root:
        if _local(entry.tag) not in ("url", "sitemap"):
            continue
        for child in entry:
            if _local(child.tag) == "loc" and child.text and child.text.strip():
                locs.append(child.text.strip())
                break

    if _local(root.tag) == "sitemapindex":
        urls = []
        for loc in locs:
            try:
                urls += fetch_sitemap_urls(loc, session, seen, depth + 1)
            except Exception as e:  # one broken child sitemap shouldn't stop the rest
                print(f"    ! could not read child sitemap {loc}: {e}")
        return urls
    return locs


def collect_urls(sitemap_cell: str, session: requests.Session) -> list[str]:
    """B1 may hold one sitemap URL or several (separated by commas, spaces or new lines)."""
    sitemaps = [s for s in sitemap_cell.replace(",", " ").split() if s.startswith("http")]
    urls = []
    for sm in sitemaps:
        print(f"  Reading sitemap {sm}")
        found = fetch_sitemap_urls(sm, session)
        print(f"    {len(found)} URLs")
        urls += found
    return list(dict.fromkeys(urls))  # de-duplicate, keep order


# --------------------------------------------------------------------------- #
# Workbook helpers
# --------------------------------------------------------------------------- #
def style_header(ws):
    for name, col in COL.items():
        c = ws.cell(row=HEADER_ROW, column=col, value=name)
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = FILL["header"]
        c.alignment = Alignment(vertical="center", wrap_text=True)
        ws.column_dimensions[get_column_letter(col)].width = WIDTHS.get(name, 15)
    ws.freeze_panes = ws.cell(row=FIRST_DATA_ROW, column=2)


def write_config_block(ws, sitemap="", prop="", recheck=DEFAULT_RECHECK_DAYS):
    rows = [
        ("Sitemap URL", sitemap, "One or more sitemap URLs (sitemap index files are OK)"),
        ("GSC Property", prop, "Exactly as in Search Console: sc-domain:example.com  or  https://www.example.com/"),
        ("Re-check after (days)", recheck, "URLs checked more recently than this are skipped"),
    ]
    for r, (label, value, note) in enumerate(rows, start=1):
        ws.cell(row=r, column=1, value=label).font = Font(bold=True)
        ws.cell(row=r, column=1).fill = FILL["config"]
        ws.cell(row=r, column=2, value=value).fill = FILL["config"]
        ws.cell(row=r, column=3, value=note).font = Font(italic=True, color="808080")


def to_datetime(value):
    if isinstance(value, dt.datetime):
        return value
    if isinstance(value, str) and value.strip():
        for fmt in ("%Y-%m-%d %H:%M", "%Y-%m-%d %H:%M:%S", "%Y-%m-%d"):
            try:
                return dt.datetime.strptime(value.strip(), fmt)
            except ValueError:
                pass
    return None


def parse_gsc_time(value: str | None):
    if not value:
        return None
    try:
        t = dt.datetime.fromisoformat(value.replace("Z", "+00:00"))
        return t.replace(tzinfo=None, microsecond=0)
    except ValueError:
        return value


def read_rows(ws) -> dict[str, dict]:
    """Read existing data rows, keyed by URL, using the header row to find columns."""
    header = {}
    for col in range(1, ws.max_column + 1):
        v = ws.cell(row=HEADER_ROW, column=col).value
        if v:
            header[str(v).strip()] = col
    if "URL" not in header:
        return {}
    rows = {}
    for r in range(FIRST_DATA_ROW, ws.max_row + 1):
        url = ws.cell(row=r, column=header["URL"]).value
        if not url:
            continue
        row = {}
        for name, col in header.items():
            if name not in COL:
                continue
            cell = ws.cell(row=r, column=col)
            if name == "GSC Link":
                row[name] = cell.hyperlink.target if cell.hyperlink else None
            else:
                row[name] = cell.value
        rows[str(url).strip()] = row
    return rows


def write_row(ws, r: int, data: dict):
    for name, col in COL.items():
        value = data.get(name)
        if name == "GSC Link":
            c = ws.cell(row=r, column=col, value="Open" if value else None)
            c.hyperlink = value or None
            if value:
                c.font = Font(color="0563C1", underline="single")
            continue
        c = ws.cell(row=r, column=col, value=value)
        if isinstance(value, dt.datetime):
            c.number_format = DATE_FMT

    verdict = data.get("Verdict")
    fill = FILL.get(VERDICT_FILL.get(verdict, ""), PatternFill(fill_type=None))
    for name in ("Indexed?", "Verdict"):
        ws.cell(row=r, column=COL[name]).fill = fill
    ws.cell(row=r, column=COL["In Sitemap"]).fill = (
        FILL["grey"] if data.get("In Sitemap") == "No" else PatternFill(fill_type=None)
    )
    match = data.get("Canonical Match")
    ws.cell(row=r, column=COL["Canonical Match"]).fill = (
        FILL["yellow"] if match == "No" else PatternFill(fill_type=None)
    )


def rewrite_sheet(ws, ordered: list[dict]):
    """Write all rows from FIRST_DATA_ROW down and clear any leftover rows."""
    old_max = ws.max_row
    style_header(ws)
    for i, data in enumerate(ordered):
        write_row(ws, FIRST_DATA_ROW + i, data)
    for r in range(FIRST_DATA_ROW + len(ordered), old_max + 1):
        for col in range(1, max(ws.max_column, len(HEADERS)) + 1):
            c = ws.cell(row=r, column=col)
            c.value = None
            c.hyperlink = None
            c.fill = PatternFill(fill_type=None)
    last = FIRST_DATA_ROW + max(len(ordered), 1) - 1
    ws.auto_filter.ref = f"A{HEADER_ROW}:{get_column_letter(len(HEADERS))}{last}"


def save(wb, path: Path):
    while True:
        try:
            wb.save(path)
            return
        except PermissionError:
            input(f"\nCan't save {path.name}: it is probably open in Excel. "
                  "Close it, then press Enter to retry...")


# --------------------------------------------------------------------------- #
# URL Inspection
# --------------------------------------------------------------------------- #
class StopSite(Exception):
    """Stop inspecting the current client (quota used up or no access)."""


def inspect(service, url: str, prop: str) -> dict:
    from googleapiclient.errors import HttpError

    body = {"inspectionUrl": url, "siteUrl": prop, "languageCode": "en-US"}
    for attempt in range(5):
        try:
            res = service.urlInspection().index().inspect(body=body).execute()
            break
        except HttpError as e:
            status = e.resp.status
            msg = e.reason or str(e)
            if status == 429 or "quota" in msg.lower():
                raise StopSite(f"Daily quota reached for {prop} ({msg}). Run again tomorrow.")
            if status == 403:
                raise StopSite(
                    f"No access to property '{prop}'. Check B2 matches Search Console exactly "
                    "and that your service account / Google account is a user on it. "
                    f"({msg})"
                )
            if status >= 500 and attempt < 4:
                time.sleep(2 ** attempt)
                continue
            return {"Error": f"HTTP {status}: {msg}"}
        except Exception as e:  # network hiccups
            if attempt < 4:
                time.sleep(2 ** attempt)
                continue
            return {"Error": str(e)}

    ir = res.get("inspectionResult", {})
    s = ir.get("indexStatusResult", {})
    verdict = s.get("verdict")
    google_c, user_c = s.get("googleCanonical"), s.get("userCanonical")
    return {
        "Indexed?": "Yes" if verdict == "PASS" else "No",
        "Verdict": verdict,
        "Coverage State": s.get("coverageState"),
        "Indexing State": s.get("indexingState"),
        "Last Crawl": parse_gsc_time(s.get("lastCrawlTime")),
        "Crawled As": s.get("crawledAs"),
        "Page Fetch": s.get("pageFetchState"),
        "Robots.txt": s.get("robotsTxtState"),
        "Google Canonical": google_c,
        "User Canonical": user_c,
        "Canonical Match": ("Yes" if google_c == user_c else "No") if google_c and user_c else None,
        "GSC Link": ir.get("inspectionResultLink"),
        "Error": None,
    }


# --------------------------------------------------------------------------- #
# Per-client processing
# --------------------------------------------------------------------------- #
def is_client_sheet(name: str) -> bool:
    return name != SUMMARY_SHEET and not name.startswith(("_", "#"))


def process_sheet(ws, wb, args, service, session) -> dict:
    name = ws.title
    sitemap_cell = str(ws["B1"].value or "").strip()
    prop = str(ws["B2"].value or "").strip()
    try:
        recheck_days = float(ws["B3"].value)
    except (TypeError, ValueError):
        recheck_days = DEFAULT_RECHECK_DAYS

    print(f"\n=== {name} ===")
    stats = {"Client": name, "Property": prop, "Note": ""}

    if not sitemap_cell.startswith("http") or "example.com" in sitemap_cell:
        print("  Skipped: no sitemap URL in B1")
        stats["Note"] = "No sitemap in B1"
        return stats

    existing = read_rows(ws)

    # 1. Refresh the URL list from the sitemap
    try:
        sitemap_urls = collect_urls(sitemap_cell, session)
    except Exception as e:
        print(f"  ! Could not read sitemap: {e}")
        stats["Note"] = f"Sitemap error: {e}"
        sitemap_urls = None

    if sitemap_urls is None:  # keep whatever was there
        ordered = list(existing.values())
    else:
        ordered = []
        for url in sitemap_urls:
            row = dict(existing.get(url, {}))
            row["URL"] = url
            row["In Sitemap"] = "Yes"
            ordered.append(row)
        in_sitemap = set(sitemap_urls)
        for url, row in existing.items():
            if url not in in_sitemap:
                row = dict(row)
                row["In Sitemap"] = "No"
                ordered.append(row)

    # 2. Pick which URLs to inspect: never checked first, then the oldest checks
    if not args.sitemaps_only:
        if not prop or prop.startswith("sc-domain:example") or "example.com" in prop:
            print("  ! No GSC property in B2: only the URL list was updated")
            stats["Note"] = "No GSC property in B2"
        else:
            now = dt.datetime.now().replace(microsecond=0)
            cutoff = now - dt.timedelta(days=recheck_days)

            def due(row):
                if row.get("In Sitemap") == "No" and not args.include_removed:
                    return False
                if args.force or row.get("Error"):
                    return True
                last = to_datetime(row.get("Last Checked"))
                return last is None or last < cutoff

            todo = [r for r in ordered if due(r)]
            todo.sort(key=lambda r: to_datetime(r.get("Last Checked")) or dt.datetime.min)
            todo = todo[: min(args.limit, DAILY_QUOTA)]
            print(f"  {len(todo)} URLs to inspect (property {prop})")

            done = 0
            try:
                for row in todo:
                    result = inspect(service, row["URL"], prop)
                    row.update(result)
                    row["Last Checked"] = dt.datetime.now().replace(microsecond=0)
                    done += 1
                    flag = row.get("Error") or row.get("Coverage State") or ""
                    print(f"  [{done}/{len(todo)}] {row.get('Indexed?') or '-':3} {row['URL']}  {flag}")
                    if done % SAVE_EVERY == 0:
                        rewrite_sheet(ws, ordered)
                        save(wb, args.workbook)
                    time.sleep(args.delay)
            except StopSite as e:
                print(f"  ! {e}")
                stats["Note"] = str(e)
            except KeyboardInterrupt:
                print("\nInterrupted: saving progress...")
                rewrite_sheet(ws, ordered)
                save(wb, args.workbook)
                raise

    rewrite_sheet(ws, ordered)

    live = [r for r in ordered if r.get("In Sitemap") == "Yes"]
    stats.update({
        "URLs in sitemap": len(live),
        "Checked": sum(1 for r in live if r.get("Verdict")),
        "Indexed": sum(1 for r in live if r.get("Indexed?") == "Yes"),
        "Not indexed": sum(1 for r in live if r.get("Indexed?") == "No"),
        "Errors": sum(1 for r in live if r.get("Error")),
        "Removed from sitemap": len(ordered) - len(live),
    })
    return stats


def write_summary(wb, all_stats: list[dict]):
    if SUMMARY_SHEET in wb.sheetnames:
        ws = wb[SUMMARY_SHEET]
        ws.delete_rows(1, ws.max_row)
    else:
        ws = wb.create_sheet(SUMMARY_SHEET, 0)

    cols = ["Client", "Property", "URLs in sitemap", "Checked", "Indexed", "Not indexed",
            "% Indexed", "Errors", "Removed from sitemap", "Note"]
    widths = [22, 34, 15, 10, 10, 12, 11, 9, 20, 70]
    ws["A1"] = "Index status summary"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = f"Last run: {dt.datetime.now():%Y-%m-%d %H:%M}"
    ws["A2"].font = Font(italic=True, color="808080")
    for i, (name, w) in enumerate(zip(cols, widths), start=1):
        c = ws.cell(row=4, column=i, value=name)
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = FILL["header"]
        ws.column_dimensions[get_column_letter(i)].width = w

    for r, s in enumerate(all_stats, start=5):
        checked = s.get("Checked") or 0
        s = dict(s)
        s["% Indexed"] = (s.get("Indexed", 0) / checked) if checked else None
        for i, name in enumerate(cols, start=1):
            c = ws.cell(row=r, column=i, value=s.get(name))
            if name == "% Indexed" and c.value is not None:
                c.number_format = "0%"
                c.fill = FILL["green" if c.value >= 0.9 else "yellow" if c.value >= 0.6 else "red"]
            elif name == "Client":
                c.hyperlink = f"#'{s['Client']}'!A1"
                c.font = Font(color="0563C1", underline="single")
    ws.freeze_panes = "A5"


# --------------------------------------------------------------------------- #
# Template
# --------------------------------------------------------------------------- #
def create_template(path: Path):
    if path.exists():
        sys.exit(f"{path} already exists. Delete it or use --workbook to pick another name.")
    wb = Workbook()
    ws = wb.active
    ws.title = SUMMARY_SHEET
    ws["A1"] = "Index status summary"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A3"] = "Run the script to fill this tab in."

    for name in ("Client 1", "Client 2"):
        cs = wb.create_sheet(name)
        write_config_block(cs, "https://www.example.com/sitemap.xml", "sc-domain:example.com")
        style_header(cs)
        cs.column_dimensions["A"].width = 60
        cs.column_dimensions["C"].width = 34

    wb.save(path)
    print(f"Created {path}\n"
          "Rename the 'Client' tabs, fill in B1 (sitemap) and B2 (GSC property) on each, "
          "then run:  python check_index.py")


# --------------------------------------------------------------------------- #
def main():
    p = argparse.ArgumentParser(description="Check Google index status of sitemap URLs via Search Console.")
    p.add_argument("--workbook", type=Path, default=DEFAULT_WORKBOOK, help="Excel file (default: clients.xlsx next to this script)")
    p.add_argument("--init", action="store_true", help="create a template workbook and exit")
    p.add_argument("--sheet", action="append", help="only process this tab (can be repeated)")
    p.add_argument("--sitemaps-only", action="store_true", help="only refresh URL lists, don't call the API")
    p.add_argument("--force", action="store_true", help="re-inspect every URL, ignoring the re-check interval")
    p.add_argument("--include-removed", action="store_true", help="also inspect URLs that dropped out of the sitemap")
    p.add_argument("--limit", type=int, default=DAILY_QUOTA, help=f"max inspections per client per run (default {DAILY_QUOTA})")
    p.add_argument("--delay", type=float, default=0.15, help="seconds to wait between API calls (default 0.15)")
    p.add_argument("--credentials", type=Path, default=DEFAULT_SERVICE_ACCOUNT, help="service account JSON key")
    p.add_argument("--oauth-client", type=Path, default=DEFAULT_OAUTH_CLIENT, help="OAuth client JSON (used if no service account key)")
    args = p.parse_args()

    if args.init:
        create_template(args.workbook)
        return

    if not args.workbook.exists():
        sys.exit(f"Workbook not found: {args.workbook}\nCreate one with:  python check_index.py --init")

    wb = load_workbook(args.workbook)
    sheets = [n for n in wb.sheetnames if is_client_sheet(n)]
    if args.sheet:
        missing = [s for s in args.sheet if s not in wb.sheetnames]
        if missing:
            sys.exit(f"Tab(s) not found: {', '.join(missing)}. Tabs: {', '.join(wb.sheetnames)}")
        sheets = [n for n in sheets if n in args.sheet]

    service = None
    if not args.sitemaps_only:
        service = build_service(args.credentials, args.oauth_client, DEFAULT_OAUTH_TOKEN)

    session = requests.Session()
    session.headers["User-Agent"] = USER_AGENT

    all_stats = []
    try:
        for name in sheets:
            all_stats.append(process_sheet(wb[name], wb, args, service, session))
            save(wb, args.workbook)
    except KeyboardInterrupt:
        sys.exit("Stopped. Progress so far has been saved.")

    # Keep totals for tabs not processed this run
    if args.sheet:
        for name in wb.sheetnames:
            if is_client_sheet(name) and name not in args.sheet:
                ws = wb[name]
                rows = [r for r in read_rows(ws).values() if r.get("In Sitemap") == "Yes"]
                all_stats.append({
                    "Client": name, "Property": ws["B2"].value, "URLs in sitemap": len(rows),
                    "Checked": sum(1 for r in rows if r.get("Verdict")),
                    "Indexed": sum(1 for r in rows if r.get("Indexed?") == "Yes"),
                    "Not indexed": sum(1 for r in rows if r.get("Indexed?") == "No"),
                    "Errors": sum(1 for r in rows if r.get("Error")),
                    "Note": "Not processed this run",
                })
        order = {n: i for i, n in enumerate(wb.sheetnames)}
        all_stats.sort(key=lambda s: order.get(s["Client"], 0))

    write_summary(wb, all_stats)
    save(wb, args.workbook)
    print(f"\nDone. Results saved to {args.workbook}")


if __name__ == "__main__":
    main()
