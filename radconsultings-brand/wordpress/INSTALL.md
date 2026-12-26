# RadConsultings: installing the WordPress theme

`radconsultings-wordpress-theme.zip` is a WordPress theme that holds the whole website:

- **English homepage** at `/`
- **Serbian homepage** at `/sr/`
- the flag switcher and the automatic redirect for Serbian browsers
- page titles, descriptions, social sharing tags and hreflang tags for both languages
- fonts, logos and flags, all stored in the theme, so nothing loads from Google or Webflow

## Install (about 5 minutes)

1. Log in to WordPress and go to **Appearance → Themes → Add New Theme → Upload Theme**.
2. Choose `radconsultings-wordpress-theme.zip`, click **Install Now**, then **Activate**.
3. Go to **Settings → Permalinks**, choose **Post name** and click **Save**. Without this, `/sr/` doesn't work.
4. Open your domain to see the English homepage. Open `/sr/` to see the Serbian one.

When you activate the theme, it creates a page called "Srpski" with the address `sr`. Don't rename it or change its address, because the Serbian design is tied to that address. You can leave the page empty: its text lives in the theme.

## Good to know

- **Favicon:** the theme shows the RadConsultings mark. To use a different icon, set it in **Appearance → Customize → Site Identity → Site Icon**.
- **SEO plugins:** if you install Yoast, Rank Math, SEOPress or All in One SEO, the theme stops printing its own title and description, and the plugin takes over. Then enter the title and description for both pages in the plugin. The text is in `seo.json` in the theme. The hreflang tags stay either way.
- **Blog:** blog posts and any new pages use a simple layout with the logo on top.
- **Changing text:** the homepage text is in `templates/home-en.php` and `templates/home-sr.php`. You can edit them in **Tools → Theme File Editor**, or ask Claude to change and rebuild the theme.
- **Install at the root of the domain** (radconsultings.com, not radconsultings.com/blog). The language redirect expects the Serbian page at `/sr/`.

## Still to replace before launch

- The links that point nowhere yet: About, Blog, LinkedIn, Privacy and Terms in the footer.
- The placeholder testimonial, client logos and case-study numbers.
- The "Book a call" and "Start a project" buttons jump to the contact section at the bottom, and "Claim my free audit" opens an email to office@radconsultings.com. Replace them with a booking link (for example Calendly) if you have one.
- The Website Design card still says "built on Webflow". Change it if you now build sites on WordPress.
