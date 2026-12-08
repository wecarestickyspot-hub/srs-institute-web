import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  isSecureRequest,
  signSessionToken,
} from "@/lib/session";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rateKey = `admin-login:${ip}`;
    const limit = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many failed login attempts. Try again in ${Math.ceil(
            limit.retryAfterSec / 60
          )} minutes.`,
        },
        { status: 429 }
      );
    }

    const { username, password } = await req.json();

    const expectedUser = process.env.ADMIN_USER;
    const expectedPass = process.env.ADMIN_PASS;

    if (!expectedUser || !expectedPass) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin credentials are not configured in environment variables.",
        },
        { status: 500 }
      );
    }

    if (username === expectedUser && password === expectedPass) {
      resetRateLimit(rateKey);

      const token = await signSessionToken({
        role: "ADMIN",
        username: expectedUser,
        exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
      });

      const response = NextResponse.json({
        success: true,
        message: "Login successful!",
      });

      response.cookies.set({
        name: ADMIN_COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: isSecureRequest(req),
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    }

    return NextResponse.json(
      { success: false, message: "Invalid username or password." },
      { status: 401 }
    );
  } catch (error) {
    console.error("Login route error:", error);
    return NextResponse.json(
      { success: false, message: "Server error occurred during login." },
      { status: 500 }
    );
  }
}
