/**
 * GSC Index Checker for Google Sheets
 * ===================================
 * Checks whether the URLs in each client's sitemap are indexed by Google,
 * using the Google Search Console URL Inspection API.
 *
 * Sheet layout: one tab per client.
 *   B1 = sitemap URL(s)   B2 = GSC property   B3 = re-check after (days)
 *   Row 5 = column headers, URLs from row 6 down.
 * Tabs named "Summary", or starting with "_" or "#", are skipped.
 *
 * Use the "Index Checker" menu that appears in the sheet.
 * See README.md for the setup tutorial.
 */

const CFG = {
  HEADER_ROW: 5,
  SUMMARY: 'Summary',
  DAILY_QUOTA: 2000,               // Google: 2,000 inspections per property per day
  BATCH: 8,                        // requests sent in parallel (Google allows 600/minute)
  MAX_RUNTIME_MS: 4.5 * 60 * 1000, // Apps Script stops scripts at 6 minutes, so pause at 4.5
  WRITE_EVERY: 5,                  // batches between saves to the sheet
  DEFAULT_RECHECK_DAYS: 7,
  API: 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
};

const HEADERS = [
  'URL', 'In Sitemap', 'Indexed?', 'Verdict', 'Coverage State', 'Indexing State',
  'Last Crawl', 'Crawled As', 'Page Fetch', 'Robots.txt', 'Google Canonical',
  'User Canonical', 'Canonical Match', 'Last Checked', 'GSC Link', 'Error',
];
const COL = {};
HEADERS.forEach((h, i) => (COL[h] = i));
const WIDTHS = {
  'URL': 420, 'In Sitemap': 85, 'Indexed?': 80, 'Verdict': 80, 'Coverage State': 240,
  'Indexing State': 140, 'Last Crawl': 130, 'Crawled As': 95, 'Page Fetch': 140,
  'Robots.txt': 90, 'Google Canonical': 300, 'User Canonical': 300, 'Canonical Match': 115,
  'Last Checked': 130, 'GSC Link': 75, 'Error': 350,
};
const COLORS = { green: '#C6EFCE', yellow: '#FFEB9C', red: '#FFC7CE', grey: '#EDEDED', header: '#1F4E78', config: '#DDEBF7' };
const STATE_KEY = 'INDEX_CHECKER_RUN';
const LAST_SUMMARY_KEY = 'INDEX_CHECKER_LAST_SUMMARY';
const SITEMAP_LOG = '_Sitemap log';
const SITEMAP_API = 'https://searchconsole.googleapis.com/webmasters/v3/sites/';


// ───────────────────────────── Menu ─────────────────────────────
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Index Checker')
    .addItem('▶ Check all clients', 'checkAllClients')
    .addItem('▶ Check this tab only', 'checkCurrentTab')
    .addItem('↻ Re-check everything (ignore B3)', 'forceCheckAll')
    .addItem('Refresh URL lists only (no Google check)', 'refreshSitemapsOnly')
    .addSeparator()
    .addItem('⇪ Resubmit sitemap: this tab', 'submitSitemapCurrentTab')
    .addItem('⇪ Resubmit sitemaps: all clients', 'submitSitemapsAll')
    .addSeparator()
    .addItem('+ Add client tab', 'addClientTab')
    .addSeparator()
    .addItem('Schedule weekly run (Mondays ~7am)', 'scheduleWeekly')
    .addItem('Remove weekly schedule', 'removeWeekly')
    .addItem('■ Stop a run in progress', 'stopRun')
    .addToUi();
}

function checkAllClients() { startFromMenu_(clientSheetNames_(), {}); }
function forceCheckAll() { startFromMenu_(clientSheetNames_(), { force: true }); }
function refreshSitemapsOnly() { startFromMenu_(clientSheetNames_(), { sitemapsOnly: true }); }

function checkCurrentTab() {
  const sh = SpreadsheetApp.getActiveSheet();
  if (!isClientSheet_(sh.getName())) {
    SpreadsheetApp.getUi().alert('Open a client tab first (not "' + sh.getName() + '").');
    return;
  }
  startFromMenu_([sh.getName()], {});
}

function startFromMenu_(names, opts) {
  const ui = SpreadsheetApp.getUi();
  if (loadState_()) {
    const r = ui.alert('A run is already in progress',
      'It continues automatically every minute until it finishes. Cancel it and start a new run?',
      ui.ButtonSet.YES_NO);
    if (r !== ui.Button.YES) return;
    stopRun();
  }
  if (!names.length) {
    ui.alert('No client tabs found. Use Index Checker → Add client tab.');
    return;
  }
  startRun_(names, opts);
}

/** Started by the weekly schedule. */
function scheduledRun() {
  if (loadState_()) return; // previous run still going
  startRun_(clientSheetNames_(), {});
}

function scheduleWeekly() {
  deleteTriggers_('scheduledRun');
  ScriptApp.newTrigger('scheduledRun').timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(7).create();
  SpreadsheetApp.getUi().alert('Scheduled: every Monday between 7 and 8am (the script\'s time zone).');
}

function removeWeekly() {
  deleteTriggers_('scheduledRun');
  SpreadsheetApp.getUi().alert('Weekly schedule removed.');
}

function stopRun() {
  deleteTriggers_('continueRun');
  PropertiesService.getDocumentProperties().deleteProperty(STATE_KEY);
  toast_('Run stopped. Results so far are saved in the sheet.');
}

function addClientTab() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Add client tab', 'Client name (used as the tab name):', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const name = r.getResponseText().trim();
  if (!name) return;
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName(name)) { ui.alert('A tab called "' + name + '" already exists.'); return; }
  const sh = ss.insertSheet(name);
  writeConfigBlock_(sh);
  writeRows_(sh, []);
  formatSheet_(sh, 0);
  sh.getRange('B1').activate();
}


// ───────────────────────────── Run engine ─────────────────────────────
function startRun_(names, opts) {
  const state = {
    queue: names, idx: 0, sitemapDone: {}, counts: {}, notes: {},
    force: !!opts.force, sitemapsOnly: !!opts.sitemapsOnly,
    started: Date.now(), fatal: null,
  };
  saveState_(state);
  continueRun();
}

/** Does as much as fits in ~4.5 minutes, then schedules itself to continue. */
function continueRun() {
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(5000)) return;
  try {
    deleteTriggers_('continueRun');
    const state = loadState_();
    if (!state) return;
    const t0 = Date.now();
    const ss = SpreadsheetApp.getActive();

    while (state.idx < state.queue.length && !state.fatal) {
      const sh = ss.getSheetByName(state.queue[state.idx]);
      if (sh) {
        toast_('Checking ' + sh.getName() + '…');
        const finished = processSheet_(sh, state, t0);
        if (!finished) {
          saveState_(state);
          ScriptApp.newTrigger('continueRun').timeBased().after(60 * 1000).create();
          toast_('Paused (Google limits scripts to 6 minutes). Continues automatically in ~1 minute. ' +
                 'You can close the sheet.', 15);
          return;
        }
      }
      state.idx++;
      saveState_(state);
    }

    writeSummary_(ss, state);
    PropertiesService.getDocumentProperties().setProperty(LAST_SUMMARY_KEY,
      JSON.stringify({ notes: state.notes, queue: state.queue }));
    PropertiesService.getDocumentProperties().deleteProperty(STATE_KEY);
    if (state.fatal) {
      alert_('Index Checker stopped', state.fatal);
    } else {
      toast_('Done! See the Summary tab.', 10);
    }
  } finally {
    lock.releaseLock();
  }
}

/** Returns true when this tab is finished, false if it ran out of time. */
function processSheet_(sh, state, t0) {
  const name = sh.getName();
  const sitemapCell = String(sh.getRange('B1').getValue() || '').trim();
  const prop = String(sh.getRange('B2').getValue() || '').trim();
  let recheckDays = parseFloat(sh.getRange('B3').getValue());
  if (isNaN(recheckDays)) recheckDays = CFG.DEFAULT_RECHECK_DAYS;

  if (!/^https?:\/\//i.test(sitemapCell) || /example\.com/i.test(sitemapCell)) {
    state.notes[name] = 'No sitemap URL in B1';
    return true;
  }

  let rows = readRows_(sh);

  // 1. Refresh the URL list from the sitemap (once per run)
  if (!state.sitemapDone[name]) {
    try {
      const found = collectUrls_(sitemapCell);
      rows = mergeRows_(rows, found.urls);
      if (found.errors.length) state.notes[name] = 'Some sitemaps could not be read: ' + found.errors.join('; ');
    } catch (e) {
      state.notes[name] = 'Sitemap error: ' + e.message;
    }
    writeRows_(sh, rows);
    formatSheet_(sh, rows.length);
    state.sitemapDone[name] = true;
    saveState_(state);
  }
  if (state.sitemapsOnly) return true;

  if (!prop || /example\.com/i.test(prop)) {
    state.notes[name] = 'No GSC property in B2';
    return true;
  }
  if (propertyError_(prop)) {
    state.notes[name] = propertyError_(prop);
    return true;
  }

  // 2. Which URLs are due: never checked first, then the oldest checks
  const cutoff = state.force ? state.started : Date.now() - recheckDays * 86400000;
  const checkedAt = r => (r['Last Checked'] instanceof Date ? r['Last Checked'].getTime() : 0);
  const due = rows.filter(r => r['In Sitemap'] !== 'No' &&
    (checkedAt(r) < cutoff || (r['Error'] && checkedAt(r) < state.started)));
  due.sort((a, b) => checkedAt(a) - checkedAt(b));
  const remaining = CFG.DAILY_QUOTA - (state.counts[name] || 0);
  const todo = due.slice(0, Math.max(0, remaining));

  // 3. Inspect
  const token = ScriptApp.getOAuthToken();
  let batches = 0, rateWaits = 0;
  for (let i = 0; i < todo.length; i += CFG.BATCH) {
    if (Date.now() - t0 > CFG.MAX_RUNTIME_MS) {
      writeRows_(sh, rows);
      return false;
    }
    const chunk = todo.slice(i, i + CFG.BATCH);
    const responses = UrlFetchApp.fetchAll(chunk.map(r => ({
      url: CFG.API,
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + token },
      payload: JSON.stringify({ inspectionUrl: r['URL'], siteUrl: prop, languageCode: 'en-US' }),
      muteHttpExceptions: true,
    })));

    let stop = null, perMinute = false;
    responses.forEach((resp, j) => {
      const row = chunk[j];
      const code = resp.getResponseCode();
      if (code === 200) {
        Object.assign(row, parseResult_(JSON.parse(resp.getContentText())));
        row['Last Checked'] = new Date();
        state.counts[name] = (state.counts[name] || 0) + 1;
        return;
      }
      const msg = errorMessage_(resp);
      if (code === 429 && /minute/i.test(msg)) { perMinute = true; return; }
      if (code === 429 || /quota/i.test(msg)) {
        stop = 'Daily quota reached for this property. Run again tomorrow to continue.';
      } else if (/has not been used|is disabled|SERVICE_DISABLED/i.test(msg)) {
        state.fatal = 'The Search Console API is not enabled for this script\'s Google Cloud project. ' +
          'Follow Step 4 of the tutorial (connect a Google Cloud project).\n\nGoogle said: ' + msg;
        stop = state.fatal;
      } else if (/insufficient authentication scopes|ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(msg)) {
        state.fatal = 'The script is missing permission to read Search Console. In Extensions → Apps Script, ' +
          'open appsscript.json, make sure it contains the "oauthScopes" list from the tutorial ' +
          '(including webmasters.readonly), save it, then run again and click Allow.';
        stop = state.fatal;
      } else if (code === 401 || code === 403) {
        stop = 'No access to property "' + prop + '". Check B2 matches Search Console exactly ' +
          'and that your Google account has access to it. (' + msg + ')';
      } else {
        row['Error'] = 'HTTP ' + code + ': ' + msg;
        row['Last Checked'] = new Date();
      }
    });

    if (stop) {
      state.notes[name] = stop;
      writeRows_(sh, rows);
      return true;
    }
    if (perMinute && rateWaits < 5) { // slow down and redo this batch
      rateWaits++;
      Utilities.sleep(20000);
      i -= CFG.BATCH;
      continue;
    }
    if (++batches % CFG.WRITE_EVERY === 0) writeRows_(sh, rows);
  }
  writeRows_(sh, rows);
  return true;
}

function propertyError_(prop) {
  if (/^sc-domain:\s*(https?:|www\.)/i.test(prop)) {
    const url = prop.replace(/^sc-domain:\s*/i, '');
    return 'B2 "' + prop + '" mixes two formats. If Search Console shows the property as "' +
      (/^https?:/i.test(url) ? url : 'https://' + url) + '", put exactly that in B2 (no sc-domain:). ' +
      'If it shows just the domain name, use sc-domain:' + url.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/.*$/, '');
  }
  if (/^sc-domain:/i.test(prop) || /^https?:\/\//i.test(prop)) return null;
  return 'B2 "' + prop + '" is not a valid property. Use sc-domain:' +
    prop.replace(/^www\./i, '') + '  (Domain property) or  https://' + prop + '/  (URL-prefix property), ' +
    'exactly as shown in Search Console.';
}

function parseResult_(json) {
  const ir = json.inspectionResult || {};
  const s = ir.indexStatusResult || {};
  const g = s.googleCanonical || null, u = s.userCanonical || null;
  return {
    'Indexed?': s.verdict === 'PASS' ? 'Yes' : 'No',
    'Verdict': s.verdict || null,
    'Coverage State': s.coverageState || null,
    'Indexing State': s.indexingState || null,
    'Last Crawl': s.lastCrawlTime ? new Date(s.lastCrawlTime) : null,
    'Crawled As': s.crawledAs || null,
    'Page Fetch': s.pageFetchState || null,
    'Robots.txt': s.robotsTxtState || null,
    'Google Canonical': g,
    'User Canonical': u,
    'Canonical Match': g && u ? (g === u ? 'Yes' : 'No') : null,
    'GSC Link': ir.inspectionResultLink || null,
    'Error': null,
  };
}

function errorMessage_(resp) {
  try {
    const e = JSON.parse(resp.getContentText()).error;
    return (e && (e.message || e.status)) || resp.getContentText().slice(0, 300);
  } catch (err) {
    return resp.getContentText().slice(0, 300);
  }
}


// ───────────────────────────── Sitemaps ─────────────────────────────
function collectUrls_(cell) {
  const sitemaps = cell.split(/[\s,]+/).filter(s => /^https?:\/\//i.test(s));
  const seen = {}, errors = [];
  let urls = [];
  sitemaps.forEach(sm => {
    try { urls = urls.concat(fetchSitemap_(sm, seen, 0)); }
    catch (e) { errors.push(e.message); }
  });
  if (errors.length === sitemaps.length) throw new Error(errors.join('; '));
  return { urls: Array.from(new Set(urls)), errors: errors };
}

function fetchSitemap_(url, seen, depth) {
  if (seen[url] || depth > 5) return [];
  seen[url] = true;
  const resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
  if (resp.getResponseCode() !== 200) throw new Error('HTTP ' + resp.getResponseCode() + ' for ' + url);

  let blob = resp.getBlob();
  const b = blob.getBytes();
  if (b.length > 1 && (b[0] & 0xff) === 0x1f && (b[1] & 0xff) === 0x8b) {
    blob = Utilities.ungzip(blob.setContentType('application/x-gzip'));
  }
  const text = blob.getDataAsString('UTF-8').replace(/^﻿/, '').trim();
  const root = XmlService.parse(text).getRootElement();

  const locs = [];
  root.getChildren().forEach(entry => {
    const n = entry.getName();
    if (n !== 'url' && n !== 'sitemap') return;
    const loc = entry.getChildren().find(c => c.getName() === 'loc');
    if (loc && loc.getText().trim()) locs.push(loc.getText().trim());
  });

  if (root.getName() === 'sitemapindex') {
    let out = [];
    locs.forEach(loc => {
      try { out = out.concat(fetchSitemap_(loc, seen, depth + 1)); }
      catch (e) { console.warn('Could not read child sitemap ' + loc + ': ' + e.message); }
    });
    return out;
  }
  return locs;
}

/** Sitemap URLs first (keeping earlier results), then URLs that left the sitemap. */
function mergeRows_(rows, sitemapUrls) {
  const byUrl = {};
  rows.forEach(r => (byUrl[r['URL']] = r));
  const inSitemap = new Set(sitemapUrls);
  const out = sitemapUrls.map(u => Object.assign({}, byUrl[u] || {}, { 'URL': u, 'In Sitemap': 'Yes' }));
  rows.forEach(r => {
    if (!inSitemap.has(r['URL'])) out.push(Object.assign({}, r, { 'In Sitemap': 'No' }));
  });
  return out;
}


// ───────────────────────────── Sheet I/O ─────────────────────────────
function isClientSheet_(name) {
  return name !== CFG.SUMMARY && !/^[_#]/.test(name);
}

function clientSheetNames_() {
  return SpreadsheetApp.getActive().getSheets().map(s => s.getName()).filter(isClientSheet_);
}

function readRows_(sh) {
  const first = CFG.HEADER_ROW + 1;
  const last = sh.getLastRow();
  if (last < first) return [];
  const width = Math.max(sh.getLastColumn(), 1);
  const header = sh.getRange(CFG.HEADER_ROW, 1, 1, width).getValues()[0].map(h => String(h).trim());
  if (header.indexOf('URL') === -1) return [];
  const range = sh.getRange(first, 1, last - first + 1, width);
  const values = range.getValues();
  const formulas = range.getFormulas();
  const rows = [];
  values.forEach((v, i) => {
    const row = {};
    header.forEach((h, c) => {
      if (COL[h] === undefined) return;
      let val = v[c];
      if (h === 'GSC Link') {
        const m = /HYPERLINK\("([^"]+)"/i.exec(formulas[i][c] || '');
        val = m ? m[1] : (/^https?:/.test(val) ? val : null);
      }
      row[h] = val === '' ? null : val;
    });
    if (row['URL']) {
      row['URL'] = String(row['URL']).trim();
      rows.push(row);
    }
  });
  return rows;
}

function writeRows_(sh, rows) {
  const first = CFG.HEADER_ROW + 1;
  const n = HEADERS.length;
  if (sh.getMaxColumns() < n) sh.insertColumnsAfter(sh.getMaxColumns(), n - sh.getMaxColumns());
  const needRows = first + rows.length;
  if (sh.getMaxRows() < needRows) sh.insertRowsAfter(sh.getMaxRows(), needRows - sh.getMaxRows());

  sh.getRange(CFG.HEADER_ROW, 1, 1, n).setValues([HEADERS]);

  const last = sh.getLastRow();
  if (last >= first) sh.getRange(first, 1, last - first + 1, Math.max(n, sh.getLastColumn())).clearContent();
  if (!rows.length) return;

  const out = rows.map(r => HEADERS.map(h => {
    const v = r[h];
    if (h === 'GSC Link') return v ? '=HYPERLINK("' + String(v).replace(/"/g, '""') + '","Open")' : '';
    return v === null || v === undefined ? '' : v;
  }));
  sh.getRange(first, 1, out.length, n).setValues(out);
  sh.getRange(first, COL['Last Crawl'] + 1, out.length, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  sh.getRange(first, COL['Last Checked'] + 1, out.length, 1).setNumberFormat('yyyy-mm-dd hh:mm');
}

function writeConfigBlock_(sh) {
  const cfg = [
    ['Sitemap URL', 'https://www.example.com/sitemap.xml', 'One or more sitemap URLs, separated by commas (sitemap index files are fine)'],
    ['GSC Property', 'sc-domain:example.com', 'Exactly as in Search Console: sc-domain:example.com  or  https://www.example.com/'],
    ['Re-check after (days)', CFG.DEFAULT_RECHECK_DAYS, 'URLs checked more recently than this are skipped'],
  ];
  sh.getRange(1, 1, 3, 3).setValues(cfg);
  sh.getRange(1, 1, 3, 1).setFontWeight('bold').setBackground(COLORS.config);
  sh.getRange(1, 2, 3, 1).setBackground(COLORS.config);
  sh.getRange(1, 3, 3, 1).setFontStyle('italic').setFontColor('#808080');
  writeSubmitRow_(sh, '', 'Filled in when you use Index Checker → Resubmit sitemap');
}

/** Row 4: when the sitemap was last submitted to Google, and the result. */
function writeSubmitRow_(sh, date, result) {
  sh.getRange(4, 1, 1, 3).setValues([['Sitemap last submitted', date, result]]);
  sh.getRange(4, 1).setFontWeight('bold').setBackground(COLORS.config);
  sh.getRange(4, 2).setBackground(COLORS.config).setNumberFormat('yyyy-mm-dd hh:mm');
  sh.getRange(4, 3).setFontStyle('italic').setFontColor('#808080');
}

/** Header style, column widths, filter and colour rules. */
function formatSheet_(sh, rowCount) {
  const n = HEADERS.length;
  const first = CFG.HEADER_ROW + 1;
  sh.getRange(CFG.HEADER_ROW, 1, 1, n)
    .setFontWeight('bold').setFontColor('#FFFFFF').setBackground(COLORS.header).setWrap(true);
  HEADERS.forEach((h, i) => sh.setColumnWidth(i + 1, WIDTHS[h] || 120));
  sh.setFrozenRows(CFG.HEADER_ROW);

  const existing = sh.getFilter();
  if (existing) existing.remove();
  sh.getRange(CFG.HEADER_ROW, 1, Math.max(rowCount, 1) + 1, n).createFilter();

  const maxRows = Math.max(sh.getMaxRows() - CFG.HEADER_ROW, 1);
  const col = h => sh.getRange(first, COL[h] + 1, maxRows, 1);
  const rule = (range, text, color) => SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo(text).setBackground(color).setRanges([range]).build();
  sh.setConditionalFormatRules([
    rule(col('Indexed?'), 'Yes', COLORS.green),
    rule(col('Indexed?'), 'No', COLORS.red),
    rule(col('Verdict'), 'PASS', COLORS.green),
    rule(col('Verdict'), 'PARTIAL', COLORS.yellow),
    rule(col('Verdict'), 'NEUTRAL', COLORS.red),
    rule(col('Verdict'), 'FAIL', COLORS.red),
    rule(col('In Sitemap'), 'No', COLORS.grey),
    rule(col('Canonical Match'), 'No', COLORS.yellow),
  ]);
}

function writeSummary_(ss, state) {
  let sh = ss.getSheetByName(CFG.SUMMARY);
  if (!sh) sh = ss.insertSheet(CFG.SUMMARY, 0);
  sh.clear();
  sh.clearConditionalFormatRules && sh.clearConditionalFormatRules();

  const cols = ['Client', 'Property', 'URLs in sitemap', 'Checked', 'Indexed', 'Not indexed',
                '% Indexed', 'Errors', 'Removed from sitemap', 'Sitemap Submitted', 'Note'];
  const widths = [180, 240, 120, 80, 80, 95, 90, 70, 150, 140, 500];

  sh.getRange('A1').setValue('Index status summary').setFontWeight('bold').setFontSize(14);
  sh.getRange('A2').setValue('Last run: ' + Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd HH:mm'))
    .setFontStyle('italic').setFontColor('#808080');
  sh.getRange(4, 1, 1, cols.length).setValues([cols])
    .setFontWeight('bold').setFontColor('#FFFFFF').setBackground(COLORS.header);
  widths.forEach((w, i) => sh.setColumnWidth(i + 1, w));

  const out = [];
  ss.getSheets().forEach(s => {
    const name = s.getName();
    if (!isClientSheet_(name)) return;
    const rows = readRows_(s);
    const live = rows.filter(r => r['In Sitemap'] === 'Yes');
    const checked = live.filter(r => r['Verdict']).length;
    const indexed = live.filter(r => r['Indexed?'] === 'Yes').length;
    out.push([
      '=HYPERLINK("#gid=' + s.getSheetId() + '","' + name.replace(/"/g, '""') + '")',
      String(s.getRange('B2').getValue() || ''),
      live.length, checked, indexed,
      live.filter(r => r['Indexed?'] === 'No').length,
      checked ? indexed / checked : '',
      live.filter(r => r['Error']).length,
      rows.length - live.length,
      s.getRange('B4').getValue() instanceof Date ? s.getRange('B4').getValue() : '',
      state.notes[name] || (state.queue.indexOf(name) === -1 ? 'Not checked in this run' : ''),
    ]);
  });
  if (!out.length) return;
  sh.getRange(5, 1, out.length, cols.length).setValues(out);
  const pct = sh.getRange(5, 7, out.length, 1).setNumberFormat('0%');
  sh.getRange(5, 10, out.length, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  sh.setFrozenRows(4);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThanOrEqualTo(0.9).setBackground(COLORS.green).setRanges([pct]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThanOrEqualTo(0.6).setBackground(COLORS.yellow).setRanges([pct]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(0.6).setBackground(COLORS.red).setRanges([pct]).build(),
  ]);
}


// ───────────────────────────── Sitemap resubmission ─────────────────────────────
function submitSitemapCurrentTab() {
  const sh = SpreadsheetApp.getActiveSheet();
  if (!isClientSheet_(sh.getName())) {
    SpreadsheetApp.getUi().alert('Open a client tab first (not "' + sh.getName() + '").');
    return;
  }
  const res = submitSitemaps_(sh);
  refreshSummary_();
  alert_('Resubmit sitemap: ' + sh.getName(), res.message);
}

function submitSitemapsAll() {
  const ss = SpreadsheetApp.getActive();
  const lines = clientSheetNames_().map(n => {
    const res = submitSitemaps_(ss.getSheetByName(n));
    return (res.ok ? '✓ ' : '✗ ') + n + ': ' + res.message;
  });
  refreshSummary_();
  alert_('Resubmit sitemaps', lines.join('\n') || 'No client tabs found.');
}

/** Submits every sitemap in B1 to Search Console and records the date in B4. */
function submitSitemaps_(sh) {
  const sitemaps = String(sh.getRange('B1').getValue() || '').split(/[\s,]+/)
    .filter(u => /^https?:\/\//i.test(u) && !/example\.com/i.test(u));
  const prop = String(sh.getRange('B2').getValue() || '').trim();
  if (!sitemaps.length) return { ok: false, message: 'No sitemap URL in B1' };
  if (!prop || /example\.com/i.test(prop)) return { ok: false, message: 'No GSC property in B2' };
  if (propertyError_(prop)) return { ok: false, message: propertyError_(prop) };

  const token = ScriptApp.getOAuthToken();
  const done = [], failed = [];
  sitemaps.forEach(sm => {
    const url = SITEMAP_API + encodeURIComponent(prop) + '/sitemaps/' + encodeURIComponent(sm);
    const resp = UrlFetchApp.fetch(url, {
      method: 'put', headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true,
    });
    const code = resp.getResponseCode();
    let status;
    if (code >= 200 && code < 300) {
      done.push(sm);
      status = 'Submitted';
    } else {
      const msg = errorMessage_(resp);
      if (/insufficient authentication scopes|ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(msg)) {
        status = 'Missing permission: in appsscript.json, change webmasters.readonly to webmasters, save, and run again';
      } else if (code === 403) {
        status = 'Your Google account needs Full or Owner permission on this property to submit sitemaps (' + msg + ')';
      } else {
        status = 'HTTP ' + code + ': ' + msg;
      }
      if (failed.indexOf(status) === -1) failed.push(status);
    }
    logSubmission_(sh.getName(), prop, sm, status);
  });

  if (done.length) {
    writeSubmitRow_(sh, new Date(),
      'Submitted ' + done.length + ' sitemap' + (done.length > 1 ? 's' : '') +
      (failed.length ? '; failed: ' + failed.join('; ') : ''));
  } else {
    // keep the date of the last successful submission, show the error
    const prev = sh.getRange('B4').getValue();
    writeSubmitRow_(sh, prev instanceof Date ? prev : '', 'Last attempt failed: ' + failed.join('; '));
  }
  return {
    ok: done.length > 0 && !failed.length,
    message: done.length ? 'Submitted ' + done.join(', ') + (failed.length ? '\nFailed: ' + failed.join('; ') : '')
                         : failed.join('; '),
  };
}

function logSubmission_(client, prop, sitemap, result) {
  const ss = SpreadsheetApp.getActive();
  let log = ss.getSheetByName(SITEMAP_LOG);
  if (!log) {
    log = ss.insertSheet(SITEMAP_LOG);
    log.getRange(1, 1, 1, 5).setValues([['Date', 'Client', 'Property', 'Sitemap', 'Result']])
      .setFontWeight('bold').setFontColor('#FFFFFF').setBackground(COLORS.header);
    [140, 160, 220, 380, 500].forEach((w, i) => log.setColumnWidth(i + 1, w));
    log.setFrozenRows(1);
  }
  log.getRange(log.getLastRow() + 1, 1, 1, 5).setValues([[new Date(), client, prop, sitemap, result]]);
  log.getRange(log.getLastRow(), 1).setNumberFormat('yyyy-mm-dd hh:mm');
}

/** Rebuilds the Summary tab, keeping the notes from the last check run. */
function refreshSummary_() {
  const raw = PropertiesService.getDocumentProperties().getProperty(LAST_SUMMARY_KEY);
  const last = raw ? JSON.parse(raw) : { notes: {}, queue: clientSheetNames_() };
  writeSummary_(SpreadsheetApp.getActive(), last);
}


// ───────────────────────────── Helpers ─────────────────────────────
function loadState_() {
  const raw = PropertiesService.getDocumentProperties().getProperty(STATE_KEY);
  return raw ? JSON.parse(raw) : null;
}

function saveState_(state) {
  PropertiesService.getDocumentProperties().setProperty(STATE_KEY, JSON.stringify(state));
}

function deleteTriggers_(fn) {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === fn)
    .forEach(t => ScriptApp.deleteTrigger(t));
}

function toast_(msg, secs) {
  try { SpreadsheetApp.getActive().toast(msg, 'Index Checker', secs || 5); } catch (e) { /* no UI in triggers */ }
}

function alert_(title, msg) {
  try { SpreadsheetApp.getUi().alert(title, msg, SpreadsheetApp.getUi().ButtonSet.OK); }
  catch (e) { console.error(title + ': ' + msg); }
}
