import type { Metadata } from "next";
import { SITE_URL, getBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Tax Preparation, Bookkeeping & 10 Official Notary Services",
  description:
    "Explore upfront flat-rate tax preparation for healthcare workers (LVN, RN, MD), individuals, and small businesses in Rusk, TX, plus 10 official notary services including 50-state Remote Online Notarization.",
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title:
      "Tax, Bookkeeping & Nationwide Notary Services | BNT Professional Services",
    description:
      "Upfront flat-fee tax filing, healthcare worker deductions, bookkeeping reconciliations, mobile notary, loan signing agent, and 50-state RON.",
    url: `${SITE_URL}/services`,
  },
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {children}
    </>
  );
}
