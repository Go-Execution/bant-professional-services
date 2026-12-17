import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Secure Client Tax Portal",
  description:
    "Private BNT Professional Services client portal for uploading tax documents and tracking return progress.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
