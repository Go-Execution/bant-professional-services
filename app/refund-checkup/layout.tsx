import type { Metadata } from "next";
import { SITE_URL, getBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "The BNT Refund Checkup | Flat-Fee Tax Estimate & Review",
  description:
    "Request a flat-fee BNT Refund Checkup for a written federal and state refund estimate plus a missing-deduction audit before you file. Zero percentage cut from your refund.",
  alternates: {
    canonical: "/refund-checkup",
  },
  openGraph: {
    title: "The BNT Refund Checkup | Upfront Flat-Fee Tax Review",
    description:
      "Get a clear written estimate of your expected tax refund or balance due and uncover missed healthcare, family, and homeowner deductions.",
    url: `${SITE_URL}/refund-checkup`,
  },
};

export default function RefundCheckupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      getBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "The BNT Refund Checkup", path: "/refund-checkup" },
      ]),
      {
        "@type": "Service",
        name: "The BNT Refund Checkup",
        url: `${SITE_URL}/refund-checkup`,
        provider: {
          "@id": `${SITE_URL}/#organization`,
        },
        serviceType: "Tax Return Diagnostic & Written Refund Estimate",
        description:
          "Flat-fee tax document review delivering a written estimate of expected refund or balance due and a checklist of missing deductions prior to electronic filing.",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
