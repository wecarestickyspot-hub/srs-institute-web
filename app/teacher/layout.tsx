import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SRS Faculty Portal | Teacher App",
  description: "Private faculty portal for SRS Computer Institute teachers.",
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

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
