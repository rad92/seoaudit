# GSC Index Checker: setup tutorial

> **Don't want to install Python?** Use the Google Sheets version in [`google-sheets/`](google-sheets/README.md). It does the same thing, runs inside a Google Sheet and needs nothing installed.

This script checks whether every URL in your clients' sitemaps is indexed by Google. It uses the official **Google Search Console URL Inspection API**, so you get the same answer you'd see in Search Console's URL Inspection tool.

**How it works**

1. You keep one Excel workbook, `clients.xlsx`, with **one tab per client**.
2. On each tab you enter the client's sitemap URL and Search Console property.
3. When you run the script, it:
   - reads the sitemap (sitemap index files and `.gz` sitemaps work too),
   - lists every URL on that client's tab,
   - asks Google for each URL's index status and fills in the columns,
   - builds a **Summary** tab with the % of URLs indexed for each client.

When you run it again, new URLs from the sitemap are added. URLs that were removed from the sitemap are kept and marked `In Sitemap = No`. URLs checked in the last 7 days are skipped, which saves quota.

Setup takes about 20 minutes the first time.

---

## Step 1: Install Python

**Windows**
1. Go to <https://www.python.org/downloads/> and download the latest Python 3.
2. Run the installer. **On the first screen, tick "Add python.exe to PATH"**, then click *Install Now*.
3. Open **Command Prompt** (Start menu → type `cmd`) and check that it installed:
   ```
   python --version
   ```

**Mac**
1. Download it from <https://www.python.org/downloads/> and run the installer.
2. Open **Terminal** and check: `python3 --version`. On a Mac, type `python3` wherever this guide says `python`.

---

## Step 2: Create a Google Cloud project and turn on the API

1. Go to <https://console.cloud.google.com/> and sign in with your Google account.
2. Click the project picker at the top → **New Project**. Name it something like `index-checker` → **Create**. Make sure the new project is selected.
3. Go to **APIs & Services → Library**, search for **Google Search Console API**, open it and click **Enable**.

The API is free. You don't need to set up billing.

---

## Step 3: Create a service account and download its key

A service account is a robot Google account that the script signs in as.

1. Go to **IAM & Admin → Service Accounts** → **+ Create service account**.
2. Name it `index-checker` → **Create and continue**. Skip the optional roles → **Done**.
3. Click the new service account → **Keys** tab → **Add key → Create new key → JSON → Create**. A `.json` file downloads.
4. **Rename that file to `service-account.json`** and move it into the `index-checker` folder, next to `check_index.py`.
5. Copy the service account's **email address**. It looks like `index-checker@your-project.iam.gserviceaccount.com`. You'll need it in the next step.

> Keep this file private. Anyone who has it can read the Search Console data the service account can see. Don't email it or commit it to Git. The included `.gitignore` already keeps it out of Git.

> **"Key creation is disabled" error?** Some Google Workspace organisations block service account keys. Use a personal Gmail account for the Cloud project, or use the OAuth option in the [Alternative section](#alternative-sign-in-with-your-own-google-account-no-service-account) instead.

---

## Step 4: Give the service account access to each client in Search Console

Do this **once for each client property**:

1. Open <https://search.google.com/search-console> and select the client's property.
2. Go to **Settings → Users and permissions → Add user**.
3. Paste the service account email, set the permission to **Restricted**, then click **Add**. Read access is all the script needs. If you get permission errors later, change it to **Full**.

You need to be an **Owner** of the property to add users. If you only have Full access, ask the client or the property owner to add the email for you.

**Write down the property name exactly as Search Console shows it.** You'll type it into the spreadsheet:

| Property type in GSC | What to put in cell B2 |
|---|---|
| Domain property (shows just `crewhu.com`) | `sc-domain:crewhu.com` |
| URL-prefix property (shows `https://www.crewhu.com/`) | `https://www.crewhu.com/` (keep the trailing `/`) |

---

## Step 5: Install the script's libraries

Open Command Prompt or Terminal **in the `index-checker` folder**. On Windows, you can open the folder in File Explorer, type `cmd` in the address bar and press Enter. Then run:

```
pip install -r requirements.txt
```

(On a Mac: `pip3 install -r requirements.txt`)

---

## Step 6: Create the workbook and add your clients

```
python check_index.py --init
```

This creates `clients.xlsx` in the same folder. Open it in Excel:

1. Rename the tabs `Client 1` and `Client 2` to your client names. To add more clients, right-click a tab → **Move or Copy → Create a copy**.
2. On each client tab, fill in the blue cells:

| Cell | What to enter | Example |
|---|---|---|
| **B1** | Sitemap URL. You can list several, separated by commas | `https://www.crewhu.com/sitemap_index.xml` |
| **B2** | GSC property, exactly as in Step 4 | `sc-domain:crewhu.com` |
| **B3** | How many days to wait before re-checking a URL | `7` |

3. **Save and close Excel.** The script can't write to the file while Excel has it open.

Tabs whose names start with `_` or `#` are ignored. You can use them for notes.

---

## Step 7: Run it

```
python check_index.py
```

You'll see progress for each URL:

```
=== Crewhu ===
  Reading sitemap https://www.crewhu.com/sitemap_index.xml
    412 URLs
  412 URLs to inspect (property sc-domain:crewhu.com)
  [1/412] Yes https://www.crewhu.com/  Submitted and indexed
  [2/412] No  https://www.crewhu.com/blog/some-post  Crawled - currently not indexed
  ...
```

Each URL takes about a second, so 400 URLs take around 7 minutes. Progress is saved every 25 URLs, so if you stop it with `Ctrl+C` or it crashes, nothing is lost. Run it again and it continues where it stopped.

Open `clients.xlsx` when it finishes.

### Useful options

| Command | What it does |
|---|---|
| `python check_index.py --sheet "Crewhu"` | Check just one client. Repeat `--sheet` for more than one |
| `python check_index.py --sitemaps-only` | Only refresh the URL lists, without calling Google |
| `python check_index.py --force` | Re-check every URL, even ones checked recently |
| `python check_index.py --limit 200` | Inspect at most 200 URLs per client in this run |
| `python check_index.py --include-removed` | Also re-check URLs that are no longer in the sitemap |

---

## Step 8: Read the results

**Client tabs**

| Column | Meaning |
|---|---|
| **In Sitemap** | `No` (grey) = the URL used to be in the sitemap but isn't any more |
| **Indexed?** | `Yes` (green) = in Google's index. `No` (red) = not indexed |
| **Verdict** | Google's raw verdict: `PASS`, `NEUTRAL` (excluded), `FAIL` (error), `PARTIAL` |
| **Coverage State** | The reason, e.g. *Submitted and indexed*, *Crawled - currently not indexed*, *Discovered - currently not indexed*, *Excluded by 'noindex' tag*, *URL is unknown to Google* |
| **Last Crawl** | When Googlebot last crawled the page |
| **Page Fetch / Robots.txt** | Whether Google could fetch the page and whether robots.txt allows it |
| **Google vs User Canonical** | The canonical Google picked vs. the one the page declares. **Canonical Match = No** (yellow) is worth investigating |
| **Last Checked** | When this script last inspected the URL |
| **GSC Link** | Opens the URL's inspection report in Search Console |
| **Error** | Any problem inspecting this URL. It's re-tried on the next run |

Use the filter arrows on the header row, for example to show only `Indexed? = No`.

**Summary tab**: one row per client, with URLs in the sitemap, how many have been checked, how many are indexed, and **% indexed** (green ≥ 90%, yellow ≥ 60%, red below). Click a client name to jump to its tab.

---

## Google's limits

- **2,000 inspections per property per day**, and 600 per minute.
- For a site with more than 2,000 URLs, run the script on several days in a row. Each run picks up the URLs that haven't been checked yet, oldest first.
- When the daily quota runs out, the script stops that client, notes it on the Summary tab and moves on to the next client.

---

## Optional: run it automatically every week

**Windows (Task Scheduler)**
1. Start menu → **Task Scheduler** → **Create Basic Task**.
2. Name: `Index checker`. Trigger: **Weekly**, e.g. Monday 7:00.
3. Action: **Start a program**.
   - Program: `python`
   - Arguments: `check_index.py`
   - Start in: the full path of your `index-checker` folder, e.g. `C:\Users\you\index-checker`
4. Make sure `clients.xlsx` isn't open in Excel when it runs.

**Mac / Linux (cron)**: run `crontab -e` and add:
```
0 7 * * 1 cd /path/to/index-checker && /usr/bin/python3 check_index.py >> run.log 2>&1
```

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `No access to property 'sc-domain:...'` | B2 doesn't exactly match the property name in GSC, or the service account email wasn't added as a user on that property (Step 4) |
| `HTTP 400 ... not part of property` on a URL | The URL isn't inside the property. For example, the sitemap lists `http://` or non-`www` URLs but the property is `https://www.`. Use a Domain property (`sc-domain:`) to cover every variant |
| `Daily quota reached` | Normal on big sites. Run it again tomorrow and it continues |
| `Can't save clients.xlsx: it is probably open in Excel` | Close the file in Excel and press Enter |
| `Could not read sitemap` | Open the sitemap URL in your browser to check it works. Some sites block unknown bots; ask the client to allow it, or list child sitemaps directly in B1 |
| `'python' is not recognized` | Python isn't on PATH. Re-run the installer and tick "Add python.exe to PATH" |
| `No Google credentials found` | `service-account.json` isn't in the same folder as `check_index.py`, or has a different name |

---

## Alternative: sign in with your own Google account (no service account)

If you can't add a service account to your clients' properties, the script can sign in as **you** instead. It then sees every property your own Google account can see.

1. In Google Cloud (Step 2 project): **APIs & Services → OAuth consent screen**. Choose **External**, fill in the app name and your email. Under **Test users**, add your own Google account.
2. **APIs & Services → Credentials → + Create credentials → OAuth client ID → Desktop app → Create → Download JSON**.
3. Rename the file to `client_secret.json` and put it in the `index-checker` folder. **Don't** put a `service-account.json` there: if one exists, the script uses it instead.
4. Run `python check_index.py`. A browser window opens. Sign in and allow access. The script saves a `token.json`, so you don't have to sign in every time.

Note: while the OAuth app is in "Testing" mode, Google expires the sign-in after **7 days**, so you'll have to sign in again roughly weekly. If that happens, delete `token.json`. The service account method doesn't have this limit, so it's better for scheduled runs.
