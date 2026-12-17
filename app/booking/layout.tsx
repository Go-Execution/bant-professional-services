import type { Metadata } from "next";
import { SITE_URL, getBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Book a Free Tax, Bookkeeping or Notary Consultation",
  description:
    "Schedule an in-person appointment at 133 N Henderson St, Rusk, TX 75785, a phone consultation, or a Remote Online Notary video session. Available Sat, Sun & Mon 24 Hours and Tue-Fri 6-9 PM CST.",
  alternates: {
    canonical: "/booking",
  },
  openGraph: {
    title: "Book Your Consultation | BNT Professional Services (Rusk, TX)",
    description:
      "Schedule flat-fee tax preparation, bookkeeping, or Remote Online Notary service. Sat-Mon 24 Hours | Tue-Fri 6-9 PM CST. Call (430) 244-1818.",
    url: `${SITE_URL}/booking`,
  },
};

export default function BookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      getBreadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Book Consultation", path: "/booking" },
      ]),
      {
        "@type": "ContactPage",
        name: "Book a Consultation with BNT Professional Services",
        url: `${SITE_URL}/booking`,
        mainEntity: {
          "@id": `${SITE_URL}/#organization`,
        },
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
