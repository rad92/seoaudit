# Reddit Strategy & Operating System: OrbitalX (OX)

**Prepared:** 2026-12-10
**Companion workbook:** `orbitalx-reddit-ops.xlsx` (subreddit map, query targets, thread tracker, accounts, calendar, playbook, AI-answer check, KPIs)
**Builds on:** `orbitalx-seo-audit.md` (v3, 13 Oct 2026; on branch `claude/dazzling-knuth-wcm18y`), including its keyword clusters, competitor findings and linkable assets

---

## 0. The short version

The SEO audit's main finding is that **organic search brings OrbitalX almost no new business.** About 97% of Semrush-estimated traffic is the brand term "orbital x". No service page ranks in the top 50 for a non-brand keyword. OrbitalX isn't listed in any of the "best ABM agencies" / "best demand gen agencies UK" roundups that make up the shortlist searches.

Reddit can't fix the website, but it closes part of that gap faster than the website can. For SEO the value comes from three places, and **backlinks aren't one of them**: Reddit links are `nofollow`/`ugc`.

1. **Page-1 presence for agency-selection searches.** Buyers increasingly search "best ABM agency reddit", "is a demand gen agency worth it", "6sense vs Demandbase reddit" or "GTM engineering agency" because they want unfiltered opinions instead of agency-written roundups. Google puts Reddit threads in the top results and in "Discussions and forums" for these. A good, upvoted OrbitalX comment in a thread that already ranks puts OX on page 1 now, while the service pages are still at #25–85.
2. **AI answer visibility.** ChatGPT, Perplexity and Google AI Overviews / AI Mode lean heavily on Reddit for "which agency/tool should I use" and "X vs Y" questions. The audit shows OX content is already cited in AI Overviews and SearchGPT for some topics. Upvoted Reddit mentions build on that and tie **"OrbitalX" to "ABM agency for lean B2B teams"** as an entity. This also helps with the brand-confusion problem (OrbitX, Orbital Inc.; audit §6).
3. **Founder-led credibility and pipeline.** B2B marketing buyers on Reddit trust practitioners, not agencies. OX's founders and strategists answering ABM, demand gen, LinkedIn Ads, outbound and GTM-ops questions with specifics builds the reputation that turns into "we found you on Reddit" calls, branded search growth and podcast guests.

**The one rule that decides whether this works:** every OrbitalX person on Reddit is a real, named, **disclosed** practitioner who gives away real expertise. Reddit's marketing communities are hostile to agencies ("agencies are a scam" threads are common) and quick to spot astroturfing. A single exposed sockpuppet would undo the program and would end up in a thread that ranks for "OrbitalX reviews".

**Target outcome at 6 months:** 3–5 OX practitioners are recognized, upvoted contributors in r/B2BMarketing, r/marketing, r/PPC, r/SaaS and the RevOps/HubSpot/Salesforce communities. A thread with an OX comment or mention ranks on Google page 1 for at least 15 of the 40 tracked queries, and AI engines name OrbitalX for "ABM agency for lean B2B / SaaS teams" prompts, especially in the UK.

---

## 1. Ground rules (non-negotiable)

| # | Rule | Why |
|---|---|---|
| 1 | **Always disclose.** Use "I run / work at OrbitalX, an ABM agency" (or user flair) in any comment that touches OX, a competitor agency, tools OX resells or partners with, or the "should I hire an agency" question. | UK CMA/ASA (CAP Code) and US FTC rules on undisclosed commercial endorsements. The UK DMCC Act 2024 bans fake reviews and concealed incentivised reviews. Reddit and mods ban undisclosed vendor accounts. |
| 2 | **No sockpuppets, alts, bought or aged accounts, paid upvotes or "upvote this" requests** to staff, clients, partners or podcast guests. Don't use the Cebu team as an upvote pool. | Reddit content policy: spam and vote manipulation. It gets accounts suspended and domains banned site-wide. |
| 3 | **Never ask clients to post scripted praise or "recommend us" on Reddit.** You may mention that the team is active on Reddit and let clients speak in their own words. | Coordinated praise is detected and reads as astroturfing. Agencies get more scrutiny than vendors. |
| 4 | **Read each subreddit's rules before the first post there.** Log them in *Subreddit Map*. Use modmail before AMAs, surveys, reports, giveaways or anything with a link to a gated asset. | Mods decide, and rules change. |
| 5 | **No AI-written posts or comments.** This matters especially here: OX sells AI agents, and a comment that reads as AI-generated undercuts the brand. AI is fine for research only. | Many subs ban AI text, and marketing redditors are good at spotting it. |
| 6 | **Never trash competitor agencies or tools.** Be fair. Say when in-house, a freelancer or another agency fits better. | Fairness is what makes agency comments get upvoted on Reddit. |
| 7 | **No client names, data or screenshots without written approval.** Use anonymized numbers ("a Series B SaaS client"). The published case studies (Levanta, EngageTech, Bold Commerce, etc.) can be referenced. | Confidentiality, NDAs, GDPR |
| 8 | **Don't fish for leads in public.** No "DM me for a free audit". If someone asks for help, answer in the thread. If they DM you, that's fine. | Fastest way to get removed and labelled as spam |

**Rough ratio:** at least 9 out of 10 contributions per account have no OrbitalX mention. Treat it as a ceiling on promotion, not a quota to fill.

---

## 2. Where to show up (subreddit map)

OX's buyers are heads of marketing, CMOs and founders at lean B2B companies, especially SaaS and PE-backed portfolio companies, mostly UK with some US. Before posting, check each sub's current rules, size and activity and record them in the workbook. The notes below are starting assumptions.

| Tier | Subreddit | Who's there | How OX participates |
|---|---|---|---|
| **1: Core buyers** | r/B2BMarketing | B2B marketers, heads of marketing | ABM, demand gen, intent data, attribution, MQL vs pipeline debates. The best-fit sub. |
| 1 | r/marketing, r/DigitalMarketing | Broad marketers, many B2B | Strict on self-promotion (assume none). Value-only answers on B2B strategy, measurement, LinkedIn. Mention OX only if someone asks for agencies. |
| 1 | r/SaaS, r/startups | SaaS founders, early marketing hires | "How do I get pipeline with no marketing team?", "when should we hire an agency?". The "lean team" positioning fits directly. r/SaaS limits promotion to roughly one mention or three links per 60 days, disclosed (verify). |
| 1 | r/PPC, r/LinkedInAds (verify it exists and is active) | Paid media practitioners | LinkedIn Ads for B2B, Google Demand Gen vs Performance Max (OX's strongest ranking topic), ABM ad targeting |
| **2: GTM ops / tooling** | r/revops, r/salesops, r/hubspot, r/salesforce | RevOps, marketing ops | GTM engineering: lead routing, HubSpot↔Salesforce sync, enrichment, scoring. The audit calls "GTM engineering agency" open ground. |
| 2 | r/sales, r/coldemail, r/LeadGeneration (verify) | SDR leaders, outbound practitioners | Signal-based outbound, deliverability, AI SDR reality checks (ties to the "Fix Cold Outbound" microsite). r/LeadGeneration is spam-heavy, so be selective. |
| 2 | r/Clay, r/GTMengineering (verify existence and activity) | Clay users, GTM engineers | Enrichment and signal workflows. Rising and high-intent. |
| **3: Founders / UK / peers** | r/UKBusiness, r/ukstartups, r/smallbusiness (UK-relevant threads) | UK founders | "Recommend a B2B marketing agency in London/UK" threads. These are high-value and rare, so set an alert. |
| 3 | r/Entrepreneur | Founders | Weekly promotion threads only (verify) |
| 3 | r/agency, r/marketingagency (verify) | Agency owners | Peer credibility for founders and hiring. Low buyer value, but useful for podcast guests and partnerships. |
| 3 | r/privateequity | PE operators | Rare, careful contributions on portfolio-company marketing (the PE "Portfolio Pipeline" content). Professional tone only. |
| **Owned** | u/OrbitalX profile | — | Profile hub: bio "OrbitalX, the ABM & demand gen agency for lean B2B teams (London)", link, pinned posts (benchmark report, podcast). **Don't create r/OrbitalX**; an agency subreddit has no audience. |

---

## 3. SEO targeting: choosing threads by search value

Start from Google, not from Reddit's "new" feed. A thread that already ranks for an agency-selection query is worth more than ten new threads.

### 3.1 Build the "Reddit SERP" target list (monthly)
1. Take the audit's clusters (§4.1: ABM, demand gen, GTM engineering, AI agents, paid/owned) plus agency-selection modifiers: `best`, `agency`, `recommend`, `worth it`, `vs`, `in-house`, `cost`, `reviews`, `reddit`, `UK`.
2. Search each one on **google.co.uk** (the market that converts: 38% of clicks, 9.8% CTR) and google.com (incognito). Record any Reddit URL in the top 10 or "Discussions and forums". In Semrush (UK and US databases), filter Organic Positions for the SERP features "Discussions and forums" and "Reddit" to do this in bulk.
3. Also search each query **with "reddit" appended**. That's how many marketers search for agency and tool opinions.
4. Log each thread in *Query Targets* with rank, age, open/archived/locked, and whether OX or a competitor (strategicabm, Gripped, Directive, roundup sites) is mentioned.

The seed list of 40 queries is in the workbook, for example: `best abm agency`, `abm agency uk`, `demand gen agency reddit`, `is an abm agency worth it`, `abm agency vs in house`, `how much does abm cost`, `demand gen company`, `b2b marketing agency for saas`, `gtm engineering agency`, `what is gtm engineering`, `demand gen vs performance max`, `linkedin ads b2b worth it`, `6sense vs demandbase`, `best abm platform`, `account based marketing tools`, `ai sdr worth it`, `clay agency`, `hubspot salesforce lead routing`, `mql vs pipeline`, `orbitalx reviews`.

### 3.2 Act on what you find
| Situation | Action |
|---|---|
| Ranking thread, **open**, OX not mentioned, fits | Add a substantive, disclosed answer. Ranking threads get steady traffic, and later comments that are clearly better still earn upvotes. |
| Ranking "recommend an ABM / demand gen agency" thread | A disclosed, honest comment: what to look for in an agency, red flags, when not to hire one, and that OX is one option for lean B2B teams. This is the highest-value thread type. |
| Ranking thread with **inaccurate or negative** OX info, or OrbitX/Orbital confusion | A calm, factual, disclosed reply. Never argue. |
| Ranking thread is **archived/locked** | Note the question. Answer it in a new thread (if the sub allows) and on orbitalx.com: build the page the audit recommends (§2.9 pricing, `/compare/abm-agency-vs-in-house`). |
| Common question, but no Reddit thread ranks | A candidate for a new **discussion post**, e.g. "Lean B2B teams: what's actually generating pipeline for you in 2027?" |

### 3.3 Write comments that rank and get cited
- **Repeat the question's words in the first sentence** ("For ABM with a two-person marketing team, here's what actually works…"). This helps the comment match the query and get quoted.
- **Bring practitioner specifics**: numbers, frameworks, setups, budgets, tools, trade-offs. For example, which signals OX uses to prioritize accounts, typical LinkedIn ABM CPMs, how to route intent signals in HubSpot. Generic advice gets ignored.
- **Name things plainly.** Write "OrbitalX" as one word (audit §6: consistent spelling helps Google separate it from OrbitX and Orbital Inc.). Also name the frameworks OX owns, like **Marketing per Marketer (MPM)** and **DemandWEBS™**, but only where they actually help. Owned concepts that get repeated and upvoted are what AI engines pick up.
- **Compare honestly.** "In-house if you have budget for 3+ hires, a specialist ABM shop (e.g. strategicabm) if you just need strategy, a full-stack agency like OrbitalX (where I work) if you need strategy plus execution on a lean budget." Fair, multi-option answers are the ones that get upvoted and quoted by LLMs.
- **Links are optional and sparing.** Link only when it's the best resource. Prefer ungated guides that already rank (`account-based-marketing-tools`, `demand-gen-vs-performance-max`, `gtm-systems`), the podcast, or the benchmark report. **Never link a gated form.** Use clean URLs, since GA4 reports reddit.com referrals anyway.

### 3.4 AI-answer visibility (monthly check)
Run the same 15 prompts (in the workbook) in ChatGPT, Perplexity, Google AI Mode/Overviews and Gemini, with and without "in the UK". Examples: "Best ABM agency for a lean B2B SaaS team?", "OrbitalX reviews", "What is GTM engineering and who does it?" Log whether OrbitalX is named, how it's described, which competitors are named and **which Reddit threads are cited**. Cited threads are your top-priority threads to be present in.

### 3.5 Connect Reddit to the website roadmap
- Recurring questions become FAQ entries and H2s on `/services/abm`, `/services/demand-generation` and `/services/gtm-engineering`. This helps fix the audit's finding that the service pages are thin and copy the homepage (§1.4–1.5).
- "Agency vs in-house" and "what does ABM cost" threads → the audit's missing `/pricing` and `/compare/abm-agency-vs-in-house` pages (§2.9).
- Objections ("agencies don't understand our product", "ABM only works for enterprise") become content angles and sales talk tracks.
- Good discussions become podcast topics, and redditors who write strong answers become podcast guests.

---

## 4. Accounts & roles

### 4.1 Accounts
| Account | Owner | Purpose | Setup |
|---|---|---|---|
| **u/OrbitalX** (official) | Reddit lead | AMAs, report and podcast posts, official corrections | Brand profile: logo, bio "OrbitalX, the ABM & demand gen agency for lean B2B teams. London + Cebu.", link to orbitalx.com, pinned posts. Register in **Reddit Pro** (free) for keyword and trend monitoring. |
| **Founder accounts** (2–3) | Founders (e.g. Stuart, James, Joshua) | Strategic and buyer-level answers: hiring agencies, GTM strategy, MPM, lean-team pipeline. These matter most. | Real name or recognizable handle. Bio "Co-founder @ OrbitalX (ABM agency)". Use existing personal accounts with history if the person is comfortable disclosing. |
| **Specialist accounts** (2–3) | Paid media lead, GTM/RevOps engineer, AI agents / outbound lead | Tactical answers in r/PPC, r/revops, r/hubspot, r/salesforce, r/coldemail, r/Clay | Bio "<Role> @ OrbitalX". **Never shared, never bought.** |

New accounts need warming. Many subs filter low-karma and new accounts automatically. Weeks 3–6 are for genuine contributions with no OX mentions (§7).

### 4.2 Roles (RACI)
| Role | Who | Responsibilities | Time |
|---|---|---|---|
| **Reddit lead** (Responsible) | SEO / content marketer | Monitoring, triage, assigning threads, query-target list, rule tracking, reporting, mod relationships | 5–6 h/week |
| **Practitioners** (Responsible for replies) | Founders + specialists (§4.1) | Replies in their own voice, two or three a day when assigned | 1–2 h/week each |
| **Approver** (Accountable) | Managing director / founder | Signs off on original posts, AMAs, anything about pricing, clients or competitors | As needed |
| **Delivery lead** (Consulted) | Account director | Client confidentiality checks, and handling any client complaint | As needed |
| **Sales** (Informed) | New business | Gets warm leads (people who DM or mention Reddit), monthly buyer-question digest | Monthly |

### 4.3 Approval matrix
| Content type | Approval needed? |
|---|---|
| Helpful answer, no OX mention | No |
| Answer with a disclosed OX mention, within the playbook | No. The lead spot-checks weekly. |
| Pricing, client results, competitor comparison | Yes (Approver). Client data needs written client OK. |
| Reply to criticism of OX or of agencies generally | Lead reviews first. Escalate if it involves a client or a public dispute. |
| Original post, report post, AMA, giveaway | Yes, plus mod approval |

---

## 5. Monitoring & triage workflow

### 5.1 Listening stack
| Tool | What it watches | Cost |
|---|---|---|
| **Reddit Pro** | Mentions and trending topics | Free |
| **F5Bot** | Email alerts for keywords in Reddit posts and comments | Free |
| **Google Alerts** + `site:reddit.com` queries | Threads newly indexed by Google | Free |
| **Semrush** position tracking (UK + US) | Reddit URLs and "Discussions and forums" for the 40 target queries | Existing license |
| Paid listening (Syften, Brand24, etc.) | Faster alerts, sentiment | Optional |

**Keywords to monitor:** `orbitalx`, `orbital x`, `demandwebs` · competitor agencies `strategicabm`, `gripped`, `directive consulting`, plus roundup names that appear in threads · intent phrases `abm agency`, `demand gen agency`, `b2b marketing agency`, `recommend agency` + (`saas` OR `b2b` OR `uk` OR `london`), `gtm engineer`, `gtm engineering`, `lean marketing team`, `marketing team of one`, `no marketing team`, `pipeline` + `agency` · topics `6sense`, `demandbase`, `intent data`, `linkedin abm`, `demand gen vs pmax`, `ai sdr`, `clay` + `agency`, `marketing per marketer`.

### 5.2 Daily triage (15–20 min, Reddit lead)
1. Clear alerts. Log every relevant thread in *Thread Tracker*.
2. Label each one:
   - **P1, within 4 working hours (UK):** OX mentioned; someone asks for an ABM, demand gen or B2B agency recommendation; UK agency request; criticism of OX.
   - **P2, within 24 hours:** a question in a cluster where OX has deep expertise, or a thread on the *Query Targets* list.
   - **P3, optional:** general goodwill.
   - **Skip:** "agencies are scams" rants where any agency reply would be piled on. Upvote good answers and move on. Also skip off-topic threads.
3. Assign the best-fit practitioner: founders for strategy and "should I hire an agency" questions, specialists for tactical ones.
4. Practitioners reply and paste the comment link back into the tracker.
5. **US-hours coverage:** the Cebu team can triage US-timezone threads, but replies come from the named practitioners only.

### 5.3 Weekly (30 min) and monthly (2 h)
- **Weekly:** check scores and removals, answer follow-up replies, spot-check disclosures, pick 1–2 ranking threads to work, pass any warm DMs to sales.
- **Monthly:** re-run the SERP check (UK + US) and the AI-answer check, update KPIs, send the one-page report, send buyer questions to the content and podcast teams, re-check subreddit rules.

---

## 6. Response playbook

These are **frameworks, not templates**. Never paste the same text twice.

### 6.1 Comment frameworks
**A. Practitioner question, no agency asked** ("How do you run ABM with a team of two?")
> Direct answer → 2–4 specifics from real campaigns (signals, tiers, channels, budgets) → a trade-off or caveat. **No OX mention.** The profile bio does the work.

**B. "Recommend an agency" / "should I hire an agency?"**
> Disclosure up front ("Full disclosure: I co-founded OrbitalX, an ABM agency, so take this with that in mind.") → how to decide: in-house vs freelancer vs agency, and the budget thresholds → what to ask agencies and the red flags (vanity MQLs, long lock-in contracts, no pipeline reporting) → where OX fits ("lean B2B teams that want strategy and execution for about the cost of one hire") and where it doesn't → an offer to answer questions. Link only if asked.

**C. Tool or tactic comparison** ("6sense vs Demandbase", "Demand Gen vs PMax", "Clay vs Apollo")
> A neutral, expert comparison on the asker's criteria. Add disclosure if OX partners with or resells any of the tools. Link the OX guide only if it's the best comparison available (e.g. the Demand Gen vs PMax guide, already cited by Google's AI answers).

**D. Criticism of OX, or "agencies are a waste of money"**
> About OX: acknowledge, disclose, state one fact if it's genuinely wrong, offer to talk directly, and come back publicly with the outcome. Escalate (P1). About agencies in general: only reply if you can add something non-defensive ("Fair. Here's how to tell a good agency from a bad one, and when you shouldn't hire one at all"). Otherwise skip.

**E. Praise or mention of OX by a client**
> Thank them briefly with disclosure and add one useful insight. Don't pile on.

**F. Wrong facts or brand confusion** (OrbitX, Orbital Inc., old Smartlead app login)
> A neutral correction with disclosure: "OrbitalX (one word) is a B2B marketing agency. You may be thinking of OrbitX."

### 6.2 Original-post formats (mod-approved, at most one per sub per month)
| Format | Example | SEO/LLM value |
|---|---|---|
| **Data post** | "What we learned from pipeline data across 100+ lean B2B teams: channel mix, CPL vs pipeline, time-to-opportunity" (from the audit's proposed "State of B2B Pipeline for Lean Teams" report, §4.2) | Highest. Upvotes, press links, AI citations. |
| **AMA** | "We run ABM and demand gen for lean B2B teams and have built £300M+ of pipeline. Ask us anything about ABM on a small budget." Founders plus paid and GTM leads, in r/B2BMarketing or r/SaaS. | Brand awareness. A long-lived Q&A page that can rank for "orbitalx" and "abm agency" queries. |
| **Framework post** | Full write-up of **Marketing per Marketer (MPM)** in the post body, asking for critique | Ties an owned concept to OX. Can rank for the concept. |
| **Teardown / how-to** | "Our signal-based ABM stack for teams under 5 people (tools, costs, workflows)", "How we route intent signals in HubSpot" | Practitioner credibility, saves, AI citations |
| **Podcast-derived discussion** | A strong insight from a Do More With Less episode, posted as a question, with the episode linked at the end only if the sub allows | Discussion first. Brings in podcast listeners. |

### 6.3 Off-limits
Link-only comments · "DM me for a free audit/strategy call" · gated-asset links · posting the same message in several subs · editing upvoted comments to add links · arguing with mods · replying to every anti-agency rant · posting client results without written approval.

---

## 7. 90-day rollout

| Phase | Weeks | Goals | Key tasks | Exit criteria |
|---|---|---|---|---|
| **0. Setup** | 1–2 | Infrastructure | Pick practitioners, sign the ground rules, set up u/OrbitalX and Reddit Pro, F5Bot and alerts, build the workbook, record rules for every Tier 1–2 sub, baseline SERP (UK + US) and AI-answer checks, add "Reddit" to the contact form's "How did you hear about us?" field and to the CRM source picklist | Baseline in the KPI tab; every practitioner set up |
| **1. Listen & contribute** | 3–6 | Karma and recognition, **zero OX mentions** | Each practitioner writes 5–8 genuinely helpful comments a week (framework A). Lead logs top questions and objections. | ≥100 comment karma per practitioner in target subs, removal rate <10%, top-20 question list |
| **2. Helpful participation** | 7–10 | OX present where it fits | Add frameworks B–F. Work 2 ranking threads a week. Correct any brand confusion. Ask mods about an AMA and a data post. | ≥10 disclosed OX mentions with positive or neutral replies, no mod warnings, ≥3 target-query threads with an OX comment |
| **3. Owned moments** | 11–13 | Signature contributions | Publish the MPM framework post, run the AMA if approved, publish the data post if the report is ready, write the first monthly report. Feed buyer questions into the service-page rewrites (audit §1.4–1.5). | Post or AMA scores above sub median; first AI-answer gains logged |
| **Ongoing** | 14+ | Compound | Cadence in §5; a quarterly AMA or data post; tie-ins with podcast episodes | KPI targets (§8) |

---

## 8. Measurement

### 8.1 KPIs
| Layer | KPI | Source | 90-day target | 6-month target |
|---|---|---|---|---|
| **Activity** | Qualified comments a week (all practitioners) | Tracker | 20–30 | 30–40 |
| | Removal or mod-action rate | Tracker | <10% | <5% |
| **Reception** | Median comment score; % of comments with positive score | Tracker | ≥3; ≥85% | ≥5; ≥90% |
| **SEO** | Target queries (of 40) where a page-1 Reddit thread (UK or US) has an OX comment or mention | SERP check | 8 | 15+ |
| | Ranking threads with OX confusion or errors left unfixed | SERP check | 0 known | 0 known |
| **AI visibility** | Prompts (of 15) naming OrbitalX, per engine | AI-answer check | Baseline +3 | Baseline +7 |
| **Brand demand** | GSC branded clicks and impressions ("orbitalx", "orbital x", "orbitalx reviews"); non-brand share of clicks | GSC | Up vs baseline | +15–25% branded; non-brand share rising |
| **Pipeline** | reddit.com referral sessions | GA4 | Baseline | 2× baseline |
| | Discovery calls self-reporting Reddit (incl. "saw you on Reddit") | CRM / form field | Track | 2–4 a month |
| | Podcast guests or partners sourced from Reddit | Tracker | Track | 2+ |

> For an agency, **self-reported attribution matters most.** A buyer who reads an OX founder's comment usually comes back weeks later through a branded search or LinkedIn. The form field, branded search trends and asking on discovery calls capture what referral sessions miss.

### 8.2 Warning signs
Rising removals, downvoted disclosures, "this is an agency shill" replies, mods' messages, or a thread about OX's Reddit behavior. **Any of these: pause frameworks B/C in that sub for 30 days, and review the comments.**

### 8.3 Monthly report (1 page)
Activity and reception vs target · SERP wins (UK and US) · AI-answer changes with quotes · top 5 buyer questions and objections → content, service page and podcast actions · warm leads passed to sales · risks · next month's focus.

---

## 9. Optional: paid Reddit amplification

After 90 days, consider a small **Reddit Ads** test (about £1–2K a month). Target r/B2BMarketing, r/SaaS, r/PPC, r/revops and B2B/marketing interest audiences, UK first. Promote the benchmark report, the MPM framework or a podcast episode, not a "book a call" page. Staff the comments on promoted posts. Keep ads clearly separate from organic accounts. As an ABM agency, OX can also turn this into a public case study ("we tested Reddit Ads for B2B pipeline; here are the numbers"), which is itself a strong Reddit post.

---

## 10. Risks & mitigations
| Risk | Likelihood | Mitigation |
|---|---|---|
| Anti-agency backlash ("shill") | Medium–High | Disclosure, the 9:1 ceiling, specifics over pitches, founders first, skip rant threads |
| Domain banned by mods | Low–Medium | No link-dropping or gated links; ask mods first; diversify across subs |
| Client confidentiality breach | Low | Rule 7; Delivery lead checks anything client-related |
| Brand confusion (OrbitX, Orbital Inc., the app's "Smartlead" title) | Medium | Framework F; fix `app.orbitalx.com` per audit §1.6 |
| Program stalls when client work peaks | High (typical for agencies) | Fixed weekly time blocks, a named lead, the monthly report to the founders, treat Reddit as a "client" in resourcing |
| Competitor astroturfing | Low | Respond to facts only; report vote manipulation; never retaliate |

---

## 11. Dependencies on the SEO roadmap
| Reddit needs | From audit item |
|---|---|
| A data asset for data posts | "State of B2B Pipeline for Lean Teams" report (§4.2) |
| An owned framework to discuss | Consolidated MPM page (§1.3 merge, §4.2) |
| Pages to point to in "agency vs in-house / cost" threads | `/pricing`, `/compare/abm-agency-vs-in-house` (§2.9) |
| Ungated, strong guides to link | Refreshed `account-based-marketing-tools`, `demand-gen-vs-performance-max`, `gtm-systems` (§5) |
| Brand clarity when people click through | Noindex `app.orbitalx.com`; consistent "OrbitalX" spelling and `alternateName` (§1.6, §6) |
| Bylined, credible profiles to match Reddit identities | Author boxes and `Person` schema for the founders (§2.2) |

---

### Sources and notes
- SEO context, keywords and competitors: `orbitalx-seo-audit.md` (v3, 13 Oct 2026; Semrush US, GSC 11 Jul – 10 Oct 2026; crawl of 152 URLs). Site: <https://orbitalx.com/>
- Subreddit promotion rules vary and change, so check every sidebar before launch. Example of rule types (e.g. r/SaaS 60-day limit): <https://okara.ai/blog/subreddits-that-allow-self-promotion>
- Disclosure: UK CAP Code and CMA guidance on hidden advertising; Digital Markets, Competition and Consumers Act 2024 (fake reviews); US FTC Endorsement Guides (16 CFR 255) and Consumer Reviews and Testimonials rule (16 CFR 465). Get legal review of the disclosure wording.
