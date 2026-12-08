import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Portal | SRS Computer Institute",
  description: "Authorized administration console for SRS Computer Institute.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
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
