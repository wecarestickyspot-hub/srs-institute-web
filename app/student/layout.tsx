import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SRS Student App | Private Portal",
  description: "Private student attendance and course portal for SRS Computer Institute.",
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

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
