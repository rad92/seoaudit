"""Builds the RadConsultings WordPress theme from the published homepage.

Usage: python3 build-theme.py <live.html> <styles.css> <out_dir>
  live.html  - the published homepage HTML (radconsultings.webflow.io)
  styles.css - the site's own styles (from :root onward, without Webflow's base CSS)
"""
import json, re, sys, shutil, os
from pathlib import Path
from bs4 import BeautifulSoup, NavigableString, Comment

live, styles, out = map(Path, sys.argv[1:4])
BRAND = Path(__file__).resolve().parent.parent
T = out / 'radconsultings'
if T.exists(): shutil.rmtree(T)
for d in ['assets/css', 'assets/fonts', 'assets/img', 'assets/js', 'templates']:
    (T / d).mkdir(parents=True)

# ---------- assets ----------
for f in ['Inter-Variable.woff2', 'SpaceGrotesk-Variable.woff2']:
    shutil.copy(BRAND / 'geo-course/fonts' / f, T / 'assets/fonts' / f)
imgs = {
 'radconsultings-logo-color.svg': BRAND/'logo/radconsultings-logo-color.svg',
 'radconsultings-logo-reversed.svg': BRAND/'logo/radconsultings-logo-reversed.svg',
 'radconsultings-mark-color.svg': BRAND/'logo/radconsultings-mark-color.svg',
 'radconsultings-og-image.png': BRAND/'logo/png/radconsultings-og-image.png',
 'radconsultings-mark-32.png': BRAND/'logo/png/radconsultings-mark-32.png',
 'radconsultings-mark-180.png': BRAND/'logo/png/radconsultings-mark-180.png',
 'radconsultings-mark-512.png': BRAND/'logo/png/radconsultings-mark-512.png',
 'flag-us.svg': BRAND/'flags/flag-us.svg',
 'flag-rs.svg': BRAND/'flags/flag-rs.svg',
}
for n, p in imgs.items(): shutil.copy(p, T/'assets/img'/n)
shutil.copy(BRAND/'localization/language-switcher.js', T/'assets/js/language-switcher.js')

base_css = """/* RadConsultings theme: base reset (replaces the website builder's base styles) */
@font-face{font-family:"Inter";src:url("../fonts/Inter-Variable.woff2") format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Space Grotesk";src:url("../fonts/SpaceGrotesk-Variable.woff2") format("woff2");font-weight:300 700;font-display:swap}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;font-family:Inter,sans-serif;font-size:14px;line-height:20px;color:#0b1222;background:#fff}
h1,h2,h3,h4,h5,h6{font-weight:700;margin-bottom:10px}
h1{font-size:38px;line-height:44px;margin-top:20px}
h2{font-size:32px;line-height:36px;margin-top:20px}
h3{font-size:24px;line-height:30px;margin-top:20px}
h4{font-size:18px;line-height:24px;margin-top:10px}
h5{font-size:14px;line-height:20px;margin-top:10px}
h6{font-size:12px;line-height:18px;margin-top:10px}
p{margin:0 0 10px}
ul,ol{margin:0 0 10px;padding-left:40px}
blockquote{margin:0 0 10px}
figure{margin:0 0 10px}
a{background-color:transparent}
img{max-width:100%;vertical-align:middle;display:inline-block;border:0}
svg:not(:root){overflow:hidden}
details,summary{display:block}
summary{cursor:pointer}
button,input,select,textarea{font:inherit;color:inherit;margin:0}
.w-inline-block{max-width:100%;display:inline-block}
.screen-reader-text{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(1px,1px,1px,1px)}
/* simple layout for blog posts and other pages */
.rc-page{max-width:760px;margin:0 auto;padding:64px 24px;font-size:17px;line-height:1.65}
.rc-page h1{font-family:"Space Grotesk",sans-serif;font-size:40px;line-height:1.1;margin-bottom:24px}
.rc-page h2{font-family:"Space Grotesk",sans-serif;font-size:28px;margin:40px 0 12px}
.rc-page p{margin:0 0 16px}
.rc-page a{color:#2f5bff}
.rc-page-header{border-bottom:1px solid #e2e6ef;padding:20px 24px}
.rc-page-header img{height:32px;width:auto}
"""
(T/'assets/css/base.css').write_text(base_css)
(T/'assets/css/radconsultings.css').write_text(styles.read_text())

# ---------- homepage markup ----------
html = live.read_text()
soup = BeautifulSoup(html, 'html.parser')
body = soup.body
for s in body.find_all('script'): s.decompose()
for c in body.find_all(string=lambda t: isinstance(t, Comment)): c.extract()
CDN = re.compile(r'https://cdn\.prod\.website-files\.com/[^/]+/[0-9a-f]+_(.+)')
for img in body.find_all('img'):
    m = CDN.match(img.get('src', ''))
    if m:
        name = m.group(1)
        assert name in imgs, name
        img['src'] = '%%IMG%%' + name
    for a in ['srcset', 'sizes']: img.attrs.pop(a, None)
for a in body.find_all('a', class_='lang-switch_link'):
    lang = 'sr' if a.get('href', '').startswith('/sr') else 'en'
    a['data-lang'] = lang
    a['href'] = '%%HOME_' + lang.upper() + '%%'
    a['hreflang'] = 'sr-Latn' if lang == 'sr' else 'en'
for a in body.find_all('a'):
    if a.get_text(strip=True) == 'Claim my free audit' and a.get('href') == '#':
        a['href'] = 'mailto:office@radconsultings.com?subject=Free%20audit'
brand = body.find('a', class_='navbar_brand')
if brand: brand['href'] = '%%HOME_CUR%%'
inner = ''.join(str(c) for c in body.children)

def php(markup):
    markup = markup.replace("<?", "&lt;?")
    markup = re.sub(r'%%IMG%%([\w.-]+)', r'<?php echo esc_url( rc_asset( "img/\1" ) ); ?>', markup)
    markup = markup.replace('%%HOME_EN%%', '<?php echo esc_url( rc_home_url( "en" ) ); ?>')
    markup = markup.replace('%%HOME_SR%%', '<?php echo esc_url( rc_home_url( "sr" ) ); ?>')
    markup = markup.replace('%%HOME_CUR%%', '<?php echo esc_url( rc_home_url( rc_current_lang() ) ); ?>')
    return markup

# ---------- Serbian version ----------
tr = json.load(open(BRAND / 'localization/sr-latn.json'))
S = {k.strip(): v.strip() for k, v in tr['strings'].items()}
sr = BeautifulSoup(inner, 'html.parser')
missing = []
for t in list(sr.find_all(string=True)):
    if not isinstance(t, NavigableString) or not t.strip(): continue
    key = t.strip()
    if key in S:
        lead = t[:len(t) - len(t.lstrip())]; trail = t[len(t.rstrip()):]
        t.replace_with(lead + S[key] + trail)
    elif re.search(r'[A-Za-z]{3}', key):
        missing.append(key)
for el in sr.find_all(True):
    for attr in ['alt', 'aria-label', 'title', 'placeholder']:
        v = el.get(attr)
        if v and v.strip() in S: el[attr] = S[v.strip()]
sr_inner = str(sr)
print('untranslated text nodes:', len(missing))
for m in missing: print('  -', m[:90])

seo = {
 'en': {
   'title': soup.title.string,
   'description': soup.find('meta', attrs={'name': 'description'})['content'],
   'og_title': soup.find('meta', property='og:title')['content'],
   'og_description': soup.find('meta', property='og:description')['content'],
 },
 'sr': tr['seo'],
}
(T/'templates/home-en.php').write_text("<?php defined( 'ABSPATH' ) || exit; ?>\n" + php(inner) + "\n")
(T/'templates/home-sr.php').write_text("<?php defined( 'ABSPATH' ) || exit; ?>\n" + php(sr_inner) + "\n")
(T/'seo.json').write_text(json.dumps(seo, ensure_ascii=False, indent=2))
print('ok')

# ---------- PHP theme files ----------
(T/'style.css').write_text("""/*
Theme Name: RadConsultings
Theme URI: https://radconsultings.com
Author: RadConsultings
Description: RadConsultings one-page website in English (homepage) and Serbian (page with the slug "sr"), with a flag language switcher, automatic language redirect and SEO tags.
Version: 1.0.0
Requires at least: 6.0
Requires PHP: 7.4
License: All rights reserved
Text Domain: radconsultings
*/
/* The design styles are in assets/css. */
""")

FUNCTIONS = r"""<?php
/**
 * RadConsultings theme functions.
 */
defined( 'ABSPATH' ) || exit;

function rc_asset( $path ) {
	return get_template_directory_uri() . '/assets/' . ltrim( $path, '/' );
}

/** 'sr' on the Serbian page (slug "sr"), otherwise 'en'. */
function rc_current_lang() {
	if ( is_page() ) {
		$post = get_queried_object();
		if ( $post && 'sr' === $post->post_name ) {
			return 'sr';
		}
	}
	return 'en';
}

function rc_home_url( $lang ) {
	if ( 'sr' === $lang ) {
		$page = get_page_by_path( 'sr' );
		return $page ? get_permalink( $page ) : home_url( '/sr/' );
	}
	return home_url( '/' );
}

function rc_is_landing() {
	return is_front_page() || 'sr' === rc_current_lang();
}

function rc_seo() {
	static $seo = null;
	if ( null === $seo ) {
		$seo = json_decode( file_get_contents( get_template_directory() . '/seo.json' ), true );
	}
	return $seo[ rc_current_lang() ];
}

/** SEO plugins (Yoast, Rank Math, SEOPress, AIOSEO) take over titles and meta tags if installed. */
function rc_seo_plugin_active() {
	return defined( 'WPSEO_VERSION' ) || class_exists( 'RankMath' ) || defined( 'SEOPRESS_VERSION' ) || defined( 'AIOSEO_VERSION' );
}

add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
} );

/** On activation: create the Serbian page at /sr/ if it doesn't exist yet. */
add_action( 'after_switch_theme', function () {
	if ( ! get_page_by_path( 'sr' ) ) {
		wp_insert_post( array(
			'post_title'   => 'Srpski',
			'post_name'    => 'sr',
			'post_status'  => 'publish',
			'post_type'    => 'page',
			'post_content' => '',
		) );
	}
} );

add_action( 'wp_enqueue_scripts', function () {
	$v = wp_get_theme()->get( 'Version' );
	wp_enqueue_style( 'rc-base', rc_asset( 'css/base.css' ), array(), $v );
	wp_enqueue_style( 'rc-site', rc_asset( 'css/radconsultings.css' ), array( 'rc-base' ), $v );
	if ( rc_is_landing() ) {
		// Loaded in <head> so a Serbian browser is redirected before the page draws.
		wp_enqueue_script( 'rc-lang', rc_asset( 'js/language-switcher.js' ), array(), $v, false );
	}
} );

add_action( 'wp_head', function () {
	echo '<link rel="preload" href="' . esc_url( rc_asset( 'fonts/Inter-Variable.woff2' ) ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	echo '<link rel="preload" href="' . esc_url( rc_asset( 'fonts/SpaceGrotesk-Variable.woff2' ) ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	if ( ! has_site_icon() ) {
		echo '<link rel="icon" href="' . esc_url( rc_asset( 'img/radconsultings-mark-color.svg' ) ) . '" type="image/svg+xml">' . "\n";
		echo '<link rel="icon" href="' . esc_url( rc_asset( 'img/radconsultings-mark-32.png' ) ) . '" sizes="32x32">' . "\n";
		echo '<link rel="apple-touch-icon" href="' . esc_url( rc_asset( 'img/radconsultings-mark-180.png' ) ) . '">' . "\n";
	}
	if ( ! rc_is_landing() ) {
		return;
	}
	// Tell Google the two pages are translations of each other.
	echo '<link rel="alternate" hreflang="en" href="' . esc_url( rc_home_url( 'en' ) ) . '">' . "\n";
	echo '<link rel="alternate" hreflang="sr-Latn" href="' . esc_url( rc_home_url( 'sr' ) ) . '">' . "\n";
	echo '<link rel="alternate" hreflang="x-default" href="' . esc_url( rc_home_url( 'en' ) ) . '">' . "\n";
	if ( rc_seo_plugin_active() ) {
		return;
	}
	$s   = rc_seo();
	$url = rc_home_url( rc_current_lang() );
	echo '<meta name="description" content="' . esc_attr( $s['description'] ) . '">' . "\n";
	echo '<link rel="canonical" href="' . esc_url( $url ) . '">' . "\n";
	echo '<meta property="og:type" content="website">' . "\n";
	echo '<meta property="og:url" content="' . esc_url( $url ) . '">' . "\n";
	echo '<meta property="og:title" content="' . esc_attr( $s['og_title'] ) . '">' . "\n";
	echo '<meta property="og:description" content="' . esc_attr( $s['og_description'] ) . '">' . "\n";
	echo '<meta property="og:image" content="' . esc_url( rc_asset( 'img/radconsultings-og-image.png' ) ) . '">' . "\n";
	echo '<meta property="og:locale" content="' . ( 'sr' === rc_current_lang() ? 'sr_RS' : 'en_US' ) . '">' . "\n";
	echo '<meta name="twitter:card" content="summary_large_image">' . "\n";
}, 1 );

add_filter( 'pre_get_document_title', function ( $title ) {
	if ( rc_is_landing() && ! rc_seo_plugin_active() ) {
		return rc_seo()['title'];
	}
	return $title;
} );

// WordPress adds its own canonical tag; the theme prints the right one for both pages.
add_action( 'wp', function () {
	if ( rc_is_landing() && ! rc_seo_plugin_active() ) {
		remove_action( 'wp_head', 'rel_canonical' );
	}
} );

add_filter( 'language_attributes', function ( $output ) {
	if ( 'sr' === rc_current_lang() ) {
		return 'lang="sr-Latn"';
	}
	return $output;
} );
"""
(T/'functions.php').write_text(FUNCTIONS)

def landing(tpl):
    return f"""<?php
/**
 * RadConsultings landing page ({tpl}). The content is in templates/home-{tpl}.php.
 */
defined( 'ABSPATH' ) || exit;
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<?php require get_template_directory() . '/templates/home-{tpl}.php'; ?>
<?php wp_footer(); ?>
</body>
</html>
"""
(T/'front-page.php').write_text(landing('en'))
(T/'page-sr.php').write_text(landing('sr'))
(T/'index.php').write_text("""<?php
/**
 * Fallback for blog posts and any other page.
 */
defined( 'ABSPATH' ) || exit;
?><!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<header class="rc-page-header"><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><img src="<?php echo esc_url( rc_asset( 'img/radconsultings-logo-color.svg' ) ); ?>" alt="RadConsultings"></a></header>
<main class="rc-page">
<?php if ( have_posts() ) : while ( have_posts() ) : the_post(); ?>
	<article <?php post_class(); ?>>
		<?php if ( is_singular() ) : ?>
			<h1><?php the_title(); ?></h1>
			<?php the_content(); ?>
		<?php else : ?>
			<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
			<?php the_excerpt(); ?>
		<?php endif; ?>
	</article>
<?php endwhile; the_posts_pagination(); else : ?>
	<h1><?php esc_html_e( 'Nothing here yet.', 'radconsultings' ); ?></h1>
<?php endif; ?>
</main>
<?php wp_footer(); ?>
</body>
</html>
""")

# static previews (for checking the build without WordPress)
for lang, inner_html in [('en', inner), ('sr', sr_inner)]:
    m = inner_html.replace('%%IMG%%', 'radconsultings/assets/img/').replace('%%HOME_EN%%', 'preview-en.html').replace('%%HOME_SR%%', 'preview-sr.html').replace('%%HOME_CUR%%', f'preview-{lang}.html')
    (out/f'preview-{lang}.html').write_text(f'<!DOCTYPE html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="radconsultings/assets/css/base.css"><link rel="stylesheet" href="radconsultings/assets/css/radconsultings.css"></head><body>{m}</body></html>')
print('theme written')
