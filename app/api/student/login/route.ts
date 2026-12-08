import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  STUDENT_COOKIE_NAME,
  isSecureRequest,
  normalizeIndianPhone,
  signSessionToken,
} from "@/lib/session";
import { verifyPassword } from "@/lib/password";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawPhone = typeof body.phone === "string" ? body.phone : "";
    const password = typeof body.password === "string" ? body.password : "";

    const normalizedPhone = normalizeIndianPhone(rawPhone);
    if (!normalizedPhone || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid 10-digit mobile number and password.",
        },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const ipLimit = checkRateLimit(`student-login-ip:${ip}`, 15, 15 * 60 * 1000);
    const phoneLimit = checkRateLimit(
      `student-login-phone:${normalizedPhone}`,
      8,
      15 * 60 * 1000
    );

    if (!ipLimit.allowed || !phoneLimit.allowed) {
      const waitMins = Math.ceil(
        Math.max(ipLimit.retryAfterSec, phoneLimit.retryAfterSec) / 60
      );
      return NextResponse.json(
        {
          success: false,
          message: `Too many failed login attempts. Please wait ${waitMins} minutes and try again.`,
        },
        { status: 429 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { phone: normalizedPhone },
    });

    if (!student || !verifyPassword(password, student.passwordHash)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid mobile number or password.",
        },
        { status: 401 }
      );
    }

    if (student.status === "SUSPENDED") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Your student account is currently suspended. Please contact SRS Institute office (+91 9057683380).",
        },
        { status: 403 }
      );
    }

    resetRateLimit(`student-login-phone:${normalizedPhone}`);

    const token = await signSessionToken({
      role: "STUDENT",
      studentId: student.id,
      tokenVersion: student.tokenVersion,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30, // 30 days for mobile PWA convenience
    });

    const response = NextResponse.json({
      success: true,
      message: "Welcome to SRS Student Portal!",
    });

    response.cookies.set({
      name: STUDENT_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: isSecureRequest(req),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    console.error("Student login error:", error);
    return NextResponse.json(
      { success: false, message: "Server error during login. Please try again." },
      { status: 500 }
    );
  }
}
