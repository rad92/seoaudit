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

  // Weekly schedule: every Monday at 7:00 in this time zone (Europe/Berlin = CET in winter, CEST in summer)
  SCHEDULE_TZ: 'Europe/Berlin',
  SCHEDULE_HOUR: 7,
};

const HEADERS = [
  'URL', 'In Sitemap', 'Indexed?', 'Priority', 'Issue', 'Suggested Action', 'Notes', 'Verdict', 'Coverage State', 'Indexing State',
  'Last Crawl', 'Crawled As', 'Page Fetch', 'Robots.txt', 'Google Canonical',
  'User Canonical', 'Canonical Match', 'Last Checked', 'Indexed On', 'Dropped On', 'GSC Link', 'Error',
];
const COL = {};
HEADERS.forEach((h, i) => (COL[h] = i));
const WIDTHS = {
  'URL': 420, 'In Sitemap': 85, 'Indexed?': 80, 'Priority': 75, 'Issue': 210,
  'Suggested Action': 480, 'Notes': 220, 'Verdict': 80, 'Coverage State': 240,
  'Indexing State': 140, 'Last Crawl': 130, 'Crawled As': 95, 'Page Fetch': 140,
  'Robots.txt': 90, 'Google Canonical': 300, 'User Canonical': 300, 'Canonical Match': 115,
  'Last Checked': 130, 'Indexed On': 130, 'Dropped On': 130, 'GSC Link': 75, 'Error': 350,
};
const COLORS = { green: '#C6EFCE', yellow: '#FFEB9C', red: '#FFC7CE', grey: '#EDEDED', header: '#1F4E78', config: '#DDEBF7' };
const STATE_KEY = 'INDEX_CHECKER_RUN';
const LAST_SUMMARY_KEY = 'INDEX_CHECKER_LAST_SUMMARY';
const SITEMAP_LOG = '_Sitemap log';
const ACTION_PLAN = 'Action Plan';
const HISTORY = 'History';
const SLACK_WEBHOOK_KEY = 'SLACK_WEBHOOK_URL';
const STALE_CRAWL_DAYS = 180;
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };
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
    .addItem('✎ AI: suggest content & links: this tab', 'aiGenerateCurrentTab')
    .addItem('✎ AI: suggest content & links: all clients', 'aiGenerateAll')
    .addItem('✎ AI: check progress', 'aiCheckProgress')
    .addItem('✎ AI: set Claude API key', 'aiSetApiKey')
    .addSeparator()
    .addItem('Schedule weekly run (Mondays 7:00 CET/CEST)', 'scheduleWeekly')
    .addItem('Slack: set up / change webhook', 'setSlackWebhook')
    .addItem('Slack: send summary now', 'sendSlackSummaryNow')
    .addItem('Slack: turn off', 'removeSlackWebhook')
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
  startRun_(clientSheetNames_(), { notify: true });
}

function scheduleWeekly() {
  deleteTriggers_('scheduledRun');
  ScriptApp.newTrigger('scheduledRun').timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(CFG.SCHEDULE_HOUR).nearMinute(0)
    .inTimezone(CFG.SCHEDULE_TZ).create();
  SpreadsheetApp.getUi().alert('Scheduled: every Monday at ' + CFG.SCHEDULE_HOUR + ':00 ' + CFG.SCHEDULE_TZ +
    ' time (CET/CEST). Google starts scheduled scripts within about 15 minutes of the set time.' +
    (slackWebhook_() ? '\n\nA summary will be posted to Slack when each run finishes.'
                     : '\n\nTip: use "Slack: set up webhook" to get a summary in Slack after each run.'));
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
    force: !!opts.force, sitemapsOnly: !!opts.sitemapsOnly, notify: !!opts.notify,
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

    if (!state.sitemapsOnly && !state.fatal) recordHistory_(ss, state.queue);
    writeSummary_(ss, state);
    PropertiesService.getDocumentProperties().setProperty(LAST_SUMMARY_KEY,
      JSON.stringify({ notes: state.notes, queue: state.queue }));
    PropertiesService.getDocumentProperties().deleteProperty(STATE_KEY);
    if (state.notify && slackWebhook_()) {
      try { postSlackSummary_(ss, state); } catch (e) { console.error('Slack post failed: ' + e.message); }
    }
    if (state.notify && !state.fatal && !state.sitemapsOnly && typeof aiAfterWeeklyRun_ === 'function') {
      try { aiAfterWeeklyRun_(); } catch (e) { console.error('AI suggestions not queued: ' + e.message); }
    }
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
  // 12 hours of slack so last week's URLs are due again even if this week's run starts a few minutes earlier
  const cutoff = state.force ? state.started : Date.now() - recheckDays * 86400000 + 12 * 3600000;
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
        const before = row['Indexed?'];
        Object.assign(row, parseResult_(JSON.parse(resp.getContentText())));
        row['Last Checked'] = new Date();
        if (before === 'No' && row['Indexed?'] === 'Yes') row['Indexed On'] = row['Last Checked'];
        if (before === 'Yes' && row['Indexed?'] === 'No') row['Dropped On'] = row['Last Checked'];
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
  return name !== CFG.SUMMARY && name !== ACTION_PLAN && name !== HISTORY && name !== 'Content Suggestions' && !/^[_#]/.test(name);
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
  if (last >= first) sh.getRange(first, 1, last - first + 1, n).clearContent();
  if (!rows.length) return;
  rows.forEach(applySuggestion_);

  const out = rows.map(r => HEADERS.map(h => {
    const v = r[h];
    if (h === 'GSC Link') return v ? '=HYPERLINK("' + String(v).replace(/"/g, '""') + '","Open")' : '';
    return v === null || v === undefined ? '' : v;
  }));
  sh.getRange(first, 1, out.length, n).setValues(out);
  sh.getRange(first, COL['Last Crawl'] + 1, out.length, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  ['Last Checked', 'Indexed On', 'Dropped On'].forEach(h =>
    sh.getRange(first, COL[h] + 1, out.length, 1).setNumberFormat('yyyy-mm-dd hh:mm'));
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
    rule(col('Priority'), 'High', COLORS.red),
    rule(col('Priority'), 'Medium', COLORS.yellow),
    rule(col('Priority'), 'Low', COLORS.grey),
    rule(col('Canonical Match'), 'No', COLORS.yellow),
  ]);
}

function writeSummary_(ss, state) {
  let sh = ss.getSheetByName(CFG.SUMMARY);
  if (!sh) sh = ss.insertSheet(CFG.SUMMARY, 0);
  sh.clear();
  sh.clearConditionalFormatRules && sh.clearConditionalFormatRules();

  const cols = ['Client', 'Property', 'URLs in sitemap', 'Checked', 'Indexed', 'Not indexed',
                '% Indexed', 'Newly indexed', 'Dropped from index', 'Compared with run of',
                'High priority', 'Medium priority', 'Errors', 'Removed from sitemap', 'Sitemap Submitted', 'Note'];
  const widths = [180, 240, 120, 80, 80, 95, 90, 110, 130, 150, 100, 115, 70, 150, 140, 500];
  const history = latestHistory_(ss);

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
    const st = clientStats_(s);
    out.push([
      '=HYPERLINK("#gid=' + s.getSheetId() + '","' + name.replace(/"/g, '""') + '")',
      st.property, st.urls, st.checked, st.indexed, st.notIndexed,
      st.checked ? st.indexed / st.checked : '',
      history[name] && history[name].newly !== '' ? history[name].newly : '',
      history[name] && history[name].lost !== '' ? history[name].lost : '',
      history[name] && history[name].prevDate instanceof Date ? history[name].prevDate : (history[name] ? 'First run' : ''),
      st.high, st.medium, st.errors, st.removed,
      st.submitted || '',
      state.notes[name] || (state.queue.indexOf(name) === -1 ? 'Not checked in this run' : ''),
    ]);
  });
  if (!out.length) return;
  sh.getRange(5, 1, out.length, cols.length).setValues(out);
  const pct = sh.getRange(5, cols.indexOf('% Indexed') + 1, out.length, 1).setNumberFormat('0%');
  sh.getRange(5, cols.indexOf('Sitemap Submitted') + 1, out.length, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  sh.getRange(5, cols.indexOf('Compared with run of') + 1, out.length, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  const newly = sh.getRange(5, cols.indexOf('Newly indexed') + 1, out.length, 1);
  const lost = sh.getRange(5, cols.indexOf('Dropped from index') + 1, out.length, 1);
  const high = sh.getRange(5, cols.indexOf('High priority') + 1, out.length, 1);
  sh.setFrozenRows(4);
  sh.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThanOrEqualTo(0.9).setBackground(COLORS.green).setRanges([pct]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThanOrEqualTo(0.6).setBackground(COLORS.yellow).setRanges([pct]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberLessThan(0.6).setBackground(COLORS.red).setRanges([pct]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0).setBackground(COLORS.red).setRanges([high]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0).setBackground(COLORS.green).setRanges([newly]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenNumberGreaterThan(0).setBackground(COLORS.red).setRanges([lost]).build(),
  ]);
  writeActionPlan_(ss);
}


// ───────────────────────────── Suggested actions ─────────────────────────────
/**
 * Works out the issue, priority and a suggested fix for one URL from its
 * inspection result. Returns null for URLs that haven't been checked yet.
 * `action` is the general advice (used on the Action Plan tab); `detail` adds
 * facts specific to this URL.
 */
function suggest_(r) {
  const cs = String(r['Coverage State'] || '').toLowerCase();
  const fetch = String(r['Page Fetch'] || '');
  const idx = String(r['Indexing State'] || '');
  const robots = String(r['Robots.txt'] || '');
  const indexed = r['Indexed?'] === 'Yes';
  const g = r['Google Canonical'], u = r['User Canonical'];
  const crawlAge = r['Last Crawl'] instanceof Date ? Math.floor((Date.now() - r['Last Crawl'].getTime()) / 86400000) : null;
  const S = (issue, priority, action, detail) => ({ issue, priority, action, detail: detail || '' });

  if (!r['Verdict']) {
    if (!r['Error']) return null;
    if (/not part of|do not own/i.test(r['Error'])) {
      return S('URL outside GSC property', 'Medium',
        'The sitemap lists a URL that is not inside the Search Console property (check http vs https and www vs non-www). ' +
        'Fix the URLs in the sitemap, or use a Domain property (sc-domain:) in B2.');
    }
    return S('Check failed', 'Low', 'The inspection failed. It is retried on the next run; see the Error column if it keeps failing.');
  }

  // Blocking problems first: these stop indexing outright.
  if (robots === 'DISALLOWED' || idx === 'BLOCKED_BY_ROBOTS_TXT' || /blocked by robots\.txt/.test(cs)) {
    if (indexed) {
      return S('Indexed but blocked by robots.txt', 'Medium',
        'Google indexed the URL without being able to read it, so it shows poorly in results. If the page should rank, ' +
        'remove the matching Disallow rule from robots.txt. If it should not be in Google, allow crawling and add a noindex tag instead.');
    }
    return S('Blocked by robots.txt', 'High',
      'robots.txt stops Google from crawling this page. If it should be indexed, remove the matching Disallow rule ' +
      '(test it in GSC → Settings → robots.txt). If it is blocked on purpose, remove it from the sitemap.');
  }
  if (idx === 'BLOCKED_BY_HTTP_HEADER') {
    return S('Noindex HTTP header', 'High',
      'Google received an "X-Robots-Tag: noindex" header. Remove it in the server, CDN or hosting config, then request indexing. ' +
      'If it is intentional, remove the URL from the sitemap.');
  }
  if (idx === 'BLOCKED_BY_META_TAG' || /noindex/.test(cs)) {
    return S('Noindex tag', 'High',
      'Google found a noindex meta tag on the page. If it should be in Google, remove it (check the page/CMS/SEO plugin settings, ' +
      'e.g. "Discourage search engines" or a per-page "noindex" toggle), then request indexing. If noindex is intentional, remove it from the sitemap.');
  }
  if (fetch === 'NOT_FOUND' || /not found \(404\)|\b404\b/.test(cs) && !/soft 404/.test(cs)) {
    return S('404 Not found', 'High',
      'The page does not exist. Restore it, or 301-redirect it to the closest live page. Update internal links that point here ' +
      'and remove it from the sitemap.');
  }
  if (fetch === 'SOFT_404' || /soft 404/.test(cs)) {
    return S('Soft 404', 'High',
      'Google thinks this page is empty or an error page even though it returns 200. Add real, substantial content; or, if the page is gone, ' +
      'return a proper 404/410 or 301-redirect it, and remove it from the sitemap.');
  }
  if (fetch === 'SERVER_ERROR' || /server error|5xx/.test(cs)) {
    return S('Server error (5xx)', 'High',
      'The server returned an error when Googlebot visited. Check server logs and uptime, and make sure a firewall, CDN or ' +
      'security plugin is not rate-limiting Googlebot. Once it loads reliably, request indexing.');
  }
  if (fetch === 'ACCESS_DENIED' || fetch === 'ACCESS_FORBIDDEN' || /unauthorized|forbidden|\(401\)|\(403\)/.test(cs)) {
    return S('Access blocked (401/403)', 'High',
      'Googlebot is refused access. Remove login or password protection from the page, or allow Googlebot in the firewall, CDN ' +
      '(e.g. Cloudflare bot rules) or security plugin.');
  }
  if (fetch === 'REDIRECT_ERROR' || /redirect error/.test(cs)) {
    return S('Redirect error', 'High',
      'The redirect is broken (loop, too long a chain, or an invalid target). Make the URL redirect once, directly to a working ' +
      'page, or serve the page itself with a 200.');
  }
  if (fetch === 'BLOCKED_4XX' || /4xx/.test(cs)) {
    return S('4xx error', 'High', 'The page returns a 4xx error to Googlebot. Fix the response code, or remove the URL from the sitemap if it is gone.');
  }

  // Sitemap hygiene: not problems with the page, but the sitemap should change.
  if (/page with redirect/.test(cs)) {
    return S('Redirect in sitemap', 'Low',
      'This URL redirects elsewhere, which is fine, but sitemaps should only list final URLs. Replace it in the sitemap (and in internal links) ' +
      'with the destination URL.');
  }
  if (/alternate page with proper canonical/.test(cs)) {
    return S('Canonicalised to another URL', 'Low',
      'Working as intended: this page points to a different canonical URL. Remove it from the sitemap, which should list only canonical URLs.',
      u ? 'Canonical: ' + u : '');
  }

  // Duplicates
  if (/google chose different canonical|not selected as canonical/.test(cs)) {
    return S('Google chose a different canonical', 'Medium',
      'Google treats this page as a duplicate of another URL and ignores its canonical tag. If this page should rank, make its content ' +
      'clearly different (title, H1, body) and link to it internally. If the other URL is the preferred one, 301-redirect or ' +
      'canonicalise this page to it and remove this one from the sitemap.',
      g ? 'Google picked: ' + g : '');
  }
  if (/duplicate without user-selected canonical/.test(cs)) {
    return S('Duplicate, no canonical tag', 'Medium',
      'Google sees this as a duplicate and the page has no canonical tag. Add a self-referencing canonical (or one pointing to the ' +
      'preferred version) and make the content distinct, or consolidate the duplicates.',
      g ? 'Google picked: ' + g : '');
  }

  // Not indexed for quality / discovery reasons
  if (/crawled - currently not indexed/.test(cs)) {
    return S('Crawled, not indexed', 'Medium',
      'Google read the page but decided it is not worth indexing (usually a quality or duplication signal). Improve the content ' +
      '(more depth, original information, a clear search intent, good title and H1), add internal links from strong related pages, ' +
      'merge or noindex thin, near-duplicate pages, then request indexing in GSC.',
      crawlAge !== null ? 'Last crawled ' + crawlAge + ' days ago.' : '');
  }
  if (/discovered - currently not indexed/.test(cs)) {
    return S('Discovered, not crawled yet', 'Medium',
      'Google knows the URL but has not crawled it yet. Add internal links from pages Google already crawls (navigation, hub/category ' +
      'pages, related posts), keep it in the sitemap, check the server responds quickly, then request indexing. Common for new pages ' +
      'and on large sites.');
  }
  if (/unknown to google/.test(cs)) {
    return S('Unknown to Google', 'Medium',
      'Google has never seen this URL. Resubmit the sitemap (Index Checker → Resubmit sitemap), add internal links to the page, ' +
      'then request indexing in GSC.');
  }

  if (indexed) {
    if (u && g && u !== g) {
      return S('Indexed, canonical mismatch', 'Low',
        'Indexed, but Google chose a different canonical than the page declares. Check the canonical tag is correct and consistent ' +
        'with internal links and the sitemap.', 'Google picked: ' + g);
    }
    if (/not submitted in sitemap/.test(cs) && r['In Sitemap'] === 'Yes') {
      return S('Indexed, sitemap not linked in GSC', 'Low',
        'Indexed, but Search Console does not associate it with a submitted sitemap. Resubmit the sitemap (Index Checker → Resubmit sitemap).');
    }
    if (crawlAge !== null && crawlAge > STALE_CRAWL_DAYS) {
      return S('Indexed, not crawled recently', 'Low',
        'Indexed, but Google has not crawled it for a long time, so changes are not being picked up. If the page matters, refresh the ' +
        'content and link to it from newer pages.', 'Last crawled ' + crawlAge + ' days ago.');
    }
    return S('Indexed', '', '');
  }

  return S('Not indexed', 'Medium', 'Open the GSC Link to see the details for this URL, fix the issue shown there, then request indexing.',
    r['Coverage State'] ? 'GSC says: ' + r['Coverage State'] : '');
}

/** Fills the Priority / Issue / Suggested Action columns of one row. */
function applySuggestion_(r) {
  const s = suggest_(r);
  if (!s) {
    r['Priority'] = r['Issue'] = r['Suggested Action'] = null;
    return;
  }
  let priority = s.priority, action = s.action;
  if (priority === 'High') {
    // These come from Google's last crawl, not the live page: the problem may already be fixed.
    const crawled = r['Last Crawl'] instanceof Date
      ? 'Google saw this on its last crawl (' + Utilities.formatDate(r['Last Crawl'], Session.getScriptTimeZone(), 'yyyy-MM-dd') + ')'
      : 'Google saw this on its last crawl';
    action += ' ' + crawled + '. If the live page is already fixed, open GSC Link → "Test live URL" to confirm, then "Request indexing"' +
      ' (and purge the page in your CDN cache, e.g. Cloudflare, if you use one).';
  }
  if (r['In Sitemap'] === 'No' && s.issue !== 'Indexed') {
    // URL was taken out of the sitemap: usually deliberate, so lower the priority.
    priority = priority ? 'Low' : '';
    action = 'No longer in the sitemap; ignore if it was removed on purpose. ' + action;
  }
  if (r['In Sitemap'] === 'No' && s.issue === 'Indexed') {
    r['Issue'] = 'Indexed, removed from sitemap';
    r['Priority'] = 'Low';
    r['Suggested Action'] = 'Still in Google but no longer in the sitemap. If the page was removed on purpose, 301-redirect it or ' +
      'return a 404/410; if not, add it back to the sitemap.';
    return;
  }
  r['Issue'] = s.issue;
  r['Priority'] = priority || null;
  r['Suggested Action'] = [action, s.detail].filter(Boolean).join(' ') || null;
}

/** "Action Plan" tab: every client's issues grouped, most urgent first. */
function writeActionPlan_(ss) {
  let sh = ss.getSheetByName(ACTION_PLAN);
  if (!sh) {
    const summary = ss.getSheetByName(CFG.SUMMARY);
    sh = ss.insertSheet(ACTION_PLAN, summary ? summary.getIndex() : 0);
  }
  sh.clear();
  const cols = ['Client', 'Priority', 'Issue', 'URLs', 'Example URL', 'What to do'];
  [150, 80, 250, 60, 380, 700].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.getRange('A1').setValue('Action plan').setFontWeight('bold').setFontSize(14);
  sh.getRange('A2').setValue('Issues found in the last check, grouped per client. Filter a client tab by the Issue column to see every URL.')
    .setFontStyle('italic').setFontColor('#808080');
  sh.getRange(4, 1, 1, cols.length).setValues([cols])
    .setFontWeight('bold').setFontColor('#FFFFFF').setBackground(COLORS.header);
  sh.setFrozenRows(4);

  const out = [];
  ss.getSheets().forEach(s => {
    const name = s.getName();
    if (!isClientSheet_(name)) return;
    const groups = {};
    readRows_(s).forEach(r => {
      applySuggestion_(r);
      if (!r['Priority']) return;
      const key = r['Priority'] + '|' + r['Issue'];
      if (!groups[key]) {
        const base = suggest_(r);
        groups[key] = { priority: r['Priority'], issue: r['Issue'], count: 0, example: r['URL'],
          action: r['In Sitemap'] === 'No' ? r['Suggested Action'] : base.action };
      }
      groups[key].count++;
    });
    Object.values(groups)
      .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || b.count - a.count)
      .forEach(g => out.push([
        '=HYPERLINK("#gid=' + s.getSheetId() + '","' + name.replace(/"/g, '""') + '")',
        g.priority, g.issue, g.count, g.example, g.action,
      ]));
  });
  if (!out.length) {
    sh.getRange(5, 1).setValue('No issues found. 🎉');
    return;
  }
  sh.getRange(5, 1, out.length, cols.length).setValues(out);
  sh.getRange(5, 6, out.length, 1).setWrap(true);
  sh.getRange(5, 1, out.length, cols.length).setVerticalAlignment('top');
  const pr = sh.getRange(5, 2, out.length, 1);
  const rule = (text, color) => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(text).setBackground(color).setRanges([pr]).build();
  sh.setConditionalFormatRules([rule('High', COLORS.red), rule('Medium', COLORS.yellow), rule('Low', COLORS.grey)]);
}


// ───────────────────────────── Stats & Slack ─────────────────────────────
function clientStats_(s) {
  const rows = readRows_(s);
  const live = rows.filter(r => r['In Sitemap'] === 'Yes');
  const issues = {};
  rows.forEach(r => {
    if (r['Priority'] === 'High' || r['Priority'] === 'Medium') {
      const k = r['Priority'] + '|' + r['Issue'];
      issues[k] = (issues[k] || 0) + 1;
    }
  });
  const top = Object.keys(issues)
    .sort((a, b) => PRIORITY_ORDER[a.split('|')[0]] - PRIORITY_ORDER[b.split('|')[0]] || issues[b] - issues[a])
    .slice(0, 2)
    .map(k => ({ priority: k.split('|')[0], issue: k.split('|')[1], count: issues[k] }));
  const b4 = s.getRange('B4').getValue();
  return {
    name: s.getName(),
    property: String(s.getRange('B2').getValue() || ''),
    urls: live.length,
    checked: live.filter(r => r['Verdict']).length,
    indexed: live.filter(r => r['Indexed?'] === 'Yes').length,
    notIndexed: live.filter(r => r['Indexed?'] === 'No').length,
    high: rows.filter(r => r['Priority'] === 'High').length,
    medium: rows.filter(r => r['Priority'] === 'Medium').length,
    errors: live.filter(r => r['Error']).length,
    removed: rows.length - live.length,
    submitted: b4 instanceof Date ? b4 : null,
    topIssues: top,
    rows: rows,
  };
}

function slackWebhook_() {
  return PropertiesService.getDocumentProperties().getProperty(SLACK_WEBHOOK_KEY);
}

function setSlackWebhook() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Slack webhook',
    'Paste the Slack Incoming Webhook URL (starts with https://hooks.slack.com/services/…).\n' +
    'See the tutorial, section "Weekly Slack summary", for how to get one.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const url = r.getResponseText().trim();
  if (!/^https:\/\/hooks\.slack\.com\//.test(url)) {
    ui.alert('That doesn\'t look like a Slack webhook URL. It should start with https://hooks.slack.com/');
    return;
  }
  const resp = postToSlack_(url, { text: ':wave: Index Checker is connected. The weekly index summary will be posted here.' });
  if (resp.getResponseCode() !== 200) {
    ui.alert('Slack rejected the test message (HTTP ' + resp.getResponseCode() + ': ' + resp.getContentText() + '). Check the URL.');
    return;
  }
  PropertiesService.getDocumentProperties().setProperty(SLACK_WEBHOOK_KEY, url);
  ui.alert('Connected! A test message was posted to the channel.\n\n' +
    'The summary is posted after each scheduled weekly run. Use "Schedule weekly run" if you haven\'t yet.');
}

function removeSlackWebhook() {
  PropertiesService.getDocumentProperties().deleteProperty(SLACK_WEBHOOK_KEY);
  SpreadsheetApp.getUi().alert('Slack summaries turned off.');
}

function sendSlackSummaryNow() {
  if (!slackWebhook_()) {
    SpreadsheetApp.getUi().alert('Set up Slack first: Index Checker → Slack: set up / change webhook.');
    return;
  }
  const raw = PropertiesService.getDocumentProperties().getProperty(LAST_SUMMARY_KEY);
  const resp = postSlackSummary_(SpreadsheetApp.getActive(), raw ? JSON.parse(raw) : { notes: {} });
  toast_(resp.getResponseCode() === 200 ? 'Summary posted to Slack.' : 'Slack error: ' + resp.getContentText(), 8);
}

function postToSlack_(url, payload) {
  return UrlFetchApp.fetch(url, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(payload), muteHttpExceptions: true,
  });
}

/** Splits lines into chunks that fit in one Slack text block (3,000 characters max). */
function chunkLines_(lines, max) {
  const out = [];
  let cur = '';
  lines.forEach(l => {
    if (cur && (cur + '\n' + l).length > max) { out.push(cur); cur = ''; }
    cur = cur ? cur + '\n' + l : l.slice(0, max);
  });
  if (cur) out.push(cur);
  return out.slice(0, 45);
}

/** Counts URLs that became indexed / dropped out of the index after `sinceMs`. */
function changesSince_(rows, sinceMs) {
  const after = (v) => v instanceof Date && v.getTime() > sinceMs;
  return {
    newly: rows.filter(r => after(r['Indexed On']) && r['Indexed?'] === 'Yes').length,
    lost: rows.filter(r => after(r['Dropped On']) && r['Indexed?'] === 'No').length,
  };
}

/** Direct link to one tab of this spreadsheet. */
function tabUrl_(ss, sheet) {
  const gid = sheet.getSheetId();
  return 'https://docs.google.com/spreadsheets/d/' + ss.getId() + '/edit?gid=' + gid + '#gid=' + gid;
}

/**
 * Posts the summary. "Since last week" compares with each client's most recent run
 * that is at least 6 days old (from the History tab), so the Monday post compares
 * with last Monday, and a summary sent by hand mid-week still covers about a week.
 */
function postSlackSummary_(ss, state) {
  const weekAgo = weekAgoRuns_(ss);
  const lines = [];

  ss.getSheets().forEach(s => {
    if (!isClientSheet_(s.getName())) return;
    const st = clientStats_(s);
    const note = (state.notes || {})[st.name];
    const url = tabUrl_(ss, s);   // "here" opens this client's own tab
    if (!st.checked) {
      lines.push('• *' + st.name + '*: not checked yet' + (note ? ' (' + note + ')' : '') + '. Check full report <' + url + '|here>');
      return;
    }
    const ch = changesSince_(st.rows, weekAgo[st.name] || Date.now() - 7 * 86400000);
    let line = st.notIndexed
      ? '• ' + st.notIndexed + (st.notIndexed === 1 ? ' link on *' + st.name + '* is' : ' links on *' + st.name + '* are') + ' not indexed'
      : '• All ' + st.indexed + ' links on *' + st.name + '* are indexed :white_check_mark:';
    line += ' (' + ch.newly + ' newly indexed since last week' + (ch.lost ? ', ' + ch.lost + ' dropped out' : '') + ')';
    line += '. Check full report <' + url + '|here>';
    if (note) line += '\n      :warning: ' + note;
    lines.push(line);
  });

  const title = '*Weekly index check · ' + Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'EEE d MMM yyyy') + '*';
  const fatal = state.fatal ? ':x: The run stopped early: ' + state.fatal : '';
  const parts = chunkLines_([title].concat(lines.length ? lines : ['No client tabs found.']).concat(fatal ? [fatal] : []), 2900);

  const resp = postToSlack_(slackWebhook_(), {
    text: parts.join('\n'),
    blocks: parts.map(t => ({ type: 'section', text: { type: 'mrkdwn', text: t } })),
  });
  return resp;
}


// ───────────────────────────── History (run-to-run comparison) ─────────────────────────────
const HISTORY_COLS = ['Run date', 'Client', 'URLs in sitemap', 'Indexed', 'Not indexed', '% Indexed',
                      'Newly indexed', 'Dropped from index', 'Compared with run of'];

function historySheet_(ss) {
  let sh = ss.getSheetByName(HISTORY);
  if (!sh) {
    sh = ss.insertSheet(HISTORY);
    sh.getRange(1, 1, 1, HISTORY_COLS.length).setValues([HISTORY_COLS])
      .setFontWeight('bold').setFontColor('#FFFFFF').setBackground(COLORS.header);
    [140, 150, 115, 80, 95, 90, 110, 130, 150].forEach((w, i) => sh.setColumnWidth(i + 1, w));
    sh.setFrozenRows(1);
  }
  return sh;
}

/** Latest History row per client: { date, newly, lost, prevDate }. */
function latestHistory_(ss) {
  const sh = ss.getSheetByName(HISTORY);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, HISTORY_COLS.length).getValues().forEach(r => {
    if (!(r[0] instanceof Date) || !r[1]) return;
    const name = String(r[1]);
    if (!out[name] || r[0] >= out[name].date) out[name] = { date: r[0], newly: r[6], lost: r[7], prevDate: r[8] };
  });
  return out;
}

/** Per client: time (ms) of the latest run that is at least 6 days old. */
function weekAgoRuns_(ss) {
  const sh = ss.getSheetByName(HISTORY);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  const limit = Date.now() - 6 * 86400000;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(r => {
    if (!(r[0] instanceof Date) || r[0].getTime() > limit) return;
    const name = String(r[1]);
    out[name] = Math.max(out[name] || 0, r[0].getTime());
  });
  return out;
}

/** After each completed check run: one History row per client, compared with that client's previous run. */
function recordHistory_(ss, names) {
  const prev = latestHistory_(ss);
  const sh = historySheet_(ss);
  const now = new Date();
  const out = [];
  names.forEach(name => {
    const s = ss.getSheetByName(name);
    if (!s) return;
    const st = clientStats_(s);
    if (!st.checked) return;
    const p = prev[name];
    const ch = p ? changesSince_(st.rows, p.date.getTime()) : null;
    out.push([now, name, st.urls, st.indexed, st.notIndexed, st.indexed / st.checked,
              ch ? ch.newly : '', ch ? ch.lost : '', p ? p.date : '']);
  });
  if (!out.length) return;
  const start = sh.getLastRow() + 1;
  sh.getRange(start, 1, out.length, HISTORY_COLS.length).setValues(out);
  sh.getRange(start, 1, out.length, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  sh.getRange(start, 6, out.length, 1).setNumberFormat('0%');
  sh.getRange(start, 9, out.length, 1).setNumberFormat('yyyy-mm-dd hh:mm');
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
