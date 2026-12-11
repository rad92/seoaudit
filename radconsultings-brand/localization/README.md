# RadConsultings: English + Serbian setup

- `sr-latn.json`: Serbian (Latin) translation of every homepage string, plus SEO title and description. Keys are the English text as it appears in Webflow.
- `language-switcher.js`: site-wide script (head). It highlights the active flag, sends visitors whose browser language is Serbian, Croatian, Bosnian or Montenegrin to `/sr` on their first visit, sends everyone else to English, and remembers a visitor's flag choice. Search engine bots are never redirected.
- `../flags/`: US and Serbia flag icons used in the navbar switcher.

To finish in Webflow:
1. Upgrade to a paid Site plan, which custom code needs, and add Localization.
2. In Site settings → Localization, set the primary locale to English (`en`) and add Serbian (`sr`, subdirectory `/sr`).
3. Load the translations into the `sr` locale. Claude can do this through the Webflow connector.
4. Apply `language-switcher.js` as a site-wide head script.
