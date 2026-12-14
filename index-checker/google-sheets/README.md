# GSC Index Checker for Google Sheets: complete setup guide

A Google Sheet that, **every Monday at 7:00 (CET/CEST)**:
1. reads each client's sitemap,
2. asks Google Search Console whether every URL is indexed,
3. suggests what to do about the URLs that aren't,
4. compares the results with last week,
5. posts a summary to Slack,
6. *(optional)* has Claude read the articles that aren't indexed and suggest content updates and internal links. See [AI content & internal-link suggestions](#ai-content--internal-link-suggestions).

The Slack summary looks like this:

> **Weekly index check · Mon 14 Dec 2026**
> • 12 links on **OX** are not indexed (5 newly indexed since last week). Check full report [here](#) *(opens that client's tab)*
> • 3 links on **DL** are not indexed (2 newly indexed since last week, 1 dropped out). Check full report [here](#)
> • All 40 links on **SR** are indexed ✅ (0 newly indexed since last week). Check full report [here](#)

There's nothing to install. Everything runs inside Google Sheets and Google's own servers.

**Files in this folder**

| File | What it's for |
|---|---|
| `Index-Checker-Template.xlsx` | The workbook to upload to Google Drive (only needed for a new sheet) |
| `Code.gs` | The script |
| `AI.gs` | Optional: the AI content & internal-link suggestions |
| `appsscript.json` | Script settings: permissions and time zone |

---

## Already set up? Update your existing sheet (5 minutes)

If your sheet already works and you just want the latest version:

1. **Replace the script:**
   1. In the sheet, go to **Extensions → Apps Script** and open `Code.gs`.
   2. Select everything (**Ctrl+A**), delete it, paste in the new `Code.gs` and **save** (**Ctrl+S**).
2. **Update the settings file:**
   1. Open `appsscript.json`, select everything, delete it and paste this single line:
      ```
      {"timeZone":"Europe/Berlin","dependencies":{},"exceptionLogging":"STACKDRIVER","runtimeVersion":"V8","oauthScopes":["https://www.googleapis.com/auth/spreadsheets","https://www.googleapis.com/auth/script.container.ui","https://www.googleapis.com/auth/script.external_request","https://www.googleapis.com/auth/script.scriptapp","https://www.googleapis.com/auth/webmasters"]}
      ```
   2. **Save.**
3. **Reload the Google Sheet** (browser refresh).
4. **Re-create the schedule:** **Index Checker → Schedule weekly run (Mondays 7:00 CET/CEST)**. This replaces the old schedule with one at 7:00 Berlin time.
5. **Optional:** set the sheet's time zone so dates in the sheet show in your local time. See [Step 7](#step-7-set-the-time-zone).
6. **Optional:** run **Index Checker → ▶ Check all clients** once now. This saves the starting point that next Monday's comparison is measured against.

That's it. Skip to [Step 10](#step-10-create-the-slack-webhook) if Slack isn't connected yet, or to [How the weekly comparison works](#how-the-weekly-comparison-works).

---

## Full setup from scratch

### Step 1: Upload the workbook to Google Drive
1. Go to <https://drive.google.com> → **New → File upload** → choose `Index-Checker-Template.xlsx`.
2. Double-click the file, then click **Open with Google Sheets** at the top.
3. **File → Save as Google Sheets**. A Google Sheets copy opens. **Use this copy from now on.** You can delete the `.xlsx`.
4. Give it a name, e.g. *Index Checker – Clients*.

### Step 2: Paste in the script
1. In the Google Sheet: **Extensions → Apps Script**. A new tab opens with a file called `Code.gs`.
2. At the top left, click **Untitled project** and rename it **Index Checker**.
3. In `Code.gs`: select everything (**Ctrl+A**), delete it, paste in the full contents of `Code.gs` from this folder.
4. **Save** (disk icon or **Ctrl+S**).

### Step 3: Paste in the settings file
1. In Apps Script, click the **gear icon ⚙ (Project Settings)** in the far-left bar.
2. Tick **"Show 'appsscript.json' manifest file in editor"**.
3. Click the **`< >` (Editor)** icon in the far-left bar. A file called **`appsscript.json`** is now in the file list.
4. Open it, select everything, delete it and paste in this single line:
   ```
   {"timeZone":"Europe/Berlin","dependencies":{},"exceptionLogging":"STACKDRIVER","runtimeVersion":"V8","oauthScopes":["https://www.googleapis.com/auth/spreadsheets","https://www.googleapis.com/auth/script.container.ui","https://www.googleapis.com/auth/script.external_request","https://www.googleapis.com/auth/script.scriptapp","https://www.googleapis.com/auth/webmasters"]}
   ```
5. **Save.**

> ⚠️ Check that the file is called **`appsscript.json`** (two "s"), and that you didn't create a new file yourself. A file such as `appscript.gs` won't work.
> To confirm, click the **ⓘ Overview** icon and scroll to **Project OAuth Scopes**. You should see *"View and manage Search Console data for your verified sites"*.

### Step 4: Create a Google Cloud project with the Search Console API

The script needs a free Google Cloud project with the Search Console API turned on. You don't need billing or a credit card.

**4a. Create the project**
1. Go to <https://console.cloud.google.com/>, signed in with **the same Google account you use for Search Console**.
2. First visit only: accept the Terms of Service.
3. Click the **project picker** at the top left → **New project**.
4. **Project name:** `index-checker`. Leave Organization/Location as they are → **Create**. Wait about 20 seconds.
5. Click the project picker again and **select `index-checker`**. The top bar must show it before you continue.

**4b. Turn on the API**
1. **☰ menu → APIs & Services → Library**.
2. Search for **Google Search Console API**, open it and click **Enable**.

**4c. Set up the consent screen**
1. **☰ menu → APIs & Services → OAuth consent screen**. It may open as *Google Auth Platform*. Click **Get started**.
2. **App name:** `Index Checker`. **User support email:** your email → **Next**.
3. **Audience:**
   - **Internal** if you're on a company Google Workspace account and only colleagues will use it.
   - Otherwise **External**.
   - Then **Next**.
4. **Contact email:** your email → **Next** → tick the agreement → **Continue** → **Create**.
5. **If you chose External:**
   1. In the left sidebar, go to **Audience** → **Publish app** → **Confirm**. The status changes to *In production*.
   2. You do **not** need to submit for verification.
   3. This step stops Google from asking you to sign in again every 7 days, which would break the Monday schedule.
6. Skip the *Clients* and *Data Access* sections. Apps Script doesn't need them.

**4d. Copy the project number**
1. Click the **Google Cloud logo** (top left). On the **Project info** card, copy the **Project number** (all digits, e.g. `482910374615`).
2. It's not the Project ID. If you can't see the card, go to **☰ → IAM & Admin → Settings**.

### Step 5: Link the script to the Cloud project
1. In Apps Script: **gear icon ⚙ (Project Settings)** → scroll to **Google Cloud Platform (GCP) Project** → **Change project**.
2. Paste the **project number** → **Set project**.

| If you see… | Fix |
|---|---|
| *"To change the project, set up your OAuth consent screen"* | Step 4c isn't finished |
| *"You do not have permission…"* | Apps Script and Cloud Console are signed in with different Google accounts |
| *"The project is not valid"* | You pasted the Project ID instead of the number |

### Step 6: Add your clients
1. Go back to the Google Sheet and **reload the page**. After a few seconds an **Index Checker** menu appears next to *Help*.
2. Rename the tabs **Client 1 / Client 2** to each client's **abbreviation**, e.g. `OX`, `DL`, `SR`. The tab name is the name used in the Slack message.
3. To add more clients, use **Index Checker → + Add client tab**.
4. On each client tab, fill in:

| Cell | What to enter | Example |
|---|---|---|
| **B1** | Sitemap URL. You can list several, separated by commas | `https://orbitalx.com/sitemap.xml` |
| **B2** | Search Console property, **exactly** as it appears in GSC | see the table below |
| **B3** | Days before a URL is checked again | `7` |

**How to write B2.** Look at the property list in Search Console (the dropdown at the top left):

| Search Console shows | Put in B2 |
|---|---|
| just the domain, e.g. `orbitalx.com` (Domain property) | `sc-domain:orbitalx.com` |
| a full address, e.g. `https://durhamlane.com/` (URL-prefix property) | `https://durhamlane.com/`, exactly as shown, trailing `/` included |

Never combine the two. `sc-domain:https://…` doesn't work.

Your Google account needs access to each property in Search Console. To *resubmit sitemaps*, it needs **Full** or **Owner** permission.

### Step 7: Set the time zone
The weekly run always fires at 7:00 **Berlin time (CET in winter, CEST in summer)**. That's set in the script itself.

So that dates *inside the sheet* also show in that time zone:
- In the Google Sheet: **File → Settings → General → Time zone** → choose **(GMT+01:00) Berlin**, or Amsterdam, Paris, Rome, etc. → **Save settings**.

### Step 8: Authorise the script and run the first check
1. **Index Checker → ▶ Check all clients**.
2. Google asks for permission:
   1. **Continue** → choose your Google account.
   2. If you see *"Google hasn't verified this app"*, click **Advanced → Go to Index Checker (unsafe)**. It's your own script, so this is safe.
   3. Click **Allow**.
3. Click **Index Checker → ▶ Check all clients** **again**. The first click only grants permission.
4. Watch the progress messages at the bottom right.
   - Big sites pause after about 5 minutes and **continue by themselves** a minute later. You can close the sheet.
5. When it's finished, look at:
   - each **client tab**: every URL with *Indexed?*, *Priority*, *Issue*, *Suggested Action*,
   - **Summary**: totals per client,
   - **Action Plan**: to-do list per client,
   - **History**: one row per client per run.

This first run is also the starting point that next week's "newly indexed" numbers are compared against.

### Step 9: The "full report" links
In Slack, every client's line ends with *"Check full report **here**"*. Each **here** opens **that client's own tab**: the OX line opens the OX tab, the DL line opens the DL tab, and so on. The links are built automatically, including for client tabs you add later, so there's nothing to set up.

### Step 10: Create the Slack webhook
A webhook is a private URL that lets the script post to one Slack channel.

1. Go to <https://api.slack.com/apps> and sign in to your Slack workspace.
2. **Create New App → From scratch**.
   - **App name:** `Index Checker`
   - **Pick a workspace:** your workspace → **Create App**.
3. In the left menu: **Incoming Webhooks** → switch **Activate Incoming Webhooks** **On**.
4. Scroll down → **Add New Webhook** (or *Add New Webhook to Workspace*).
5. Choose the channel, e.g. `#seo-reports`, and click **Allow**.
6. **Copy** the Webhook URL. It looks like `https://hooks.slack.com/services/T0…/B0…/xxxx`.

> In company workspaces, a Slack admin may need to approve the app first. Slack tells you if so.
> Keep the webhook URL private: anyone who has it can post to that channel.

### Step 11: Connect Slack to the sheet
1. In the Google Sheet: **Index Checker → Slack: set up / change webhook**.
2. Paste the webhook URL → **OK**.
3. A test message, *"Index Checker is connected…"*, appears in the Slack channel.

The URL is stored in the script's private settings, not in a cell.

### Step 12: Turn on the Monday schedule
1. **Index Checker → Schedule weekly run (Mondays 7:00 CET/CEST)**.
2. A confirmation appears: *"Scheduled: every Monday at 7:00 Europe/Berlin time…"*.

To check it: in Apps Script, click the **⏰ Triggers** icon in the far-left bar. You should see one trigger for `scheduledRun`, *Week timer, Every Monday, 7am to 8am*. Google starts it within about 15 minutes of 7:00.

### Step 13: Test the Slack summary
- **Index Checker → Slack: send summary now** posts the summary straight away, using the latest results in the sheet.
- You can use this command any time, e.g. after a manual check. Unlike the Monday run, it doesn't run a check first.

🎉 Setup is complete. From now on, every Monday at 7:00 CET/CEST:
1. The sheet checks every client.
2. It updates the Summary, Action Plan and History tabs.
3. It posts the summary to Slack.

---

## How the weekly comparison works

**On each client tab**, two date columns record changes for each URL:
- **Indexed On:** the check at which a URL changed from *not indexed* to *indexed*.
- **Dropped On:** the check at which an indexed URL fell out of Google's index.

**History tab:** after every completed check (the Monday run or **Check all clients**), one row per client is added:

| Run date | Client | URLs in sitemap | Indexed | Not indexed | % Indexed | Newly indexed | Dropped from index | Compared with run of |
|---|---|---|---|---|---|---|---|---|
| 2026-12-14 07:06 | OX | 168 | 156 | 12 | 93% | 5 | 0 | 2026-12-07 07:04 |

**Summary tab:** the latest comparison for each client appears in **Newly indexed** (green when above 0), **Dropped from index** (red when above 0) and **Compared with run of**.

**Slack:** "newly indexed since last week" counts the URLs that became indexed since that client's run from about a week ago, meaning the latest run that's at least 6 days old. So the Monday post compares with last Monday, and a summary sent by hand on a Wednesday also covers roughly a week.

> The first week has nothing to compare with, so the numbers show 0 or are empty. Real numbers start from the second run.

---

## Everyday use

### Menu reference

| Menu item | What it does |
|---|---|
| ▶ Check all clients | Refreshes every client's URL list and checks URLs that are due (no Slack post) |
| ▶ Check this tab only | The same for the tab you're on |
| ↻ Re-check everything (ignore B3) | Checks every URL again, even ones checked recently |
| Refresh URL lists only | Updates URLs from sitemaps and refreshes suggestions, without checking with Google |
| ⇪ Resubmit sitemap: this tab / all clients | Asks Google to re-read the sitemap. The date goes in row 4, on the Summary and in `_Sitemap log` |
| + Add client tab | New client tab, ready to fill in |
| Schedule weekly run (Mondays 7:00 CET/CEST) | Turns on the Monday run and Slack post. Run it again after updating the script |
| Remove weekly schedule | Turns the Monday run off |
| Slack: set up / change webhook | Connects or changes the Slack channel |
| **Slack: send summary now** | Posts the summary to Slack right away |
| Slack: turn off | Stops Slack posts. The Monday check still runs |
| ✎ AI: suggest content & links: this tab / all clients | Has Claude suggest content updates and internal links for not-indexed pages ([details](#ai-content--internal-link-suggestions)) |
| ✎ AI: check progress | Shows whether suggestions are still being generated |
| ✎ AI: set Claude API key | Saves or changes the Claude API key |
| ■ Stop a run in progress | Cancels a run. Results so far are kept |

### Client tab columns

| Column | Meaning |
|---|---|
| **URL / In Sitemap** | The page, and whether it's still in the sitemap (`No` = removed, grey) |
| **Indexed?** | `Yes` (green) / `No` (red) |
| **Priority** | `High` (red) = blocking indexing, fix first. `Medium` (yellow) = needs work. `Low` (grey) = housekeeping |
| **Issue / Suggested Action** | What's wrong and what to do (see below) |
| **Notes** | Your own notes. Kept between runs |
| **Verdict / Coverage State / Indexing State** | Google's raw answer, e.g. *Crawled - currently not indexed* |
| **Last Crawl / Crawled As / Page Fetch / Robots.txt** | Crawl details from Google |
| **Google / User Canonical / Canonical Match** | Which canonical Google chose vs. the page's own |
| **Last Checked** | When the checker last inspected the URL |
| **Indexed On / Dropped On** | When the URL became indexed / fell out of the index |
| **GSC Link** | Opens this URL's inspection report in Search Console (where you can click *Request indexing*) |
| **Error** | A problem checking this URL. Retried on the next run |

Don't add your own columns to the right of the table. Rows get re-ordered, so they'd fall out of line. Use **Notes** instead.

### Suggested actions

| Priority | Issue | What to do (short) |
|---|---|---|
| High | Noindex tag / Noindex HTTP header | Remove the noindex if the page should rank; otherwise remove it from the sitemap |
| High | Blocked by robots.txt | Remove the Disallow rule, or remove it from the sitemap |
| High | 404 / Soft 404 | Restore the page or 301-redirect it; remove it from the sitemap |
| High | Server error, Access blocked (401/403), Redirect error | Fix the server, firewall/CDN or redirect |
| Medium | Crawled, not indexed | Improve content quality, add internal links, merge thin pages, request indexing |
| Medium | Discovered, not crawled yet | Add internal links from crawled pages, check speed, request indexing |
| Medium | Unknown to Google | Resubmit the sitemap, add internal links, request indexing |
| Medium | Google chose a different canonical / Duplicate, no canonical | Make the content distinct, fix canonicals, or consolidate |
| Medium | URL outside GSC property | The sitemap URL doesn't match the property (http/https, www) |
| Low | Redirect in sitemap / Canonicalised to another URL | Keep only final, canonical URLs in the sitemap |
| Low | Indexed, not crawled recently / Removed from sitemap | Refresh or link the page; redirect or 404 pages that were deleted |

**Workflow:**
1. **Action Plan** tab → fix the **High** items first.
2. Then work through **Medium**.
3. Log what you did in **Notes**.
4. **Resubmit sitemap**, and use **GSC Link → Request indexing** for key pages.
5. The next Monday's Slack post shows how many got indexed.

---

## AI content & internal-link suggestions

For pages Google won't index because of **content or crawling** (not technical errors), the sheet can ask Claude, Anthropic's AI, to read each article and suggest:
- **Content updates:** what to add, rewrite, cut or merge, and why, tied to the article's own sections.
- **A better title and meta description.**
- **Internal links TO the page:** which of the client's *indexed* pages should link to it, with anchor text and where the link fits. This is the most effective way to get Google to recrawl a page.
- **Internal links FROM the page:** which indexed pages it should link out to.

**Which pages:** URLs in the sitemap with Indexed? = No and one of these issues:
- *Crawled, not indexed*
- *Discovered, not crawled yet*
- *Unknown to Google*
- *Google chose a different canonical*
- *Duplicate, no canonical*
- *Noindex tag / header*

404s, server errors, redirects and robots.txt blocks are skipped, because they need a technical fix first.

**Built-in checks:**
- Every suggested link is checked against the client's real list of indexed URLs. Links to pages that don't exist are dropped.
- Inbound suggestions are dropped if the source page already links to the article.
- If the live page still has `noindex` or a canonical pointing elsewhere, Claude says so first.
- An article is redone at most once every 30 days, so you don't pay twice for the same advice.

### What it costs
You pay Anthropic for usage. There's no subscription.
- **About $0.05–0.15 per article.** The sheet uses the Batch API, which is half price.
- **Default limit:** up to 15 articles per client per run.
- **Example:** 4 clients × 15 articles is at most about $5–9 in a week, and much less in later weeks, because only new or failed articles are sent again.
- To change the limits, edit `PER_CLIENT_LIMIT` and `REGENERATE_DAYS` at the top of `AI.gs`.

### Setup (about 10 minutes)
1. **Create a Claude API key:**
   1. Go to **https://console.anthropic.com** and sign up or sign in. This is a separate account from a claude.ai chat subscription.
   2. Go to **Settings → Billing** and add a payment method, or buy some credits (e.g. $10).
   3. Go to **Settings → API keys → Create key**, name it `Index Checker`, and copy the key (`sk-ant-…`). It is shown only once.
   4. Optional: under **Settings → Limits**, set a monthly spend limit.
2. **Add the AI script:**
   1. In the sheet, go to **Extensions → Apps Script**.
   2. Click **+** next to *Files* → **Script** and name it `AI`. Apps Script adds `.gs` itself.
   3. Delete the sample code, paste in the whole of `AI.gs`, and **save**.
3. **Update `Code.gs`:** replace it with the new version (it adds the menu items and the Monday hook), then save. `appsscript.json` doesn't change.
4. **Reload the sheet.** The **Index Checker** menu now has the **✎ AI** items.
5. **Index Checker → ✎ AI: set Claude API key:** paste the key and click **OK**.
   - The sheet tests the key with Anthropic before saving it.
   - It's stored in the script's private settings, not in a cell, so people you share the sheet with can't see it.
6. **Try it:**
   1. Open a client tab and use **Index Checker → ✎ AI: suggest content & links: this tab**.
   2. A **Content Suggestions** tab appears, with the rows marked *Generating…*.
   3. Results are filled in automatically, usually within 15–60 minutes. You can close the sheet in the meantime.
   4. **✎ AI: check progress** shows the status.

**Every Monday:** if a key is set, suggestions are queued automatically after the weekly check, for newly qualifying pages only. When they're ready, Slack gets a note: *"📝 Content & internal-link suggestions ready for 3 pages on OX. Check them here"*. To turn this off, set `AUTO_AFTER_WEEKLY_RUN: false` at the top of `AI.gs`.

### The Content Suggestions tab
| Column | Meaning |
|---|---|
| **Client** | Click to open that client's tab |
| **Status** | Dropdown: *To do → In progress → Done*. *Failed* rows are retried on the next run |
| **Live robots / Words** | What the live page says now, and its length |
| **Content score** | Claude's 1–10 rating for the page's search intent (red at 4 or below, yellow at 5–6) |
| **Why it may not be indexed** | The main problem, and the page's topic or intent |
| **Content updates** | Numbered, with priority: `[High] Section name: what to do` |
| **Title / Meta description suggestion** | Optional rewrites |
| **Add links TO this page (from)** | Which page to edit, the anchor text, and where the link goes |
| **Add links FROM this page (to)** | Links to add inside this article |
| **Notes** | Yours, kept between runs. The script also notes links it removed |

**Workflow:**
1. Add the inbound links first: they're quick, and they give Google a reason to recrawl.
2. Then make the content updates.
3. Set **Status = Done**.
4. Request indexing in Search Console.
5. The Monday check shows when the page gets indexed.

Treat the suggestions as a well-informed first draft. Check facts before publishing, and don't add statistics you can't source.

### If a row says Failed
- **"The site's firewall blocked the script"**:
  - Cloudflare, WP Engine or a security plugin rejected the request.
  - Allow requests whose user agent contains `Google-Apps-Script` in the firewall, or skip that client.
- **"Only N words could be read"**: the page builds its content with JavaScript, which the script can't run. That can also be a reason Google struggles with it.
- **"Claude request errored / expired"**: temporary. It's retried automatically on the next run.

---

## Limits
- **Google:** 2,000 URL checks per property per day. Bigger sites are finished over several runs, oldest checks first.
- **Apps Script:** each run is capped at 6 minutes, and the checker continues automatically. A free Gmail account gets about 90 minutes of scheduled run time per day, which is plenty.

---

## Troubleshooting

| Message / problem | Fix |
|---|---|
| *insufficient authentication scopes* / *missing permission* | `appsscript.json` isn't saved correctly (Step 3). Check *Overview → Project OAuth Scopes*. Then reload the sheet and approve again |
| *The Search Console API is not enabled…* | Step 4b (enable the API) or Step 5 (project number) is missing |
| *No access to property…* / *You do not own this site* | B2 doesn't exactly match Search Console (Step 6), or your account has no access to that property |
| *B2 "…" mixes two formats* | Use **either** `sc-domain:domain.com` **or** `https://domain.com/`, as shown in GSC |
| *URL outside GSC property* (Issue column) | The sitemap uses http/https or www differently from the property. A Domain property (`sc-domain:`) covers all variants |
| *needs Full or Owner permission to submit sitemaps* | Ask the property owner to raise your GSC permission |
| No Slack message on Monday | Apps Script → **⏰ Triggers**: check there's a `scheduledRun` trigger, or run *Schedule weekly run* again. Apps Script → **Executions** shows each run and any errors |
| Slack: *"invalid_token"* / *"no_service"* | The webhook was removed in Slack. Create a new one (Step 10) and run *Slack: set up / change webhook* |
| Monday run stopped working after a week | The consent screen is still in Testing mode (Step 4c, point 5). Publish it, then run *Check all clients* once by hand |
| No **Index Checker** menu | Reload the sheet and wait a few seconds |
