# SEO change tracker (Google Sheets + Search Console)

Adds an **SEO tracking** menu to the title/meta tracking sheet. For every row
with a `URL` and an `Updated on` date, it pulls Google Search Console data and
compares **the same number of days before and after the change** (the change
day itself is skipped). The window grows each day until it reaches 28 days.

Columns it adds at the right of the sheet (only if they are missing):

| Column | Meaning |
|---|---|
| GSC status | `Waiting for data`, `Early read (5d of 28)`, `In progress`, `Complete`, or an error |
| Days compared | Length of each window (before = after) |
| Clicks before / after / Δ% | Total clicks in each window; Δ% shaded green or red |
| Impr. before / after / Δ% | Total impressions in each window |
| CTR before / after | Clicks ÷ impressions |
| Avg pos. before / after | Impression-weighted average position (lower is better) |
| Last checked | When the row was last refreshed |

## Setup (about 5 minutes, once)

1. In the Google Sheet: **Extensions → Apps Script**.
2. Replace the contents of `Code.gs` with [`Code.gs`](Code.gs) from this folder.
3. Turn on *Project Settings (⚙) → Show "appsscript.json" manifest file in editor*,
   then replace `appsscript.json` with [`appsscript.json`](appsscript.json) from this folder.
   It grants the Search Console read-only permission the script needs.
4. At the top of `Code.gs`, set `CONFIG.SITE_URL` to the Search Console property:
   `sc-domain:orbitalx.com` for a Domain property, or `https://orbitalx.com/` for a URL-prefix one.
5. Save, reload the sheet. An **SEO tracking** menu appears.
6. Click **SEO tracking → Test Search Console connection** and approve the permissions.
   The Google account you approve with must have access to the property in Search Console.
   The alert lists your properties, so you can copy the exact `SITE_URL`.

## Use

- **Check all rows**: refreshes every row with a URL.
- **Check selected rows**: refreshes only the rows you've highlighted.
- **Turn on daily auto-check**: refreshes the current tab every morning, so the
  numbers keep filling in as the after-window grows. **Turn off** removes it.

## Notes

- **Every changed row needs an `Updated on` date.** Rows where only the meta
  description changed need one too; rows without a date show `No "Updated on" date`.
- By default the script includes Google's newest (not yet final) data and
  stops 1 day back, matching Search Console's "Last 28 days" view. The newest
  days can still shift a little. For finalized data only, set
  `INCLUDE_FRESH_DATA: false` and `DATA_LAG_DAYS: 3`.
- Right after a change, a row shows a 28-day baseline in the "before" columns
  until the first day after the change is in Search Console. Treat anything under 14 days as an
  early read; 28 days is the reliable comparison.
- A URL is matched with or without a trailing slash. Query strings are ignored.
- Before/after compares calendar windows, so seasonality, algorithm updates and
  other site changes also show up in the numbers. CTR and position tell you
  more about a title/meta change than raw clicks do.
- If a row shows an error like *"Google Search Console API has not been used in
  project …"*, open the link in that message and click **Enable**, then run again.
- If your column headers differ, change `URL_HEADER` / `CHANGE_DATE_HEADER` in `CONFIG`.
