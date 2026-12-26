<?php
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
