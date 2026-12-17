/**
 * SEO change tracker: Search Console clicks & impressions before vs. after
 * a title / meta description change.
 *
 * For every row that has a URL and an "Updated on" date, it pulls Google
 * Search Console data for two equal-length windows:
 *   BEFORE = the N days before the change date
 *   AFTER  = the N days after the change date (the change day is skipped)
 * N grows each day up to WINDOW_DAYS (28 by default) as new data arrives,
 * so the two windows are always the same length and directly comparable.
 * Until the first "after" day is in Search Console, the "before" columns show
 * a WINDOW_DAYS baseline instead; they switch to the matching window after that.
 *
 * Setup: see README.md in this folder.
 */

// ---------------------------------------------------------------- settings
const CONFIG = {
  // Exactly as Search Console lists the property. Use the menu item
  // "Test Search Console connection" to see the right value.
  // Domain property: 'sc-domain:orbitalx.com'
  // URL-prefix property: 'https://orbitalx.com/'
  SITE_URL: 'sc-domain:orbitalx.com',

  SHEET_NAME: '',                // blank = the sheet you run it from
  HEADER_ROW: 1,
  URL_HEADER: 'URL',
  CHANGE_DATE_HEADER: 'Updated on',

  WINDOW_DAYS: 28,               // max days compared on each side
  // true  = include Google's newest, not-yet-final data, like the "Last 28 days"
  //         view in Search Console (recent days may still be revised by a little).
  // false = finalized data only (set DATA_LAG_DAYS to 3 then).
  INCLUDE_FRESH_DATA: true,
  DATA_LAG_DAYS: 1,              // newest day used = today minus this
  MIN_DAYS_FOR_VERDICT: 14,      // below this the status says "early read"
  SEARCH_TYPE: 'web',
};

// Columns the script writes. Missing ones are added at the right of the sheet.
const OUT = {
  STATUS: 'GSC status',
  DAYS: 'Days compared',
  CLICKS_B: 'Clicks before',
  CLICKS_A: 'Clicks after',
  CLICKS_D: 'Clicks Δ%',
  IMPR_B: 'Impr. before',
  IMPR_A: 'Impr. after',
  IMPR_D: 'Impr. Δ%',
  CTR_B: 'CTR before',
  CTR_A: 'CTR after',
  POS_B: 'Avg pos. before',
  POS_A: 'Avg pos. after',
  CHECKED: 'Last checked',
};
const FORMATS = {
  [OUT.CLICKS_D]: '+0%;-0%;0%', [OUT.IMPR_D]: '+0%;-0%;0%',
  [OUT.CTR_B]: '0.00%', [OUT.CTR_A]: '0.00%',
  [OUT.POS_B]: '0.0', [OUT.POS_A]: '0.0',
  [OUT.CLICKS_B]: '#,##0', [OUT.CLICKS_A]: '#,##0',
  [OUT.IMPR_B]: '#,##0', [OUT.IMPR_A]: '#,##0',
  [OUT.CHECKED]: 'yyyy-mm-dd hh:mm',
};
const MAX_RUNTIME_MS = 5 * 60 * 1000; // Apps Script stops at 6 min

// -------------------------------------------------------------------- menu
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('SEO tracking')
    .addItem('Check all rows', 'checkAllRows')
    .addItem('Check selected rows', 'checkSelectedRows')
    .addSeparator()
    .addItem('Turn on daily auto-check', 'installDailyTrigger')
    .addItem('Turn off daily auto-check', 'removeDailyTrigger')
    .addSeparator()
    .addItem('Test Search Console connection', 'testConnection')
    .addToUi();
}

function checkAllRows() {
  const sheet = getSheet_();
  const first = CONFIG.HEADER_ROW + 1;
  const last = sheet.getLastRow();
  if (last < first) return;
  run_(sheet, range_(first, last));
}

function checkSelectedRows() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const rows = new Set();
  const list = sheet.getActiveRangeList();
  if (list) {
    list.getRanges().forEach(r => {
      for (let i = r.getRow(); i <= r.getLastRow(); i++) {
        if (i > CONFIG.HEADER_ROW) rows.add(i);
      }
    });
  }
  if (!rows.size) {
    SpreadsheetApp.getUi().alert('Select one or more data rows first.');
    return;
  }
  run_(sheet, [...rows].sort((a, b) => a - b));
}

// -------------------------------------------------------------- main logic
function run_(sheet, rowNumbers) {
  const started = Date.now();
  const ss = sheet.getParent();
  const tz = ss.getSpreadsheetTimeZone();
  const cols = ensureOutputColumns_(sheet);
  const urlCol = cols[key_(CONFIG.URL_HEADER)];
  const dateCol = cols[key_(CONFIG.CHANGE_DATE_HEADER)];
  if (!urlCol || !dateCol) {
    throw new Error(`Row ${CONFIG.HEADER_ROW} needs "${CONFIG.URL_HEADER}" and "${CONFIG.CHANGE_DATE_HEADER}" columns ` +
      `(case doesn't matter). Rename them, or change URL_HEADER / CHANGE_DATE_HEADER in CONFIG.`);
  }

  const firstRow = rowNumbers[0];
  const lastRow = rowNumbers[rowNumbers.length - 1];
  const lastCol = sheet.getLastColumn();
  const block = sheet.getRange(firstRow, 1, lastRow - firstRow + 1, lastCol).getValues();

  // Last day with (near-)final data, in Search Console's own time zone.
  const today = toDays_(Utilities.formatDate(new Date(), 'America/Los_Angeles', 'yyyy-MM-dd'));
  const lastAvailable = today - CONFIG.DATA_LAG_DAYS;

  let done = 0, skipped = 0, stoppedAt = null;
  for (const rowNum of rowNumbers) {
    if (Date.now() - started > MAX_RUNTIME_MS) { stoppedAt = rowNum; break; }
    const row = block[rowNum - firstRow];
    const url = String(row[urlCol - 1] || '').trim();
    if (!/^https?:\/\//i.test(url)) continue; // blank / non-URL rows untouched

    const out = {};
    const change = parseDate_(row[dateCol - 1], tz);
    if (change === null) {
      out[OUT.STATUS] = `No "${CONFIG.CHANGE_DATE_HEADER}" date`;
      skipped++;
    } else {
      const afterStart = change + 1;
      const afterEnd = Math.min(change + CONFIG.WINDOW_DAYS, lastAvailable);
      const days = afterEnd - afterStart + 1;
      if (days < 1) {
        // No "after" data yet: show a baseline of the WINDOW_DAYS before the
        // change (ending at the last day Search Console has) so the row isn't empty.
        const firstData = fromDays_(afterStart + CONFIG.DATA_LAG_DAYS);
        const baseEnd = Math.min(change - 1, lastAvailable);
        try {
          const before = query_(url, fromDays_(baseEnd - CONFIG.WINDOW_DAYS + 1), fromDays_(baseEnd));
          Object.assign(out, {
            [OUT.CLICKS_B]: before.clicks, [OUT.IMPR_B]: before.impressions,
            [OUT.CTR_B]: before.ctr, [OUT.POS_B]: before.position,
          });
          out[OUT.STATUS] = `Baseline only (${CONFIG.WINDOW_DAYS}d before change); after-data from ~${firstData}`;
        } catch (e) {
          out[OUT.STATUS] = 'Error: ' + (e && e.message ? e.message : e);
        }
        out[OUT.DAYS] = 0;
        skipped++;
      } else {
        try {
          const before = query_(url, fromDays_(change - days), fromDays_(change - 1));
          const after = query_(url, fromDays_(afterStart), fromDays_(afterEnd));
          Object.assign(out, {
            [OUT.DAYS]: days,
            [OUT.CLICKS_B]: before.clicks, [OUT.CLICKS_A]: after.clicks,
            [OUT.CLICKS_D]: pctChange_(before.clicks, after.clicks),
            [OUT.IMPR_B]: before.impressions, [OUT.IMPR_A]: after.impressions,
            [OUT.IMPR_D]: pctChange_(before.impressions, after.impressions),
            [OUT.CTR_B]: before.ctr, [OUT.CTR_A]: after.ctr,
            [OUT.POS_B]: before.position, [OUT.POS_A]: after.position,
          });
          out[OUT.STATUS] = days < CONFIG.MIN_DAYS_FOR_VERDICT
            ? `Early read (${days}d of ${CONFIG.WINDOW_DAYS})`
            : days >= CONFIG.WINDOW_DAYS ? 'Complete' : `In progress (${days}d of ${CONFIG.WINDOW_DAYS})`;
          done++;
        } catch (e) {
          out[OUT.STATUS] = 'Error: ' + (e && e.message ? e.message : e);
          skipped++;
        }
      }
    }
    out[OUT.CHECKED] = new Date();
    // Clear stale numbers, then fill what we have.
    Object.values(OUT).forEach(h => { row[cols[key_(h)] - 1] = h in out ? out[h] : ''; });
  }

  // Write back only the output columns.
  Object.values(OUT).forEach(h => {
    const c = cols[key_(h)];
    sheet.getRange(firstRow, c, block.length, 1).setValues(block.map(r => [r[c - 1]]));
  });

  let msg = `Updated ${done} row(s), ${skipped} without data yet.`;
  if (stoppedAt) msg += ` Stopped at row ${stoppedAt} (time limit) — run again to finish.`;
  ss.toast(msg, 'SEO tracking', 8);
}

/** Totals for one page over a date range (inclusive, YYYY-MM-DD). */
function query_(url, startDate, endDate) {
  // Match the URL with or without a trailing slash.
  const base = url.replace(/[?#].*$/, '').replace(/\/+$/, '');
  const regex = '^' + base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/?$';
  const res = gsc_('sites/' + encodeURIComponent(CONFIG.SITE_URL) + '/searchAnalytics/query', {
    startDate, endDate,
    type: CONFIG.SEARCH_TYPE,
    dimensions: ['page'],
    dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'includingRegex', expression: regex }] }],
    rowLimit: 10,
    dataState: CONFIG.INCLUDE_FRESH_DATA ? 'all' : 'final',
  });

  let clicks = 0, impressions = 0, posWeighted = 0;
  (res.rows || []).forEach(r => {
    clicks += r.clicks;
    impressions += r.impressions;
    posWeighted += r.position * r.impressions;
  });
  return {
    clicks, impressions,
    ctr: impressions ? clicks / impressions : '',
    position: impressions ? posWeighted / impressions : '',
  };
}

/** Calls the Search Console API (GET without body, POST with body). */
function gsc_(path, body) {
  const opts = {
    method: body ? 'post' : 'get',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true,
  };
  if (body) { opts.contentType = 'application/json'; opts.payload = JSON.stringify(body); }
  const resp = UrlFetchApp.fetch('https://www.googleapis.com/webmasters/v3/' + path, opts);
  const json = JSON.parse(resp.getContentText() || '{}');
  if (resp.getResponseCode() >= 300) {
    throw new Error((json.error && json.error.message) || ('HTTP ' + resp.getResponseCode()));
  }
  return json;
}

// ---------------------------------------------------------------- triggers
function installDailyTrigger() {
  removeDailyTrigger(true);
  PropertiesService.getDocumentProperties()
    .setProperty('TRACK_SHEET', SpreadsheetApp.getActiveSheet().getName());
  ScriptApp.newTrigger('dailyCheck_').timeBased().everyDays(1).atHour(7).create();
  SpreadsheetApp.getActive().toast(
    `Daily check on for sheet "${SpreadsheetApp.getActiveSheet().getName()}" (runs ~7am).`, 'SEO tracking', 8);
}

function removeDailyTrigger(silent) {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'dailyCheck_')
    .forEach(t => ScriptApp.deleteTrigger(t));
  if (silent !== true) SpreadsheetApp.getActive().toast('Daily check off.', 'SEO tracking', 5);
}

function dailyCheck_() { checkAllRows(); }

function testConnection() {
  const sites = (gsc_('sites').siteEntry || []).map(s => `${s.siteUrl}  (${s.permissionLevel})`);
  const ok = sites.some(s => s.startsWith(CONFIG.SITE_URL + ' '));
  SpreadsheetApp.getUi().alert(
    (ok ? `✅ "${CONFIG.SITE_URL}" found.` : `⚠️ "${CONFIG.SITE_URL}" is not in your properties. Set CONFIG.SITE_URL to one of these:`) +
    '\n\n' + (sites.join('\n') || '(this Google account has no Search Console properties)'));
}

// ----------------------------------------------------------------- helpers
function getSheet_() {
  const ss = SpreadsheetApp.getActive();
  const name = CONFIG.SHEET_NAME || PropertiesService.getDocumentProperties().getProperty('TRACK_SHEET');
  const sheet = name ? ss.getSheetByName(name) : ss.getActiveSheet();
  if (!sheet) throw new Error(`Sheet "${name}" not found.`);
  return sheet;
}

/** Header text -> lookup key: case, extra spaces and line breaks don't matter. */
function key_(h) { return String(h).replace(/\s+/g, ' ').trim().toLowerCase(); }

/** Returns {key_(header): columnNumber}; adds any missing output columns. */
function ensureOutputColumns_(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const headers = sheet.getRange(CONFIG.HEADER_ROW, 1, 1, lastCol).getValues()[0];
  const cols = {};
  headers.forEach((h, i) => { const k = key_(h); if (k && !cols[k]) cols[k] = i + 1; });

  let next = lastCol + 1;
  const headerCell = sheet.getRange(CONFIG.HEADER_ROW, cols[key_(CONFIG.URL_HEADER)] || 1);
  Object.values(OUT).forEach(h => {
    if (cols[key_(h)]) return;
    if (next > sheet.getMaxColumns()) sheet.insertColumnAfter(sheet.getMaxColumns());
    const cell = sheet.getRange(CONFIG.HEADER_ROW, next);
    headerCell.copyTo(cell, SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
    cell.setValue(h);
    cols[key_(h)] = next;
    addFormatting_(sheet, h, next++);
  });
  return cols;
}

function addFormatting_(sheet, header, col) {
  const rng = sheet.getRange(CONFIG.HEADER_ROW + 1, col, sheet.getMaxRows() - CONFIG.HEADER_ROW, 1);
  if (FORMATS[header]) rng.setNumberFormat(FORMATS[header]);
  if (header === OUT.CLICKS_D || header === OUT.IMPR_D) {
    const rules = sheet.getConditionalFormatRules();
    rules.push(
      SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0)
        .setBackground('#d9ead3').setFontColor('#1e6b2a').setRanges([rng]).build(),
      SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(0)
        .setBackground('#f4cccc').setFontColor('#99231b').setRanges([rng]).build());
    sheet.setConditionalFormatRules(rules);
  }
}

function pctChange_(before, after) {
  if (!before) return after ? 'new' : '';
  return (after - before) / before;
}

/** Sheet cell (Date or "12/9/2026" / "2026-12-09") -> day number, or null. */
function parseDate_(v, tz) {
  if (v instanceof Date && !isNaN(v)) return toDays_(Utilities.formatDate(v, tz, 'yyyy-MM-dd'));
  const s = String(v || '').trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return Date.UTC(+m[1], m[2] - 1, +m[3]) / 864e5;
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); // US month/day/year
  if (m) return Date.UTC(+m[3], m[1] - 1, +m[2]) / 864e5;
  return null;
}

function toDays_(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 864e5;
}
function fromDays_(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
function range_(a, b) { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; }
