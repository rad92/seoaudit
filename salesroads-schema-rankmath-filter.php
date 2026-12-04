<?php
/**
 * SalesRoads: fix Rank Math structured data (Organization, WebSite, founder, page schema).
 *
 * Recommended over pasting a separate JSON-LD block, because it edits the markup Rank Math
 * already outputs instead of adding a second copy.
 *
 * Install: add to the child theme's functions.php, or as a snippet in the "Code Snippets"
 * plugin (run everywhere on the front end). Replace every {{PLACEHOLDER}} first.
 * After saving: clear WP Engine + Cloudflare cache, then test the homepage and one service
 * page in https://search.google.com/test/rich-results
 *
 * PLACEHOLDERS (see salesroads-organization-schema.html for notes on each)
 *   {{LEGAL_NAME}}, {{LOGO_URL}}, {{LOGO_WIDTH}}, {{LOGO_HEIGHT}},
 *   {{EMPLOYEES_MIN}}, {{EMPLOYEES_MAX}}, {{SALES_EMAIL}}, {{G2_URL}},
 *   {{X_TWITTER_URL}}, {{FACEBOOK_URL}}, {{FOUNDER_HEADSHOT_URL}}
 * Any value left empty ('') or still containing {{ }} is dropped automatically.
 */

add_filter( 'rank_math/json_ld', function ( $data, $jsonld ) {

	$site      = 'https://salesroads.com';
	$org_id    = $site . '/#organization';
	$person_id = $site . '/#david-kreiger';

	// ---- 1. Values to fill in ------------------------------------------------------------
	$legal_name     = '{{LEGAL_NAME}}';
	$logo_url       = '{{LOGO_URL}}';          // e.g. https://salesroads.com/wp-content/uploads/2021/12/Untitled-Project-38.png
	$logo_width     = '{{LOGO_WIDTH}}';        // e.g. 723
	$logo_height    = '{{LOGO_HEIGHT}}';       // e.g. 723
	$employees_min  = '{{EMPLOYEES_MIN}}';     // e.g. 51
	$employees_max  = '{{EMPLOYEES_MAX}}';     // e.g. 200
	$sales_email    = '{{SALES_EMAIL}}';
	$founder_photo  = '{{FOUNDER_HEADSHOT_URL}}';
	$same_as        = array(
		'https://www.linkedin.com/company/salesroads/',
		'https://www.youtube.com/@salesroads1271',
		'https://clutch.co/profile/salesroads',
		'{{G2_URL}}',
		'https://www.crunchbase.com/organization/salesroads',
		'https://www.inc.com/profile/salesroads',
		'{{X_TWITTER_URL}}',
		'{{FACEBOOK_URL}}',
	);

	// Treat unfilled placeholders as empty.
	$filled = function ( $v ) {
		return ( '' !== $v && false === strpos( (string) $v, '{{' ) ) ? $v : '';
	};
	$same_as = array_values( array_filter( array_map( $filled, $same_as ) ) );

	// ---- 2. Organization ------------------------------------------------------------------
	$org = array(
		'@type'         => 'Organization',
		'@id'           => $org_id,
		'name'          => 'SalesRoads',
		'alternateName' => array( 'Sales Roads', 'Home-Base USA' ),
		'url'           => $site . '/',
		'description'   => 'SalesRoads is a B2B sales outsourcing company that builds dedicated, US-based SDR teams for appointment setting, lead generation, and outbound calling and email. Founded in 2007 and headquartered in Boca Raton, Florida.',
		'slogan'        => "We'll build your dream pipeline. You focus on closing it.",
		'foundingDate'  => '2007',
		'founder'       => array( '@id' => $person_id ),
		'address'       => array(
			'@type'           => 'PostalAddress',
			'streetAddress'   => '10055 Yamato Road, Suite 512',
			'addressLocality' => 'Boca Raton',
			'addressRegion'   => 'FL',
			'postalCode'      => '33498',
			'addressCountry'  => 'US',
		),
		'telephone'     => '+1-800-836-4033',
		'contactPoint'  => array_filter( array(
			'@type'             => 'ContactPoint',
			'contactType'       => 'sales',
			'telephone'         => '+1-800-836-4033',
			'email'             => $filled( $sales_email ),
			'url'               => $site . '/request-a-quote/',
			'areaServed'        => array( 'US', 'CA' ),
			'availableLanguage' => 'English',
		) ),
		'areaServed'    => array( 'US', 'CA' ),
		'knowsAbout'    => array(
			'Outsourced sales development',
			'B2B appointment setting',
			'B2B lead generation',
			'Cold calling',
			'Outbound email prospecting',
			'B2B list building',
		),
		'sameAs'        => $same_as,
	);
	if ( $filled( $legal_name ) ) {
		$org['legalName'] = $legal_name;
	}
	if ( $filled( $sales_email ) ) {
		$org['email'] = $sales_email;
	}
	if ( $filled( $employees_min ) && $filled( $employees_max ) ) {
		$org['numberOfEmployees'] = array(
			'@type'    => 'QuantitativeValue',
			'minValue' => (int) $employees_min,
			'maxValue' => (int) $employees_max,
		);
	}
	if ( $filled( $logo_url ) ) {
		$logo = array(
			'@type'      => 'ImageObject',
			'@id'        => $site . '/#logo',
			'url'        => $logo_url,
			'contentUrl' => $logo_url,
			'caption'    => 'SalesRoads logo',
		);
		if ( $filled( $logo_width ) && $filled( $logo_height ) ) {
			$logo['width']  = (int) $logo_width;
			$logo['height'] = (int) $logo_height;
		}
		$org['logo']  = $logo;
		$org['image'] = array( '@id' => $site . '/#logo' );
	}

	// ---- 3. Founder ------------------------------------------------------------------------
	$founder = array(
		'@type'    => 'Person',
		'@id'      => $person_id,
		'name'     => 'David Kreiger',
		'jobTitle' => 'Founder & President',
		'url'      => $site . '/about-us/',
		'worksFor' => array( '@id' => $org_id ),
		'alumniOf' => array(
			'@type' => 'CollegeOrUniversity',
			'name'  => 'The Wharton School of the University of Pennsylvania',
		),
		'sameAs'   => array(
			'https://www.linkedin.com/in/davidkreiger/',
			'https://www.entrepreneur.com/author/david-kreiger',
		),
	);
	if ( $filled( $founder_photo ) ) {
		$founder['image'] = $founder_photo;
	}

	// ---- 4. Apply to Rank Math's graph -----------------------------------------------------
	$org_found = false;
	foreach ( $data as $key => $entity ) {
		if ( ! is_array( $entity ) || empty( $entity['@type'] ) ) {
			continue;
		}
		$types = (array) $entity['@type'];

		// Replace Rank Math's Organization (keeps the same @id, so publisher links still resolve).
		if ( array_intersect( $types, array( 'Organization', 'Corporation', 'ProfessionalService' ) )
			&& ( empty( $entity['@id'] ) || $entity['@id'] === $org_id ) ) {
			$data[ $key ] = $org;
			$org_found    = true;
			continue;
		}

		// WebSite: plain brand name, drop the retired sitelinks search box.
		if ( in_array( 'WebSite', $types, true ) ) {
			$data[ $key ]['name'] = 'SalesRoads';
			$data[ $key ]['url']  = $site . '/';
			unset( $data[ $key ]['potentialAction'] );
		}
	}
	if ( ! $org_found ) {
		$data['salesroads_organization'] = $org;
	}

	// Founder only where it adds context: homepage and About page.
	if ( is_front_page() || is_page( 'about-us' ) ) {
		$data['salesroads_founder'] = $founder;
	}

	// ---- 5. Static pages are not articles ----------------------------------------------------
	// Removes the Article schema (and its author Person, e.g. "jjUplds9j0das0", "Melis") from
	// pages; blog posts keep their BlogPosting. Skip this block if you change the schema type
	// to WebPage in Rank Math > Titles & Meta > Pages instead (the cleaner fix).
	if ( is_page() || is_front_page() ) {
		foreach ( $data as $key => $entity ) {
			if ( ! is_array( $entity ) || empty( $entity['@type'] ) ) {
				continue;
			}
			$types = (array) $entity['@type'];
			if ( in_array( 'Article', $types, true ) ) {
				unset( $data[ $key ] );
				continue;
			}
			if ( in_array( 'Person', $types, true ) && ( $entity['@id'] ?? '' ) !== $person_id ) {
				unset( $data[ $key ] );
			}
		}
	}

	return $data;
}, 99, 2 );
