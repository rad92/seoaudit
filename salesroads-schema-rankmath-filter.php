<?php
/**
 * SalesRoads: fix Rank Math structured data (Organization, WebSite, founder, page schema,
 * and Service schema on the 9 service pages).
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

	// ---- 6. Service schema on each service page ------------------------------------------
	// One Service block per page, keyed by URL path. Edit descriptions or prices here.
	$services = json_decode( <<<'SALESROADS_SERVICES'
{
 "/outsourced-sdr-services/": {
  "@type": "Service",
  "@id": "https://salesroads.com/outsourced-sdr-services/#service",
  "name": "Outsourced SDR Services",
  "alternateName": "SDR as a Service",
  "serviceType": "Outsourced sales development",
  "description": "Dedicated, US-based SDR teams that run outbound calling and email for B2B companies, backed by a client strategist, SDR performance coach, optimization specialist and research and data team. Launches in 15 business days.",
  "url": "https://salesroads.com/outsourced-sdr-services/",
  "provider": {
   "@id": "https://salesroads.com/#organization"
  },
  "areaServed": [
   {
    "@type": "Country",
    "name": "United States"
   },
   {
    "@type": "Country",
    "name": "Canada"
   }
  ],
  "audience": {
   "@type": "BusinessAudience",
   "audienceType": "B2B companies"
  },
  "offers": {
   "@type": "Offer",
   "url": "https://salesroads.com/pricing/",
   "priceCurrency": "USD",
   "price": "11950",
   "priceSpecification": {
    "@type": "UnitPriceSpecification",
    "price": "11950",
    "priceCurrency": "USD",
    "referenceQuantity": {
     "@type": "QuantitativeValue",
     "value": 4,
     "unitCode": "WEE",
     "unitText": "weeks"
    }
   },
   "description": "Starting price: one dedicated SDR plus the full support team, per 4-week engagement. No long-term contract."
  }
 },
 "/appointment-setting-services/": {
  "@type": "Service",
  "@id": "https://salesroads.com/appointment-setting-services/#service",
  "name": "B2B Appointment Setting Services",
  "serviceType": "B2B appointment setting",
  "description": "Experienced SDRs reach decision-makers by phone and email, confirm budget, authority, need and timeline, and book qualified sales meetings directly on your calendar.",
  "url": "https://salesroads.com/appointment-setting-services/",
  "provider": {
   "@id": "https://salesroads.com/#organization"
  },
  "areaServed": [
   {
    "@type": "Country",
    "name": "United States"
   },
   {
    "@type": "Country",
    "name": "Canada"
   }
  ],
  "audience": {
   "@type": "BusinessAudience",
   "audienceType": "B2B companies"
  },
  "offers": {
   "@type": "Offer",
   "url": "https://salesroads.com/pricing/",
   "priceCurrency": "USD",
   "price": "11950",
   "priceSpecification": {
    "@type": "UnitPriceSpecification",
    "price": "11950",
    "priceCurrency": "USD",
    "referenceQuantity": {
     "@type": "QuantitativeValue",
     "value": 4,
     "unitCode": "WEE",
     "unitText": "weeks"
    }
   },
   "description": "Starting price: one dedicated SDR plus the full support team, per 4-week engagement. No long-term contract."
  },
  "isRelatedTo": {
   "@id": "https://salesroads.com/outsourced-sdr-services/#service"
  }
 },
 "/lead-generation-services/": {
  "@type": "Service",
  "@id": "https://salesroads.com/lead-generation-services/#service",
  "name": "B2B Lead Generation Services",
  "alternateName": "Market Research Lead Generation",
  "serviceType": "B2B lead generation",
  "description": "Market research lead generation: discovery-led calls that uncover each account's priorities, pain points and decision-makers, then secure a follow-up with your team. Delivers researched, phone-verified B2B leads.",
  "url": "https://salesroads.com/lead-generation-services/",
  "provider": {
   "@id": "https://salesroads.com/#organization"
  },
  "areaServed": [
   {
    "@type": "Country",
    "name": "United States"
   },
   {
    "@type": "Country",
    "name": "Canada"
   }
  ],
  "audience": {
   "@type": "BusinessAudience",
   "audienceType": "B2B companies"
  },
  "offers": {
   "@type": "Offer",
   "url": "https://salesroads.com/pricing/",
   "priceCurrency": "USD",
   "price": "11950",
   "priceSpecification": {
    "@type": "UnitPriceSpecification",
    "price": "11950",
    "priceCurrency": "USD",
    "referenceQuantity": {
     "@type": "QuantitativeValue",
     "value": 4,
     "unitCode": "WEE",
     "unitText": "weeks"
    }
   },
   "description": "Starting price: one dedicated SDR plus the full support team, per 4-week engagement. No long-term contract."
  },
  "isRelatedTo": {
   "@id": "https://salesroads.com/outsourced-sdr-services/#service"
  }
 },
 "/outbound-calling-services/": {
  "@type": "Service",
  "@id": "https://salesroads.com/outbound-calling-services/#service",
  "name": "B2B Cold Calling Services",
  "alternateName": "Outbound Calling Services",
  "serviceType": "Outbound calling",
  "description": "Outbound cold calling by experienced US-based SDRs who reach decision-makers, handle objections and book meetings. Included as a core channel in every SalesRoads program.",
  "url": "https://salesroads.com/outbound-calling-services/",
  "provider": {
   "@id": "https://salesroads.com/#organization"
  },
  "areaServed": [
   {
    "@type": "Country",
    "name": "United States"
   },
   {
    "@type": "Country",
    "name": "Canada"
   }
  ],
  "audience": {
   "@type": "BusinessAudience",
   "audienceType": "B2B companies"
  },
  "isRelatedTo": {
   "@id": "https://salesroads.com/outsourced-sdr-services/#service"
  }
 },
 "/outbound-email-services/": {
  "@type": "Service",
  "@id": "https://salesroads.com/outbound-email-services/#service",
  "name": "Outbound Email Services",
  "serviceType": "Outbound email prospecting",
  "description": "Personalized B2B cold email sequences run by SDRs, with multiple sending domains and warmed mailboxes for inbox placement. Included as a core channel in every SalesRoads program.",
  "url": "https://salesroads.com/outbound-email-services/",
  "provider": {
   "@id": "https://salesroads.com/#organization"
  },
  "areaServed": [
   {
    "@type": "Country",
    "name": "United States"
   },
   {
    "@type": "Country",
    "name": "Canada"
   }
  ],
  "audience": {
   "@type": "BusinessAudience",
   "audienceType": "B2B companies"
  },
  "isRelatedTo": {
   "@id": "https://salesroads.com/outsourced-sdr-services/#service"
  }
 },
 "/list-building-services/": {
  "@type": "Service",
  "@id": "https://salesroads.com/list-building-services/#service",
  "name": "B2B List Building Services",
  "serviceType": "B2B list building",
  "description": "Targeted B2B prospect lists built from 14+ data sources, AI-checked against your ideal customer profile, suppressed against your CRM and verified for accuracy before outreach begins.",
  "url": "https://salesroads.com/list-building-services/",
  "provider": {
   "@id": "https://salesroads.com/#organization"
  },
  "areaServed": [
   {
    "@type": "Country",
    "name": "United States"
   },
   {
    "@type": "Country",
    "name": "Canada"
   }
  ],
  "audience": {
   "@type": "BusinessAudience",
   "audienceType": "B2B companies"
  },
  "isRelatedTo": {
   "@id": "https://salesroads.com/outsourced-sdr-services/#service"
  }
 },
 "/account-based-marketing-data/": {
  "@type": "Service",
  "@id": "https://salesroads.com/account-based-marketing-data/#service",
  "name": "ABM Data for Account-Based Marketing",
  "serviceType": "Account-based marketing data",
  "description": "Manually verified B2B account and contact data for account-based marketing campaigns, including target accounts, buying committees and LinkedIn-matched contacts.",
  "url": "https://salesroads.com/account-based-marketing-data/",
  "provider": {
   "@id": "https://salesroads.com/#organization"
  },
  "areaServed": [
   {
    "@type": "Country",
    "name": "United States"
   },
   {
    "@type": "Country",
    "name": "Canada"
   }
  ],
  "audience": {
   "@type": "BusinessAudience",
   "audienceType": "B2B companies"
  },
  "isRelatedTo": {
   "@id": "https://salesroads.com/list-building-services/#service"
  }
 },
 "/inbound-appointment-setting/": {
  "@type": "Service",
  "@id": "https://salesroads.com/inbound-appointment-setting/#service",
  "name": "Inbound Appointment Setting",
  "serviceType": "Inbound lead response and appointment setting",
  "description": "Dedicated inbound SDRs respond to every inbound call and web lead immediately, qualify it and book meetings for your account executives. Available as an add-on to an outbound program.",
  "url": "https://salesroads.com/inbound-appointment-setting/",
  "provider": {
   "@id": "https://salesroads.com/#organization"
  },
  "areaServed": [
   {
    "@type": "Country",
    "name": "United States"
   },
   {
    "@type": "Country",
    "name": "Canada"
   }
  ],
  "audience": {
   "@type": "BusinessAudience",
   "audienceType": "B2B companies"
  },
  "isRelatedTo": {
   "@id": "https://salesroads.com/outsourced-sdr-services/#service"
  }
 },
 "/account-reactivation/": {
  "@type": "Service",
  "@id": "https://salesroads.com/account-reactivation/#service",
  "name": "Account Reactivation",
  "serviceType": "Account reactivation",
  "description": "Consultative, discovery-led outreach to dormant and underleveraged accounts in your customer base, handing qualified expansion opportunities to your account executives. Available as an add-on.",
  "url": "https://salesroads.com/account-reactivation/",
  "provider": {
   "@id": "https://salesroads.com/#organization"
  },
  "areaServed": [
   {
    "@type": "Country",
    "name": "United States"
   },
   {
    "@type": "Country",
    "name": "Canada"
   }
  ],
  "audience": {
   "@type": "BusinessAudience",
   "audienceType": "B2B companies"
  },
  "isRelatedTo": {
   "@id": "https://salesroads.com/outsourced-sdr-services/#service"
  }
 }
}
SALESROADS_SERVICES
	, true );
	if ( is_page() && is_array( $services ) ) {
		$path = trailingslashit( (string) wp_parse_url( get_permalink(), PHP_URL_PATH ) );
		if ( isset( $services[ $path ] ) ) {
			$data['salesroads_service'] = $services[ $path ];
		}
	}

	return $data;
}, 99, 2 );
