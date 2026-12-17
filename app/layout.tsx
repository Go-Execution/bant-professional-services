import type { Metadata } from "next";
import {
  DM_Sans,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE_URL, getRootGraphJsonLd } from "@/lib/seo";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "BNT Professional Services | Tax Prep, Bookkeeping & Notary in Rusk, TX",
    template: "%s | BNT Professional Services",
  },
  description:
    "Flat-rate individual and business tax preparation, specialized taxes for nurses & healthcare workers, bookkeeping, and 50-state Remote Online Notary at 133 N Henderson St, Rusk, TX 75785. Sat-Mon 24 Hrs. Call (430) 244-1818.",
  keywords: [
    "BNT Professional Services",
    "Tax Preparation Rusk TX",
    "Individual Tax Rusk TX",
    "Business Tax Bookkeeping Rusk TX",
    "Healthcare Worker Taxes LVN RN Physicians",
    "Remote Online Notarization RON Texas",
    "Mobile Notary Cherokee County TX",
    "Loan Signing Agent Rusk TX",
    "Apostille Authentication Preparation",
    "133 N Henderson Street Rusk TX 75785",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "BNT Professional Services",
    title:
      "BNT Professional Services | Business. Notary. Tax. Made Simple. | Rusk, TX",
    description:
      "Upfront flat-rate tax filing (zero percentage cut from your refund), healthcare worker tax prep, bookkeeping, and 10 official notary services across all 50 US states.",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "BNT Professional Services | Tax Prep, Bookkeeping & Notary in Rusk, TX",
    description:
      "Honest flat-rate tax filing, nurse & physician tax prep, monthly bookkeeping, and nationwide Remote Online Notary. Call (430) 244-1818.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const rootJsonLd = getRootGraphJsonLd();

  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${plusJakarta.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} scroll-smooth`}
    >
      <head>
        <noscript>
          <style>{`.reveal-item { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
      </head>
      <body className="antialiased selection:bg-amber-200 selection:text-slate-900 font-sans min-h-screen flex flex-col bg-white text-slate-900">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-slate-900 focus:text-white focus:font-semibold"
        >
          Skip to main content
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(rootJsonLd) }}
        />
        <Navbar />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
