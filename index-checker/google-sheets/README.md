# GSC Index Checker for Google Sheets: setup tutorial

This version runs entirely inside Google Sheets. There's **nothing to install** and **no service account**. It signs in as your own Google account, so it can check every client property you already have access to in Search Console.

**What you get**
- One tab per client. You enter the sitemap URL and Search Console property at the top of the tab.
- An **Index Checker** menu in the sheet. It reads each sitemap, lists every URL, and fills in whether Google has indexed it, plus the reason, last crawl date, canonicals and a link to the Search Console report.
- A **Summary** tab with the % of URLs indexed for each client.
- An optional automatic weekly run.

Setup takes about 15 minutes, once.

**Files in this folder**

| File | What it's for |
|---|---|
| `Index-Checker-Template.xlsx` | The workbook to upload to Google Drive |
| `Code.gs` | The script you paste into the sheet |
| `appsscript.json` | Script settings, including permission to read Search Console |

---

## Step 1: Upload the workbook and convert it to Google Sheets

1. Go to <https://drive.google.com> → **New → File upload** → choose `Index-Checker-Template.xlsx`.
2. Double-click the uploaded file to open it, then click **Open with Google Sheets**.
3. In the sheet: **File → Save as Google Sheets**. A new Google Sheets copy opens. **Use this copy from now on.** You can delete the `.xlsx` from Drive.
4. Rename it if you like, e.g. *Index Checker – Clients*.

---

## Step 2: Paste in the script

1. In the Google Sheet: **Extensions → Apps Script**. A new tab opens with a file called `Code.gs`.
2. At the top left, click **Untitled project** and rename it to `Index Checker`.
3. In `Code.gs`, **delete everything** that's there and paste in the full contents of `Code.gs` from this folder.
4. Click the **gear icon (Project Settings)** on the left. Tick **"Show 'appsscript.json' manifest file in editor"**.
5. Go back to the **Editor** (`< >` icon on the left). Open `appsscript.json`, **delete everything** and paste in the contents of `appsscript.json` from this folder.
   - The `timeZone` line sets when the weekly run happens. It's set to US Eastern (`America/New_York`). Change it if you're elsewhere, e.g. `Europe/London` or `America/Chicago`.
6. Click **Save** (the disk icon, or `Ctrl+S` / `Cmd+S`).

---

## Step 3: Create a Google Cloud project for the API

Google needs a "Cloud project" that has the Search Console API switched on before a script can call it. It's free, and you only do this once.

**3a. Create the project and turn on the API**
1. Go to <https://console.cloud.google.com/> and sign in **with the same Google account you use for Search Console**.
2. Click the project picker at the top → **New Project**. Name it `index-checker` → **Create**. Make sure the new project is selected at the top.
3. Go to **APIs & Services → Library**, search for **Google Search Console API**, open it and click **Enable**.

**3b. Set up the consent screen**
1. Go to **APIs & Services → OAuth consent screen**. You may see it called *Google Auth Platform*. Click **Get started**.
2. **App name:** `Index Checker`. **User support email:** your email → **Next**.
3. **Audience:**
   - Google Workspace (company) account, and only people in your company will use it: choose **Internal**.
   - Otherwise, e.g. a @gmail.com account: choose **External**.
4. **Contact email:** your email → **Next** → agree → **Create**.
5. **Only if you chose External:**
   - Go to **Audience** and click **Publish app** → **Confirm**. You don't need to submit anything for verification.
   - This is recommended because apps left in "Testing" mode make you sign in again every 7 days, which would break the weekly schedule.

**3c. Copy the project number**
1. Click the Google Cloud logo (top left) to go to the project dashboard.
2. Copy the **Project number**. It's all digits, e.g. `123456789012`. It's not the same as the Project ID.

---

## Step 4: Connect the script to that Cloud project

1. Back in the **Apps Script** tab, click the **gear icon (Project Settings)**.
2. Scroll to **Google Cloud Platform (GCP) Project** → **Change project**.
3. Paste the **project number** → **Set project**.

---

## Step 5: Add your clients

1. Go back to the Google Sheet and **reload the page**. After a few seconds an **Index Checker** menu appears to the right of *Help*.
2. Rename the tabs **Client 1** and **Client 2** to your client names. To add more clients, use **Index Checker → + Add client tab**, or right-click a tab → **Duplicate**.
3. On each client tab, fill in the blue cells:

| Cell | What to enter | Example |
|---|---|---|
| **B1** | Sitemap URL. You can list several, separated by commas | `https://www.crewhu.com/sitemap_index.xml` |
| **B2** | Search Console property, **exactly** as it is in GSC | `sc-domain:crewhu.com` |
| **B3** | How many days before a URL is checked again | `7` |

**How to write B2:**

| What Search Console shows in its property list | What to put in B2 |
|---|---|
| Domain property: just `crewhu.com` | `sc-domain:crewhu.com` |
| URL-prefix property: `https://www.crewhu.com/` | `https://www.crewhu.com/` (keep the trailing `/`) |

Your Google account needs access to the property in Search Console. Any permission level works, including Restricted.

---

## Step 6: Authorise and run

1. Click **Index Checker → ▶ Check all clients**.
2. The first time, Google asks for permission:
   1. **Authorization required → Continue** → choose your Google account.
   2. You'll see **"Google hasn't verified this app"**. That's expected, because the app is your own script. Click **Advanced → Go to Index Checker (unsafe)**.
   3. Review the permissions and click **Allow**. The script asks to view and manage Search Console data (to check URLs and submit sitemaps), edit this spreadsheet, fetch sitemaps and run on a schedule.
3. **Click Index Checker → ▶ Check all clients again.** The first click only grants permission.

Progress messages appear in the bottom-right corner.

**Big sites:** Google stops any script after 6 minutes. When the checker gets close to that, it pauses and **continues by itself a minute later**, until it's done. You can close the sheet in the meantime. It checks roughly 1,000+ URLs per 6-minute run.

**Menu options**

| Menu item | What it does |
|---|---|
| ▶ Check all clients | Refreshes every client's URL list, then checks the URLs that are due |
| ▶ Check this tab only | The same, for just the tab you're on |
| ↻ Re-check everything | Ignores B3 and checks every URL again |
| Refresh URL lists only | Updates URLs from the sitemaps without checking with Google |
| ⇪ Resubmit sitemap: this tab | Submits this client's sitemap(s) to Google again and records the date ([details](#resubmitting-sitemaps)) |
| ⇪ Resubmit sitemaps: all clients | The same, for every client tab |
| + Add client tab | Creates a new client tab, ready to fill in |
| Schedule weekly run | Runs automatically every Monday between 7 and 8am |
| Slack: set up / change webhook | Connects a Slack channel for the weekly summary ([details](#weekly-slack-summary)) |
| Slack: send summary now | Posts the current summary to Slack straight away |
| Slack: turn off | Stops posting to Slack |
| ■ Stop a run in progress | Cancels a run. Results already saved stay in the sheet |

---

## Step 7: Read the results

**Client tabs**

| Column | Meaning |
|---|---|
| **In Sitemap** | `No` (grey) = the URL used to be in the sitemap but isn't any more |
| **Indexed?** | `Yes` (green) = in Google's index. `No` (red) = not indexed |
| **Priority** | `High` (red) = something is blocking indexing, fix it first. `Medium` (yellow) = not indexed, needs work. `Low` (grey) = housekeeping |
| **Issue** | A short name for the problem, e.g. *Noindex tag*, *Crawled, not indexed*, *Redirect in sitemap* |
| **Suggested Action** | What to do about it (see [Suggested actions](#suggested-actions)) |
| **Notes** | Your own notes, e.g. "Rewrote intro 12/8". **Kept between runs** and moves with its URL |
| **Verdict** | Google's raw verdict: `PASS`, `NEUTRAL` (excluded), `FAIL` (error), `PARTIAL` |
| **Coverage State** | The reason, e.g. *Submitted and indexed*, *Crawled - currently not indexed*, *Discovered - currently not indexed*, *Excluded by 'noindex' tag*, *URL is unknown to Google* |
| **Last Crawl** | When Googlebot last crawled the page |
| **Page Fetch / Robots.txt** | Whether Google could fetch the page and whether robots.txt allows it |
| **Google vs User Canonical** | The canonical Google picked vs. the one the page declares. **Canonical Match = No** (yellow) is worth investigating |
| **Last Checked** | When the checker last inspected this URL |
| **GSC Link** | Opens this URL's inspection report in Search Console |
| **Error** | A problem with this one URL. It's tried again on the next run |

Use **Data → Create a filter**, or the filter icons already on the header row, to show only `Indexed? = No`.

**Action Plan tab:** each client's issues grouped into a to-do list, with High priority first, then by number of URLs. Each row shows the issue, how many URLs have it, an example URL and what to do.

**Summary tab:** one row per client, with URLs in the sitemap, how many have been checked, how many are indexed, and **% indexed** (green ≥ 90%, yellow ≥ 60%, red below), and the number of **High** and **Medium** priority URLs. Click a client's name to jump to its tab. The **Note** column shows problems such as no access or the daily quota being reached.

**Each time you run it again:**
- New sitemap URLs are added.
- Removed URLs are kept and marked `In Sitemap = No`.
- URLs checked within the last B3 days are skipped.
- URLs that had errors are tried again.

---

## Suggested actions

After each check, every URL gets a priority, an issue and a suggested action, based on what Google reports: coverage state, robots.txt, page fetch result, noindex, canonicals and last crawl date.

| Priority | Issue | Suggested action (short version) |
|---|---|---|
| High | Noindex tag / Noindex HTTP header | Remove the noindex if the page should rank; otherwise take it out of the sitemap |
| High | Blocked by robots.txt | Remove the Disallow rule, or take it out of the sitemap |
| High | 404 Not found / Soft 404 | Restore the page or 301-redirect it; remove it from the sitemap |
| High | Server error (5xx) / Access blocked (401/403) / Redirect error | Fix the server, firewall/CDN or redirect so Googlebot gets the page |
| Medium | Crawled, not indexed | Improve content quality and depth, add internal links, merge thin pages, then request indexing |
| Medium | Discovered, not crawled yet | Add internal links from crawled pages, check speed, then request indexing |
| Medium | Unknown to Google | Resubmit the sitemap, add internal links, request indexing |
| Medium | Google chose a different canonical / Duplicate, no canonical tag | Make the content distinct and fix canonicals, or consolidate. Shows which URL Google picked |
| Medium | Indexed but blocked by robots.txt | Unblock it, or allow crawling and use noindex |
| Medium | URL outside GSC property | The sitemap URL doesn't match the property (http/https, www) |
| Low | Redirect in sitemap / Canonicalised to another URL | Clean up the sitemap so it lists only final, canonical URLs |
| Low | Indexed, not crawled recently (180+ days) / canonical mismatch / sitemap not linked | Refresh or link the page, check canonicals, resubmit the sitemap |
| Low | Removed from sitemap | Usually deliberate. Ignore it, or redirect/404 pages that were deleted |

**A simple workflow**
1. Open the **Action Plan** tab and start with the **High** rows. These are technical blockers, usually quick fixes for a developer.
2. Then work through the **Medium** rows. These are mostly content and internal-linking work.
3. On the client tab, filter **Issue** to see every affected URL. Write what you did in **Notes**.
4. Use **Resubmit sitemap**, and **Request indexing** in GSC (via **GSC Link**) for the most important pages.
5. The next check shows whether they're now indexed.

The suggestions are refreshed every time the sheet is written, including **Refresh URL lists only**, so they work for URLs you checked before this update too.

> Don't add your own columns to the right of the table on a client tab: the script reorders rows, so they'd fall out of line. Use the **Notes** column instead.

---

## Weekly Slack summary

Every Monday the checker can run by itself and post a short summary to a Slack channel. Here's an example:

> **Weekly index check · Dec 14, 2026**
> 🚨 3 high-priority URLs need attention.
> 🟢 **OX**: 152/168 indexed (90%) (▲4) · 0 high · 12 medium
> &nbsp;&nbsp;&nbsp;&nbsp;Top: Crawled, not indexed (9), Discovered, not crawled yet (3)
> 🟡 **Durham Lane**: 61/90 indexed (68%) (▼2) · 3 high · 20 medium
> &nbsp;&nbsp;&nbsp;&nbsp;Top: Noindex tag (3), Crawled, not indexed (14)
> Open the sheet · Action Plan

▲/▼ shows the change in indexed URLs since the previous Slack summary.

### Step 1: Create a Slack webhook (about 3 minutes)

1. Go to <https://api.slack.com/apps> and sign in to your Slack workspace.
2. Click **Create New App → From scratch**.
   - **App name:** `Index Checker`
   - **Workspace:** your workspace
   - Click **Create App**.
3. In the left menu, click **Incoming Webhooks** and switch **Activate Incoming Webhooks** to **On**.
4. Scroll down and click **Add New Webhook to Workspace** (on newer Slack: **Add New Webhook**).
5. Choose the channel for the summary, e.g. `#seo-reports`, and click **Allow**.
6. Copy the **Webhook URL**. It looks like `https://hooks.slack.com/services/T000…/B000…/XXXX…`.

> If Slack says the app needs approval, your Slack workspace admin has to approve it first. This is common in company workspaces.
>
> Treat the webhook URL like a password: anyone who has it can post to that channel. It's stored in the script's private settings, not in a cell, so people you share the sheet with as viewers can't see it.

### Step 2: Connect it to the sheet
1. In the Google Sheet: **Index Checker → Slack: set up / change webhook**.
2. Paste the URL → **OK**. A test message ("Index Checker is connected") appears in the channel.

### Step 3: Turn on the weekly run
1. **Index Checker → Schedule weekly run (Mondays ~7am)**.
2. That's it. Every Monday between 7 and 8am the checker:
   - refreshes every client's URLs,
   - checks the ones that are due,
   - updates the Summary and Action Plan tabs,
   - posts the summary to Slack.

   Large sites continue in the background and post when they're finished.

**Good to know**
- **Time zone:** the time comes from the `timeZone` line in `appsscript.json`. If you change it, run **Schedule weekly run** again.
- **Manual runs:** *Check all clients* from the menu doesn't post to Slack. Use **Slack: send summary now** if you want to share a manual run.
- **If a run fails:** Google emails you, from Apps Script, about scheduled runs that fail. Problems with one client, like no access or the quota being reached, appear in the Slack message itself.

---

## Resubmitting sitemaps

When the checker finds pages that aren't indexed, use **Index Checker → ⇪ Resubmit sitemap: this tab**. You can also use **all clients** to do every tab at once. This submits the sitemap(s) in B1 to Search Console through the API. It's the same as clicking *Submit* in Search Console's **Sitemaps** report, and it prompts Google to read the sitemap again.

**Where the date is recorded**
- **Row 4 of the client tab:** *Sitemap last submitted*, with the date in B4 and the result in C4.
- **Summary tab:** a **Sitemap Submitted** column for each client.
- **`_Sitemap log` tab:** a history of every submission (date, client, property, sitemap, result). It's created automatically the first time you submit.

**Good to know**
- **Permission:** your Google account needs **Full** or **Owner** permission on the property. Restricted users can check index status but can't submit sitemaps.
- **It's a nudge, not a guarantee:** Google re-reads the sitemap, but it still decides which pages to index. Pages that are already in the sitemap and still *Crawled/Discovered – currently not indexed* usually need content or internal-link improvements too.
- **For your most important pages,** you can still click **GSC Link** in that row → **Request indexing** in Search Console by hand. That's about 10 per property per day.

**Updating from an earlier version?**
1. Replace `Code.gs` with the new version and save.
2. In `appsscript.json`, change `webmasters.readonly` to `webmasters` and save. Or paste this single line in place of everything in the file:
   ```
   {"timeZone":"America/New_York","dependencies":{},"exceptionLogging":"STACKDRIVER","runtimeVersion":"V8","oauthScopes":["https://www.googleapis.com/auth/spreadsheets","https://www.googleapis.com/auth/script.container.ui","https://www.googleapis.com/auth/script.external_request","https://www.googleapis.com/auth/script.scriptapp","https://www.googleapis.com/auth/webmasters"]}
   ```
3. Reload the sheet and use the new menu item. Google asks for permission once more, now to *"View and manage Search Console data"*. Click **Allow**.

Existing client tabs get row 4 filled in automatically the first time you submit.

---

## Limits

- **2,000 URL checks per property per day** (Google's limit). For a bigger site, run it on several days in a row and it continues with the URLs that haven't been checked yet. When the quota runs out, the Summary note says so.
- Apps Script allows about **90 minutes of scheduled run time per day** on a free Gmail account, more on Workspace. That's plenty for several thousand URLs a day.

---

## Troubleshooting

| Message | Fix |
|---|---|
| *"The Search Console API is not enabled for this script's Google Cloud project"* | Step 3a (enable the API) or Step 4 (connect the project number) is missing. Check both |
| *"No access to property ..."* (Summary note) | B2 doesn't exactly match Search Console (`sc-domain:` vs `https://`, `www` vs no `www`, trailing `/`), or your Google account isn't a user on that property |
| *HTTP 400 ... not part of this property* (Error column) | The sitemap URL isn't inside the property. For example, the sitemap uses `http://` or non-`www` URLs while the property is `https://www.`. Using the Domain property (`sc-domain:`) covers all variants |
| *Sitemap error: HTTP 403 / 404* (Summary note) | Open the sitemap in your browser to check it. Some sites block bots; ask the client to allow it, or list the child sitemaps directly in B1 |
| No **Index Checker** menu | Reload the sheet and wait a few seconds. Check that `Code.gs` is saved in Extensions → Apps Script |
| *"Exceeded maximum execution time"* in the Apps Script log | Harmless. The run continues automatically a minute later |
| The weekly run stopped working | Open the sheet and run **Check all clients** once by hand. If Google asks you to sign in again, do so. If this keeps happening every week, the consent screen is still in Testing mode (Step 3b, point 5) |
| *"Missing permission: ... change webmasters.readonly to webmasters"* (row 4) | Update `appsscript.json` as in [Resubmitting sitemaps](#resubmitting-sitemaps), save, reload the sheet and approve again |
| *"needs Full or Owner permission ... to submit sitemaps"* (row 4) | Ask the property owner to raise your Search Console permission to Full |
| Want to see what happened | Apps Script → **Executions** (list icon on the left) shows every run and any errors |
