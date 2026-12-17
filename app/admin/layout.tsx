import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Office CRM & Tax Practice Workspace",
  description: "BNT Professional Services internal office tax workspace.",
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

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
