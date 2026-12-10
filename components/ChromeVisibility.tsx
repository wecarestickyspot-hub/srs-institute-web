"use client";

import { usePathname } from "next/navigation";

export default function ChromeVisibility({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPortalRoute =
    pathname?.startsWith("/student") ||
    pathname?.startsWith("/teacher") ||
    pathname?.startsWith("/admin");

  if (isPortalRoute) {
    return null;
  }

  return <>{children}</>;
}
