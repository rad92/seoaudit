# RadConsultings: Webflow Build Guide

This folder has everything you need to build **RadConsultings.com** in Webflow:

```
radconsultings-brand/
├── brand-guidelines.html        ← open in a browser: logo, colors, type, voice
├── logo/                        ← SVG logos (outlined, no font needed) + logo/png/
│   ├── radconsultings-logo-*.svg        horizontal: color, reversed, mono-ink, mono-white
│   ├── radconsultings-logo-stacked-*.svg
│   ├── radconsultings-mark-*.svg        R icon only
│   ├── radconsultings-wordmark-*.svg    text only
│   └── png/  favicon 32, apple-touch 180, 192, 512, logo PNGs, og-image (1200×630)
└── website/
    ├── index.html               ← homepage mockup (open in a browser)
    ├── css/radconsultings.css   ← every class + variable, Webflow-ready
    └── images/                  ← assets used by the mockup
```

The mockup uses **Client-First** naming (the most common Webflow convention), so each HTML class maps 1:1 to a Webflow class.

---

## 1. Project setup (Site settings)

1. **Create a blank site** in Webflow.
2. **Fonts**: Site settings → Fonts → Google Fonts → add **Space Grotesk** (400, 500, 600, 700) and **Inter** (400, 500, 600).
3. **Favicon**: upload `logo/png/radconsultings-mark-32.png`; **Webclip**: `logo/png/radconsultings-mark-180.png` (or 192).
4. **Open Graph image**: Page settings → Open Graph → `logo/png/radconsultings-og-image.png`.
5. **SEO**: Title `RadConsultings | Websites, SEO & AI Web Apps That Grow Your Business`; Meta description from `index.html`.

## 2. Variables (Designer → Variables panel)

Create these first so every class references them:

| Webflow variable      | Value      | Used for |
|-----------------------|------------|----------|
| Color / Ink           | `#0B1222`  | text, dark sections, footer |
| Color / Ink Soft      | `#1A2338`  | nav links |
| Color / Rad Blue      | `#2F5BFF`  | primary buttons, links, mark |
| Color / Rad Blue Dark | `#1F44D6`  | hover |
| Color / Rad Blue Tint | `#E8EDFF`  | icon backgrounds, badges |
| Color / Signal Lime   | `#C6F36B`  | accents, highlight, CTA on dark |
| Color / Slate         | `#5A6378`  | body copy |
| Color / Mist          | `#F3F5FA`  | alt section backgrounds |
| Color / Line          | `#E2E6EF`  | borders, dividers |
| Size / Radius Small   | `8px`  | |
| Size / Radius Medium  | `16px` | cards |
| Size / Radius Large   | `28px` | big cards, CTA |
| Font / Heading        | Space Grotesk | |
| Font / Body           | Inter | |

## 3. Global styles (style the tags first)

| Tag | Font | Size | Weight | Line height | Letter spacing |
|-----|------|------|--------|-------------|----------------|
| Body (All Pages) | Inter | 16px | 400 | 1.6 | 0, color Ink |
| H1 | Space Grotesk | 76px (Tablet 56 / Mobile 44) | 700 | 1.02 | −0.035em |
| H2 | Space Grotesk | 52px (Tablet 42 / Mobile 34) | 700 | 1.1 | −0.03em |
| H3 | Space Grotesk | 24px | 700 | 1.2 | −0.02em |
| H4 | Space Grotesk | 20px | 700 | 1.2 | −0.02em |
| Paragraph | margin 0 | | | | |
| Link | no underline, inherit color | | | | |

## 4. Utility classes (create once, reuse everywhere)

| Class | Key styles |
|-------|------------|
| `padding-global` | padding L/R 2.5rem (Tablet 1.5rem, Mobile-portrait 1.25rem) |
| `container-large` / `-medium` / `-small` | max-width 80 / 64 / 48rem, margin auto |
| `padding-section-large` | padding T/B 7rem (Tablet 5rem) |
| `padding-section-medium` | padding T/B 5rem |
| `heading-style-h1` … `h4` | same as tags above, for when SEO needs a different tag |
| `text-size-large` / `-medium` / `-small` | 1.25 / 1.125 / 0.875rem |
| `text-color-slate` / `-blue` / `-lime` / `-white-muted` | color |
| `eyebrow` (+ combo `is-on-dark`) | Space Grotesk 13px, 600, uppercase, +0.12em, Rad Blue (Lime on dark) |
| `eyebrow_dot` | 8×8 circle, Lime, box-shadow 0 0 0 3px rgba(198,243,107,.25) |
| `highlight-lime` | background: linear-gradient(transparent 62%, Lime 62%, Lime 92%, transparent 92%) |
| `button` | pill (radius 999px), padding .95rem 1.5rem, Rad Blue, white text, Space Grotesk 600 |
| `button` + `is-secondary` / `is-lime` / `is-ghost-dark` / `is-small` | combo classes (see CSS) |
| `badge` (+ `is-lime`, `is-dark`) | small pill labels |

> Tip: the exact values for every class are in `website/css/radconsultings.css`. Copy them property by property in the Style panel. Breakpoints in the CSS (991 / 767 / 479px) match Webflow's Tablet / Mobile landscape / Mobile portrait.

## 5. Page structure (homepage)

Each section follows: `section_[name]` → `padding-global` → `container-large` (+ `padding-section-large`) → component.

| # | Section class | Component / key children | Webflow element |
|---|---------------|--------------------------|-----------------|
| 1 | `navbar` (sticky, blur) | `navbar_container`, `navbar_logo`, `navbar_menu`, `navbar_link`, `button is-small` | **Navbar** component (gives you the mobile menu) |
| 2 | `section_hero` | `hero_component` (2-col grid) → `hero_content`, `hero_stats`, `hero_visual` → `hero_card`, `hero_float is-score`, `hero_float is-ai` | Grid + Div blocks; chart = **Embed** or upload as SVG |
| 3 | `section_logos` | `logos_component`, `logos_list` | Swap placeholders for client logo images |
| 4 | `section_services` | `section-header is-split`, `services_grid` (6-col grid) → `services_card` (+ `is-wide`, `is-featured`), `services_icon`, `services_tag` | Consider a **CMS Collection "Services"** |
| 5 | `section_process` (Ink bg) | `process_grid` (4-col) → `process_step` (+ `is-active`), `process_number` | |
| 6 | `section_results` (Mist bg) | `results_component` → `results_case`, `results_stats` → `results_stat` (+ `is-blue`, `is-lime`) | **CMS Collection "Case Studies"** |
| 7 | `section_approach` | `approach_component` → `approach_list`, `approach_visual` → `approach_flow-row` (+ `is-ai`) | |
| 8 | `section_models` | `models_grid` → `models_card` (+ `is-featured`) | Set real pricing |
| 9 | `section_testimonial` | `testimonial_component`, `testimonial_quote` | **CMS "Testimonials"** + Slider if several |
| 10 | `section_faq` | `faq_list` → `faq_item` → `faq_question`, `faq_answer` | **Dropdown** element or an Interaction to toggle; rotate `faq_icon` 45° on open |
| 11 | `section_cta` | `cta_component` (Rad Blue, radius 28), `cta_glow` | Link to a **Form** or a Calendly embed |
| 12 | `footer` | `footer_top` (4-col grid), `footer_brand`, `footer_links`, `footer_bottom` | Make it a **Component** (Symbol) |

Make **Navbar**, **Footer** and **CTA section** into Webflow Components so they're reused on every page.

## 6. Suggested sitemap

- `/` Home (this mockup)
- `/services` + one page per service: `/services/web-design`, `/services/seo`, `/services/digital-consulting`, `/services/process-optimization`, `/services/ai-web-apps` (use a CMS Collection template, which is great for SEO)
- `/case-studies` + CMS template
- `/about`
- `/blog` + CMS template (SEO content engine)
- `/contact` / `/free-audit` (lead form)
- `/privacy`, `/terms`

## 7. Interactions (optional polish)

- Cards: hover → move Y −3px, border color Rad Blue, shadow (already in CSS as `:hover`; in Webflow add a Hover state on the class).
- Sections: "scroll into view" fade-up 20px, 400ms, ease-out, stagger cards 80ms.
- Hero floats: gentle loop move Y ±6px over 4s.

## 8. Before launch: replace placeholders

- [ ] Hero stats (check you can stand behind them), case study numbers and testimonial are **sample content**: replace with real results or remove
- [ ] Client logo placeholders
- [ ] Pricing (`$X,XXX`)
- [ ] Email address `office@radconsultings.com` (set it up or change it)
- [ ] Connect form / booking tool (Webflow Forms, Calendly, HubSpot)
- [ ] Add Google Analytics 4 + Search Console, submit the sitemap
