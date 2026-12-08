import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  STUDENT_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/session";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect Admin Portal
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") {
      const response = NextResponse.next();
      response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return response;
    }

    const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
    const session = await verifySessionToken(token);

    if (session && session.role === "ADMIN") {
      const response = NextResponse.next();
      response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return response;
    }

    const loginUrl = new URL("/admin/login", req.url);
    return NextResponse.redirect(loginUrl);
  }

  // Protect Private Student PWA Portal
  if (pathname.startsWith("/student")) {
    if (pathname === "/student/login") {
      const response = NextResponse.next();
      response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return response;
    }

    const token = req.cookies.get(STUDENT_COOKIE_NAME)?.value;
    const session = await verifySessionToken(token);

    if (session && session.role === "STUDENT") {
      const response = NextResponse.next();
      response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return response;
    }

    const studentLoginUrl = new URL("/student/login", req.url);
    return NextResponse.redirect(studentLoginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/student/:path*"],
};
