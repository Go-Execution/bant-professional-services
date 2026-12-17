export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://bntprofessional.com"
).replace(/\/$/, "");

export const INDEXNOW_KEY = "bnt75785indexnow4f9d6a777118f2fa";

export const BUSINESS_NAP = {
  name: "BNT Professional Services",
  slogan: "Business. Notary. Tax. Made Simple.",
  streetAddress: "133 N Henderson Street",
  addressLocality: "Rusk",
  addressRegion: "TX",
  postalCode: "75785",
  addressCountry: "US",
  telephone: "+1-430-244-1818",
  displayPhone: "(430) 244-1818",
  email: "info@bntprofessional.com",
  latitude: 31.79684,
  longitude: -95.15022,
};

export function getRootGraphJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: BUSINESS_NAP.name,
        description:
          "Flat-rate individual and business tax preparation, healthcare worker tax filing, bookkeeping, and 10 official notary services in Rusk, TX and nationwide via Remote Online Notarization.",
        inLanguage: "en-US",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
      {
        "@type": "AccountingService",
        "@id": `${SITE_URL}/#organization`,
        name: BUSINESS_NAP.name,
        slogan: BUSINESS_NAP.slogan,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/logo.png`,
        },
        image: `${SITE_URL}/logo.png`,
        telephone: BUSINESS_NAP.telephone,
        email: BUSINESS_NAP.email,
        priceRange: "$$",
        currenciesAccepted: "USD",
        paymentAccepted: "Cash, Credit Card, Debit Card, Electronic Transfer",
        address: {
          "@type": "PostalAddress",
          streetAddress: BUSINESS_NAP.streetAddress,
          addressLocality: BUSINESS_NAP.addressLocality,
          addressRegion: BUSINESS_NAP.addressRegion,
          postalCode: BUSINESS_NAP.postalCode,
          addressCountry: BUSINESS_NAP.addressCountry,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: BUSINESS_NAP.latitude,
          longitude: BUSINESS_NAP.longitude,
        },
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Saturday", "Sunday", "Monday"],
            opens: "00:00",
            closes: "23:59",
          },
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"],
            opens: "18:00",
            closes: "21:00",
          },
        ],
        areaServed: [
          {
            "@type": "City",
            name: "Rusk",
            sameAs: "https://en.wikipedia.org/wiki/Rusk,_Texas",
          },
          {
            "@type": "City",
            name: "Jacksonville",
            sameAs: "https://en.wikipedia.org/wiki/Jacksonville,_Texas",
          },
          {
            "@type": "AdministrativeArea",
            name: "Cherokee County",
            sameAs: "https://en.wikipedia.org/wiki/Cherokee_County,_Texas",
          },
          {
            "@type": "State",
            name: "Texas",
            sameAs: "https://en.wikipedia.org/wiki/Texas",
          },
          {
            "@type": "Country",
            name: "United States",
            description: "Remote Online Notarization (RON) across all 50 US states",
          },
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: BUSINESS_NAP.telephone,
            email: BUSINESS_NAP.email,
            contactType: "customer service",
            areaServed: "US",
            availableLanguage: ["English"],
          },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Tax, Bookkeeping & Notary Services",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Healthcare Worker Tax Preparation (LVN, RN, Physicians & Allied Health)",
                url: `${SITE_URL}/services#healthcare-tax`,
                description:
                  "Specialized flat-fee tax preparation for nurses, physicians, and allied healthcare workers with multi-facility W-2s, PRN 1099s, travel contracts, and licensing deductions.",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Individual US Tax Preparation",
                url: `${SITE_URL}/services#individual`,
                description:
                  "Upfront flat-fee federal and state individual tax filing with zero percentage taken from client refunds.",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Business Tax & Bookkeeping",
                url: `${SITE_URL}/services#business`,
                description:
                  "Monthly bank reconciliations, overdue record cleanup, Schedule C, LLC filings, and Texas franchise tax compliance.",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "The BNT Refund Checkup",
                url: `${SITE_URL}/refund-checkup`,
                description:
                  "Flat-fee diagnostic review of tax documents providing a written refund or balance estimate and missing deduction checklist before filing.",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Notary Public (10 Official Services & Nationwide RON)",
                url: `${SITE_URL}/services#notary`,
                description:
                  "Jurats, oaths, copy certification, signature witnessing, affidavits, loan documents, mobile notary in Cherokee County, loan signing agent, Remote Online Notarization across all 50 US states, and apostille preparation.",
              },
            },
          ],
        },
      },
    ],
  };
}

export function getBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function getAboutProfileJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      getBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "About Our Practice", path: "/about" },
      ]),
      {
        "@type": "ProfilePage",
        "@id": `${SITE_URL}/about#profile`,
        url: `${SITE_URL}/about`,
        name: "About BNT Professional Services & Principal Consultant",
        description:
          "Principal Consultant credentials: Master of Accountancy (MACY) from UTSA, Bachelor's in Accounting, MBA, and Doctor of Nursing Practice (DNP), with prior experience at a New York private tax firm and JPMorgan Chase.",
        mainEntity: {
          "@type": "Person",
          name: "Principal Consultant - BNT Professional Services",
          jobTitle: "Principal Tax & Accounting Consultant",
          worksFor: {
            "@id": `${SITE_URL}/#organization`,
          },
          alumniOf: [
            {
              "@type": "CollegeOrUniversity",
              name: "University of Texas at San Antonio",
              sameAs:
                "https://en.wikipedia.org/wiki/University_of_Texas_at_San_Antonio",
            },
          ],
          knowsAbout: [
            "Federal Income Taxation",
            "Accounting for Healthcare Organizations",
            "Account Reconciliations",
            "Business Bookkeeping",
            "Remote Online Notarization",
          ],
        },
      },
    ],
  };
}
