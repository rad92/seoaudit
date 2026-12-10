# SEO Audit: oneclicklca.com

**Audit date:** 2026-12-10
**Site:** https://oneclicklca.com/ (LCA, EPD and embodied-carbon software for construction and manufacturing; HubSpot CMS)
**Overall health:** 🟡 Needs work. The content library is strong and earns plenty of informational traffic, but almost none of it turns into rankings for buying-intent searches. The site also has several locale and duplication problems that split ranking signals.

> **How this audit was done.**
> 1. Four **Semrush exports** (generated 9–10 Dec 2026): Organic Positions US (2,474 keywords), Organic Positions NZ (51), Organic Pages US (462 URLs) and the Domain Overview trend for Jun–Dec 2026.
> 2. **Live HTML** fetched on 10 Dec 2026 for `/`, `/en-us/`, `www.`, `robots.txt`, `sitemap.xml` (1,427 URLs), the microclimate article, the EPD guide and the product-carbon-footprint page (both locale-less and `/en-us/` versions).
>
> Without GA4/GSC, all traffic numbers are **Semrush estimates**. Use them for direction and relative size. Items marked **Verify** need a crawler (Screaming Frog / Semrush Site Audit) or GSC to confirm.

---

## 0. Semrush snapshot (US database)

| Metric | Value | What it means |
|---|---|---|
| Organic keywords (top 100) | **2,474** (9 Dec) | Rose from ~1,700 (Jun–Aug) to a peak of **~3,417 in Oct**, then fell **−23% in the last 5 days** (3,213 on 4 Dec → 2,474). Investigate this first (see 1.1). |
| Est. organic traffic | **4.3K/month** | Volatile: 2.4K–7.6K over 6 months. It halved to ~2.5K for 1–14 Nov, then recovered. |
| Organic traffic value | $7.7K/month | Was $15–23K in Aug–Sep, so the *valuable* traffic fell much more than the visit count. |
| Paid search | **Effectively off since ~21 Aug** | ~1,100 paid visits/month disappeared (22 visits/month now, 1 keyword). |
| Position distribution | 1–3: **221** · 4–10: 288 · 11–20: **257** · 21–50: 905 · 51–100: 803 | 545 keywords sit in positions 4–20, which is the "striking distance" pool. |
| Intent (by traffic) | Informational **3,538** · Transactional 827 · Navigational 756 · **Commercial 64** | Commercial searches ("best LCA software", "EPD software" and so on) bring **~64 visits/month**. |
| Branded share | 71 branded keywords = **901 visits (21%)** | Healthy for an enterprise SaaS. Most traffic is non-branded but informational. |
| Traffic concentration | Top 10 URLs = **80%** of traffic. One article = **43%**. 341 of 462 ranking URLs get 0 visits. | Concentration risk: one ranking change on "what is a microclimate" can halve site traffic, as happened in early November. |
| Irrelevant keywords | **1,241 keywords (50%)** have nothing to do with LCA or the brand. 999 of them land on the homepage ("one potato two potato", "9anime one piece", "how to right-click on a laptop", "1clickfactory.com"…). | This is noise from the brand name, so it isn't a problem in itself. Filter it out of every keyword-count KPI or reports will mislead. |
| AI Overviews | Present on **~85%** of the keywords the site ranks for. 103 rankings are *inside* an AIO. | Informational CTR will keep shrinking. Prioritise commercial pages and AIO citation (see 3.6). |
| Subdomains | help. 269 kw / 231 visits · academy. 50 / 67 · community. 23 / 13 · careers. 5 / 0 | The Intercom help centre ranks for valuable glossary terms (BNG, gross floor area, biogenic carbon). |
| NZ database | 51 keywords, ~55 visits. Mostly help-centre articles + brand. | Only a sample. Pull UK, DE, FR, FI/SE and AU databases for a full international picture. |

**Top pages by est. traffic:**

| URL | Traffic | Top keyword |
|---|---|---|
| `/en/resources/articles/microclimate-modeling-what-is-it-and-why-is-it-important` | 1,856 (43%) | what is a microclimate (#9, 90.5K) |
| `/en-us/` | 732 | one click lca (#1) |
| `/en/resources/articles/guide-to-epds` | 246 | environmental product declaration (#7, 5.4K) |
| `/en/resources/articles/first-espr-working-plan` | 198 | ESPR working plan queries |
| `/` | 111 | oneclick (#2) |
| `/en-us/resources/articles/digital-product-passport-whats-a-dpp` | 89 | EU regulation 2024/1781 DPP |
| `academy.oneclicklca.com/` | 67 | lca academy |
| `/en-us/resources/articles/cbam-a-guide-to-carbon-border-adjustment-mechanism` | 65 | CBAM guidance |
| `help…/275901-life-cycle-stages` | 55 | life cycle stages (#1) |

---

## 1. Critical issues 🔴

### 1.1 Sudden 23% keyword drop in the last 5 days
Organic keywords went 3,213 → 3,173 → 3,069 → 2,952 → 2,817 → **2,474** between 4 and 9 Dec. This followed a steady climb from ~1,720 to ~3,400 in Sep–Oct, when keywords roughly doubled in two weeks (likely the EU-regulation content: ESPR, DPP, CBAM, CPR).
- **Action:** in Semrush, run Position Changes → *Lost* and *Declined* for 1–9 Dec and group them by URL. If they cluster on one folder (`/en-us/`, `/en-gb/` or `/en/`), the most likely cause is the ongoing locale migration (see 1.3). If they're spread across the site, check for a Google update.
- When you get GSC access, compare impressions for the same window. Semrush database recalibrations also cause step changes like this.

### 1.2 Buying-intent keywords don't rank, and the money pages aren't the ones ranking
The site ranks for thousands of "what is X" queries, but the product pages are almost invisible for "X software" queries:

| Keyword | Vol | KD | CPC | Best position | Ranking URL (wrong type) |
|---|---|---|---|---|---|
| lca software | 320 | 34 | $7.74 | **#11** | en-gb *article* `building-lca-software` (product page `lca-for-construction` is **#91**) |
| life cycle assessment software | 260 | 31 | $7.74 | #12 | homepage `/` |
| life cycle analysis software | 210 | 24 | $9.47 | #12 | article `lca-software` |
| software for lca | 260 | 33 | $7.74 | #6 | article (product page #62) |
| csrd reporting software | 480 | 18 | – | #32 | `/en-be/software/csrd-reporting-software` (duplicate of `/software/csrd-reporting-software`) |
| epd software | 110 | 11 | $11.69 | #1 | split across **7 URLs**, including tag pages and a help article |
| lca tool | 90 | – | – | #7 | article; homepage #38 |
| gabi software (competitor) | 140 | 11 | $9.05 | #9 | article |

Only **30 relevant commercial-intent keywords** rank in the top 10, and together they drive ~64 visits/month.

**Fix:**
- Rewrite product-page titles, H1s and intros to use the words buyers search for. "Product carbon footprint | One Click LCA" should become "Product Carbon Footprint Software (ISO 14067) | One Click LCA". `lca-for-construction` needs "LCA software" in its title, H1 and first paragraph.
- Add 400–800 words of crawlable copy to the product pages: what it does, standards covered (EN 15978, ISO 21930, EN 15804+A2), integrations, an FAQ and proof (customer logos, G2 rating).
- From every "what is LCA / EPD / embodied carbon" article, add a contextual link with commercial anchor text ("LCA software for construction", "EPD generator") to the matching product page. Right now product pages are reached almost only through the mega-menu.
- Build a proper comparison/alternatives hub. "lca software competitors sphera simapro ecochain" (590 vol, KD 9) has **5 of your URLs competing**, the best at #7.

### 1.3 Locale and URL architecture splits signals (cannibalization by duplication)
The site is part-way through a locale consolidation, which creates several problems at once:
- **Three English "homes":** `/` (canonical, hreflang `en`), `/en-us/` (self-canonical, hreflang `en-us`) and `/en/` (where the articles live). Product pages are locale-less (`/software/...`) but articles are under `/en/`, so the "English" locale is defined differently by section.
- **Legacy `/en-us/` URLs now redirect.** Verified: `/en-us/resources/articles/guide-to-epds` → `/en/...` and `/en-us/software/manufacturing/product-carbon-footprint` → `/software/...`. Semrush still shows **175 keywords / 1,055 visits on `/en-us/` URLs**, so these signals are being moved right now, which fits the timing of 1.1.
  - The `/en-us/` homepage still links internally to `/en-us/...` URLs (12 links), so those links go through redirects. **Verify** with a crawl and update the links to their final URLs.
  - **Verify** that the redirects are 301s (not 302s) and single-hop.
- **30 locale folders in the sitemap**, many with 1–5 URLs and inconsistent codes: `sv` + `sv-se`, `no` + `no-no`, `fr` + `fr-fr`, `de` + `de-de`, `zh` + `zh-cn`, plus `en-ee`, `en-se`, `en-de`, `en-nl`, `en-be`, `en-ae`, `en-sg`, `en-in`, `en-au`. These are thin, orphan-prone locale stubs. Pick one code per market. 301 the strays to the main locale, or noindex them if they're event or campaign pages.
- **89 article slugs exist in both `/en/` and `/en-gb/`.** They're hreflang-paired, which is correct, but the en-gb versions rank in the US: `en-gb/how-to-read-epd` is #11 for "environmental product declaration" and `en-gb/building-lca-software` is #11 for "lca software". Google is ignoring the pairing where the content differs. Either make en-gb a true variant with the same intent, or don't pair different articles.
- **No `x-default`** hreflang anywhere. Add `<link rel="alternate" hreflang="x-default" href="https://oneclicklca.com/">` to the homepage set and the equivalent on every page.
- **Duplicate product pages:** `/software/csrd-reporting-software` and `/en-be/software/csrd-reporting-software` both rank (#8/#12 vs #32/#39). Canonicalise or 301 the en-be copy.

### 1.4 Homepage `/en-us/` meta description has a typo
The live meta description and og:description read **"he leading sustainability platform across industries. Contact us and book a demo."** The "T" is missing. This is the page that ranks #1 for "one click lca", "oneclick lca" and "oneclicklca", so every branded searcher in the US sees it. The title, "The leading sustainability platform across industries | One Click LCA", also has no keyword. The root `/` title is better: "One Click LCA | Life cycle assessment software & EPD platform".

---

## 2. Keyword cannibalization 🟡

180 keywords have 2 or more of your URLs ranking. The ones that matter:

| Cluster | Competing URLs (US position) | Recommendation |
|---|---|---|
| **What is an EPD** (environmental product declaration 5.4K, what is epd 590, define epd 320, what does epd stand for 390, meaning of epd 170, epd format 110) | `guide-to-epds` (#1–7), `what-are-environmental-product-declarations` (#59–82), `what-is-an-epd-understanding-environmental-product-declarations` (#87–94), `how-to-read-epd` (#11–92), `epd-types-and-their-uses`, help `275896-what-is-an-epd`, help `275782-what-is-an-environmental-product-declaration` | Make **`guide-to-epds` the pillar**. 301 the two "what is an EPD" articles into it and merge their unique content. Keep `how-to-read-epd` and `epd-types` but re-angle them to those specific intents and link them to the pillar. On the two help articles, add a short answer plus a link to the pillar. |
| **CBAM** (cbam 1.9K, cbam regulation 260, eu cbam 320) | `cbam-a-guide-to-carbon-border-adjustment-mechanism` (#6–12), `european-carbon-border-adjustment-mechanism` (#5–69), plus 2 UK-CBAM articles | Merge `european-carbon-border-adjustment-mechanism` into the guide and 301 it. Keep the UK articles but interlink them. |
| **LCA definition** (life cycle assessment 4.4K, lca life cycle 590, lifecycle assessment 390, lca assessment 390) | `life-cycle-assessment-for-green-building-experts` (#2–9), `life-cycle-assessment-examples-and-lca-defined` (#13–33) | Pick one pillar for "life cycle assessment" and re-angle the other to "LCA examples". It already ranks #1 for "life cycle analysis example". |
| **LCA software** (see 1.2) | `lca-software`, `en-gb/building-lca-software`, `inventory-vs-plug-and-play-lca-software`, `how-to-choose-construction-lca-tool`, `compare-leading-lca-epd-tools-*`, `the-future-of-lca-now-that-simapro…`, homepage, `lca-for-construction` | One commercial "best LCA software" comparison page, with product pages owning the "[X] software" keywords. Articles link up to them. |
| **EPD software** (110, CPC $11.69) | 7 URLs incl. `/tag/epd`, `/case-studies/tag/epd`, `luminaires-epd-generator`, `top-epd-software-overview`, `epd-journey…` | Make the **EPD Generator** product page the target. Noindex the tag pages. |
| **Net zero building** (what is a net zero building 590) | community thread #7 outranks article `designing-net-zero-carbon-buildings` #33 | Refresh the article and link to it from the community thread. |
| **CalGREEN** (cal green 720, calgreen 590) | article #1/#6/#23, product page #5/#59, help #53/#67 | The intent split is mostly OK: article for "what is CalGREEN", product page for the tool. Make sure the article links to the CalGREEN tool page with a clear CTA. |
| **Brand** (one click lca 480) | `/en-us/` #1, academy #3, about-us #4, `lca-for-construction` #6, `www.` #10, `/` (sitelinks) | Normal for a brand query. `www.` 301s to `/` (verified), so Semrush is showing an old entry. |
| **Embodied carbon** (what is embodied carbon 1.9K, embodied carbon 880, CPC $11–15) | `en/embodied-carbon-vs-operational-carbon` #14 (traffic −26), plus a `/en-us/` copy (−27) | Make one definitive "What is embodied carbon" pillar (see Quick Wins). |

---

## 3. Content & keywords

### 3.1 Striking-distance opportunities (positions 4–20, relevant, sorted by volume)

| Keyword | Pos | Vol | KD | CPC | URL | Note |
|---|---|---|---|---|---|---|
| what is a microclimate | 9 | **90,500** | 34 | – | microclimate article | Moving into the top 3 could roughly double or triple site traffic |
| bng / meaning of bng / b n g | 8–12 | 6.6K / 2.4K / 1.9K | 20–57 | – | help article BNG | UK biodiversity net gain; build a main-site guide |
| environmental product declaration | 7 | 5,400 | 47 | $3.12 | guide-to-epds | Consolidate the cluster (section 2) |
| life cycle assessment | 4 | 4,400 | 45 | $3.13 | lca-for-green-building-experts | Core category term |
| gross floor area | 9 | 4,400 | **8** | $6.56 | help article | Low KD, high CPC |
| microclimate | 6 | 3,600 | 56 | – | microclimate article | |
| **what is embodied carbon** | 14 | 1,900 | 34 | **$14.99** | embodied-vs-operational | Core buyer topic |
| cbam | 12 | 1,900 | 65 | $3.00 | cbam guide | Merge duplicates |
| mep in construction / what is mep… | 10 / 14 | 1,300 / 1,300 | 28–33 | $3.48 | reducing-mep-construction-carbon | Add a definition section |
| building zero / net zero building | 4 / 7 | 1,300 / 590 | 12–21 | $4.53 | en-gb net-zero article | |
| living building challenge | 6 | 1,000 | **7** | $8.27 | certifications/LBC | Low KD |
| qflow | 18 | 1,000 | 31 | $17.20 | help article | Integration page opportunity |
| embodied carbon | 14 | 880 | 32 | $11.15 | embodied-vs-operational | |
| low carbon materials | 10 | 880 | 22 | – | how-to-select-sustainable-materials | |
| l.c.a meaning / lca assessment | 12–13 | 720 / 390 | 31–48 | – | lca-examples | |
| csrd reporting requirements | 19 | 720 | 45 | $4.15 | 7-steps-to-csrd | |
| cal green | 6 | 720 | 39 | $2.78 | calgreen guide | |
| biogenic meaning / definition | 9–16 | 480 / 480 | 35–38 | – | help biogenic-carbon | |
| cpc code | 9 (was 5) | 480 | 34 | $6.69 | help article | Declining |

The full list is in the spreadsheet, tab "Striking Distance".

### 3.2 The microclimate article: the biggest single lever and the biggest risk
- It ranks #9 for a **90.5K/month** query, plus #4–11 for "microclimate", "micro climate", "microclimates", "microclimate definition" and "meaning of microclimate".
- On-page problems found in the live HTML:
  - The **body sections are all H3s** ("What is a microclimate?", "Urban heat island effect"…), while the **only H2s are template boilerplate** ("Carbon Experts Newsletter", "Want to learn more?", "Keen to read more?"). Google sees the wrong outline. Make the body sections H2s and turn the boilerplate into non-heading elements. **Verify** whether this template is used on all articles; it probably is.
  - The title, "Microclimate modeling: what it is and why it matters", targets "modeling", but the search demand is for the *definition*.
  - The hero image is missing alt text.
- **Fix:** title "What Is a Microclimate? Definition, Examples & Modeling | One Click LCA". Put a 40–60-word definition directly under the H1 (snippet/AIO bait). Add an examples section (urban, coastal, garden, valley), a short "types of microclimates" list, a FAQ, and an original diagram. Keep the ENVI-met CTA for the urban-planning audience.
- **Risk:** 43% of traffic comes from a query that rarely produces a buyer. Report it separately from business KPIs.

### 3.3 Help centre ranks for glossary terms the main site should own
help.oneclicklca.com (Intercom) ranks for BNG (6.6K), gross floor area (4.4K), life cycle stages (#1), biogenic carbon, functional unit, CPC code and Qflow. Links earned by these pages strengthen the subdomain, and the pages rarely carry a demo CTA.
**Fix:** create a **Sustainability & LCA glossary** on the main domain (`/en/resources/glossary/...`) for the highest-value terms (embodied carbon, GWP, EPD, LCA stages A1–D, biogenic carbon, functional/declared unit, BNG, GFA). Then add a "Learn more" link from each help article to its glossary entry. Keep the help articles for product how-tos.

### 3.4 Pages losing traffic (refresh candidates)

| URL | Traffic | Change |
|---|---|---|
| `/en/resources/articles/designing-net-zero-carbon-buildings` | 12 | −38 |
| `/en-us/resources/articles/guide-to-epds` (now redirected) | 29 | −38 |
| `/en/resources/articles/ecodesign-in-practice-insulation-whole-life-carbon` | 17 | −30 |
| `/en-us/…/calgreen-a-comprehensive-guide-to-title-24-regulations` | 1 | −27 |
| `/en/resources/articles/embodied-carbon-vs-operational-carbon` | 23 | −26 |
| `/en-us/resources/on-demand-trainings` | 6 | −16 |
| `/en-us/…/cbam-a-guide-…` | 65 | −15 |

Several of these are `/en-us/` URLs losing traffic as they are redirected, which is expected. Check that the `/en/` targets are *gaining* the same keywords.

### 3.5 Content gaps (topics with no ranking page; check volumes in Semrush Keyword Gap)
- "embodied carbon calculator", "whole life carbon assessment", "EPD generator / how to create an EPD", "EPD cost"
- "LEED v5 embodied carbon", "BREEAM Mat 01", "EN 15978", "EN 15804+A2" (en 15978 ranks only #19, on a certifications page)
- Competitor and alternative pages: "[competitor] alternatives", "One Click LCA vs [competitor]". You already have `/compare-leading-lca-epd-tools-for-manufacturers-*` URLs, but they rank #45–69. Make them indexable, substantive and internally linked.
- Use Semrush **Keyword Gap** against the main LCA-software competitors in each market to size these.

### 3.5b New keyword targets (not ranking today), added 10 Dec 2026
Volumes are Google Ads monthly searches (US / UK) from DataForSEO, and KD is DataForSEO keyword difficulty (0–100). "Not ranking" means the keyword isn't in the Semrush US top 100. UK rankings weren't checked. The full list is in the spreadsheet tabs "New Keyword Targets" (63 keywords) and "Competitor Gap" (258 keywords where Ecochain, EC3/buildingtransparency.org or 2050 Materials rank in the top 30 and One Click LCA doesn't).

| Cluster | Keyword | US | UK | KD | CPC | Page / action |
|---|---|---|---|---|---|---|
| Commercial | carbon accounting software | 260 | 110 | 14 | $40 | New solution page |
| Commercial | life cycle costing / LCC analysis | 780 | 290 | 17 | $5 | Optimise existing life-cycle-costing product page |
| Commercial | lca certification | 320 | 40 | 18 | $9 | Academy certification landing page |
| Commercial | lca consultant / LCA services | 460 | 50 | 0–3 | $19–41 | Experts / partner services page |
| Commercial | whole building lca | 40 | 10 | 0 | $39 | WBLCA page (LEED v5, Buy Clean) |
| Competitors | ecoinvent | 590 | 390 | 4 | $5 | "ecoinvent data in One Click LCA" |
| Competitors | openlca | 480 | 260 | 10 | $18 | Comparison page |
| Competitors | simapro | 320 | 320 | 3 | $11 | SimaPro brand page on main site |
| Competitors | ec3 tool / tally lca / athena | 70 / 50 / 30 | – | 0–10 | $8–19 | Alternative pages |
| Standards | pas 2080 | 20 | **1,300** | 4 | – | Main-site guide (only the help article ranks, #10) |
| Standards | ghg protocol | 1,300 | 1,000 | 28 | $11 | Guide |
| Standards | iso 14040/44, 14067, 14025, 14064 | 170–320 each | 110–480 | 1–21 | $6–10 | Standards hub |
| Standards | tm65 / part z | 210 / 210 | 260 / 110 | 0 / 5 | – | UK regulation guides |
| Standards | csrd reporting / esrs e1 | 480 / 70 | 390 / 70 | 29 / 0 | $13 | CSRD cluster |
| Glossary | global warming potential | **9,900** | 1,600 | 27 | $6 | Glossary pillar |
| Glossary | cradle to grave / to cradle / to gate | **8,100** / 1,600 / 210 | 4,400 / 480 / 140 | 4 / 34 / 4 | – | Glossary pages |
| Glossary | life cycle impact assessment / life cycle inventory* | 33,100* / 12,100* | 4,400 / 5,400 | 24 / 33 | – | Glossary (*Ads groups variants, so verify in Semrush) |
| Glossary | biogenic | 2,400 | – | 1 | $18 | Main-site guide (2050 Materials #6) |
| Materials | sustainable building materials | 2,900 | 390 | 23 | $9 | Hub built on database data |
| Materials | low carbon steel / green steel | 2,400 / 1,000 | 880 / 390 | 13 / 5 | $5 | Steel decarbonisation guide |
| Materials | how to calculate a product carbon footprint | 6,600 | – | 63 | $7 | How-to guide linked to PCF software |
| Materials | decarbonization | 3,600 | 320 | 26 | $17 | Explainer |
| Materials | environmental impact of concrete (~15 variants) | 320 each | 70 | 27 | – | Concrete carbon guide |
| Certifications | leed v5 | 590 | 40 | 25 | $4 | Optimise existing /en-us/certifications/leed-v5 |
| Certifications | well building standard / fitwel | 880 / 590 | 320 / 110 | 10 / 0 | $3–5 | Certification pages |
| Certifications | declare label / health product declaration | 260 / 170 | – | 0 / 5 | $3–7 | EPD vs HPD vs Declare explainer |

**Head terms owned by competitors:** "lca" (33.1K, Ecochain #2), "epd" (22.2K, Ecochain #21), "what is lca / life cycle assessment" (1.6K each, Ecochain #3–4), "epd documents / how to get an EPD" (EC3 #2–12). The existing LCA and EPD pillars should target these head terms in their titles and H1s.

### 3.6 AI search (AIO / LLM visibility)
- 85% of ranked keywords show an AI Overview. Semrush's "LLM Prompts" column shows `/` (24 prompts), `/en/…/calgreen` (17), `guide-to-epds` (12) and `/en-us/` (7) being cited.
- Put concise definitions near the top of articles, use question H2s, add tables of standards and limits, and show named authors with credentials. The articles already carry author Person schema, which is good. Original data ("2026 Carbon Experts Report", database stats like "270,836+ datapoints") is what LLMs cite, so give each statistic its own linkable page or section.

---

## 4. On-page SEO

| Page | Issue | Fix |
|---|---|---|
| `/en-us/` | Meta description typo "he leading…". Title has no keyword. | Title: **One Click LCA \| LCA & EPD Software for Construction & Manufacturing**. Meta: **AI-powered life cycle assessment and EPD software. Calculate embodied carbon, create verified EPDs and comply with LEED, BREEAM, CalGREEN and EU rules. Book a demo.** |
| `/` and `/en-us/` | H1 "Do more LCAs and EPDs, faster" is fine for brand, but no H3s. The stat counters ("91 +", "268 800 +") are marked up as **H2s**. | Turn the stat numbers into `<p>`/`<span>`. Include "LCA software" in the H1 or a subheading. |
| `/software/manufacturing/product-carbon-footprint` | Title "Product carbon footprint \| One Click LCA". Meta 108 chars. og:image is the generic "Default feature image". | Title: **Product Carbon Footprint (PCF) Software – ISO 14067 \| One Click LCA**. Use a page-specific og:image. |
| Microclimate article | Heading hierarchy, title intent, missing alt text (see 3.2) | – |
| Articles (template) | Article schema `headline` includes " \| One Click LCA" | Use the clean H1 as `headline` |
| `guide-to-epds` | 1.03 MB HTML with an embedded YouTube iframe and Twitter widget | Use a lite-YouTube facade. Remove the Twitter widget. |

---

## 5. Technical SEO

### What's working ✅
- `www.` → non-www redirect works (verified). HTTPS works.
- Self-referencing canonicals on the pages checked. `og:` tags are present.
- robots.txt is clean (HubSpot defaults; it only blocks previews and preference pages).
- Articles have Article schema with Person author, datePublished and dateModified (recent: Nov 2026).
- Product pages output an Organization `@graph`.
- hreflang is reciprocal across `/`, `/en-us/`, `/en-gb/`, `de`, `es`, `fi`, `fr`, `it` and `sv` on the homepage set.
- All homepage images have alt text.

### Issues

| Priority | Issue | Detail | Fix |
|---|---|---|---|
| 🔴 | Locale architecture (1.3) | 3 English roots, 30 locale codes, redirects in flight, internal links still pointing at `/en-us/` | Write a locale map, consolidate the codes and update internal links |
| 🔴 | Malformed URL in sitemap | `/no-no/resources/case-studies/en-gb/resources/case-studies/decarbonising-aluminium-at-scale-…`, a relative-link bug in the HubSpot language mapping | Fix the translation link and remove it from the sitemap. Crawl for other `/xx/…/xx/` nested paths. |
| 🟡 | No `x-default` hreflang | – | Add it pointing to `/` (or a language selector) |
| 🟡 | robots.txt has no `Sitemap:` line | – | Add `Sitemap: https://oneclicklca.com/sitemap.xml` |
| 🟡 | One flat sitemap of 1,427 URLs | Includes `book-a-demo/*` landing pages, `/en-se/event/winter-sustainability-summit-2024/…`-style 2024 event pages and a handful of single-page locales | Split into sitemaps by type and locale. Exclude campaign landing pages and past events, or noindex them. |
| 🟡 | Missing schema on homepages | `/` has **no JSON-LD**. `/en-us/` has only VideoObject. | Add Organization (logo, sameAs: LinkedIn, G2, YouTube) + WebSite + **SoftwareApplication** (applicationCategory, offers, aggregateRating from G2 if you meet Google's review-snippet rules) |
| 🟡 | Tag pages indexed and ranking | `/en/resources/articles/tag/epd`, `/en/resources/case-studies/tag/epd` | Noindex tag pages, or turn the key ones into curated hubs |
| 🟡 | Heavy pages | 32–40 `<script>` and 18–40 stylesheets per page. HTML 180 KB (`/en-us/`), 320 KB (`/`), 560 KB (microclimate), **1 MB** (EPD guide). | Run PageSpeed Insights / CrUX on these templates. Defer HubSpot CTAs, use a lite-YouTube facade, combine module CSS. |
| 🟢 | Trailing-slash inconsistency | 52 sitemap URLs end with `/` (e.g. `life-cycle-assessment-examples-and-lca-defined/`, `leed-v4-1-epd-credits/`); the rest don't | Pick one form. 301 the other. |
| 🟢 | Encoded non-ASCII slugs | `fa%C3%A7ade`, `f%C3%BCr`, `yhteisty%C3%B6h%C3%B6n` | Fine for Google, but transliterate new slugs (facade, fur…) to keep them clean to share |
| 🟢 | Subdomain spread | help (Intercom), academy, community (Discourse), careers | Cross-link to main-site pillars. Make sure each subdomain has its own sitemap and canonical setup. |

---

## 6. Quick wins (do these first)

1. **Fix the `/en-us/` meta description typo and rewrite its title** (section 4). Takes 5 minutes and touches every US branded search.
2. **Rework the microclimate article**: H2 structure, a definition-first intro, a FAQ and a new title. It's #9 → top 3 on a 90.5K query. Biggest traffic lever on the site.
3. **Consolidate the EPD cluster into `guide-to-epds`** (301 two duplicate articles). Targets "environmental product declaration" #7 (5.4K) plus ~10 related queries.
4. **Refresh `life-cycle-assessment-for-green-building-experts`** for "life cycle assessment" (#4, 4.4K, KD 45) and **create an "embodied carbon" pillar** ("what is embodied carbon" #14, 1.9K, $15 CPC). These are the highest-value informational terms for actual buyers.
5. **Put "software" in product-page titles and H1s, and link to them from articles** with commercial anchors. "lca software" product page is #91 today.
6. **Technical housekeeping:** add the `Sitemap:` line to robots.txt, add x-default, fix the malformed `no-no` URL, noindex tag pages, 301 `/en-be/software/csrd-reporting-software`.

---

## 7. Flagged for external tools / pending access

| Check | Why not verified here | Tool |
|---|---|---|
| Cause of the 4–9 Dec keyword drop | Needs per-keyword history | Semrush Position Changes; GSC Performance (compare date ranges) |
| Index coverage, redirect status codes, crawl errors | Needs a crawler / GSC | Screaming Frog or Semrush Site Audit (crawl with hreflang + redirect-chain reports); GSC Pages report |
| Core Web Vitals | Needs field data | PageSpeed Insights / CrUX on `/`, `/en-us/`, an article and a product page |
| Backlink profile, toxic links, lost links during migration | No backlink export provided | Semrush Backlink Analytics + Referring Domains; check the top-linked `/en-us/` URLs redirect correctly |
| Other markets (UK, DE, FR, Nordics, AU) | Only US + NZ exports provided | Semrush Organic Positions per database |
| Competitor keyword gap | No competitor data provided | Semrush Keyword Gap |
| Conversions from organic | No GA4 | GA4 landing-page report filtered to organic, with demo-request events |
| Branded SERP / Knowledge Panel | – | Manual check; Semrush shows a Knowledge panel on brand queries |

---

## Sources
- Semrush: `oneclicklca.com-organic.Positions-us-20261209`, `…Positions-nz-20261209`, `…PagesV3-us-20261209`, `overview-trend-2026-12-10`
- Live fetches (10 Dec 2026): `/robots.txt`, `/sitemap.xml`, `/`, `/en-us/`, `https://www.oneclicklca.com/`, `/en/resources/articles/microclimate-modeling-what-is-it-and-why-is-it-important`, `/en-us/resources/articles/guide-to-epds`, `/software/manufacturing/product-carbon-footprint`, `/en-us/software/manufacturing/product-carbon-footprint`
- Supporting data: `oneclicklca-seo-audit.xlsx`
