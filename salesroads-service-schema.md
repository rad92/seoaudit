# SalesRoads: Service Schema for Each Service Page

Generated 2026-12-04 from the live pages and /pricing/. One `Service` block per page, linked to the Organization (`https://salesroads.com/#organization`) and, for channels and add-ons, to the core program (`/outsourced-sdr-services/#service`).

## How to add it (pick one)

1. **Automatic (recommended):** the updated `salesroads-schema-rankmath-filter.php` already outputs the right block on each page below. Nothing to paste.
2. **Per page:** edit the page → Rank Math → Schema → Schema Generator → **Custom Schema**, paste the JSON (without the `<script>` tags). Or put the full `<script>` block in an Elementor HTML widget on that page.

Use one method, not both, or the page will carry two copies.

## Notes

- **Prices:** only the three program pages (outsourced SDR, appointment setting, lead generation) carry an `offers` block. It uses the published starting price of **$11,950 per 4 weeks** for one SDR. Update it here if /pricing/ changes. Channel pages (cold calling, email), data pages and add-ons have no published standalone price, so they carry no `offers`.
- **No ratings:** don't add `aggregateRating` to these blocks. Google ignores ratings a business publishes about itself and can treat them as spammy.
- **Remove the old markup first:** /appointment-setting-services/ still has a hand-added `product` block with `aggregateRating` (lowercase, invalid). Delete it from the page (it's in an HTML widget or custom code, not in Rank Math's settings).
- **/sales-intent-data/ is gone (404).** No block for it. But `/advanced-account-research/` still 301-redirects to it, so that redirect now ends in a 404. Point both URLs at `/list-building-services/` with a single 301.
- **Test** each page in Google's Rich Results Test or https://validator.schema.org/ after publishing. Google shows no rich result for `Service`; the point is a clear, connected description of what SalesRoads sells.

## 1. Outsourced SDR Services

**Page:** https://salesroads.com/outsourced-sdr-services/

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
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
}
</script>
```

## 2. B2B Appointment Setting Services

**Page:** https://salesroads.com/appointment-setting-services/

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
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
}
</script>
```

## 3. B2B Lead Generation Services

**Page:** https://salesroads.com/lead-generation-services/

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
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
}
</script>
```

## 4. B2B Cold Calling Services

**Page:** https://salesroads.com/outbound-calling-services/

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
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
}
</script>
```

## 5. Outbound Email Services

**Page:** https://salesroads.com/outbound-email-services/

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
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
}
</script>
```

## 6. B2B List Building Services

**Page:** https://salesroads.com/list-building-services/

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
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
}
</script>
```

## 7. ABM Data for Account-Based Marketing

**Page:** https://salesroads.com/account-based-marketing-data/

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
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
}
</script>
```

## 8. Inbound Appointment Setting

**Page:** https://salesroads.com/inbound-appointment-setting/

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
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
}
</script>
```

## 9. Account Reactivation

**Page:** https://salesroads.com/account-reactivation/

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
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
</script>
```
