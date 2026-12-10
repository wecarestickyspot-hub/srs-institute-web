import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  TEACHER_COOKIE_NAME,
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
    const ipLimit = checkRateLimit(`teacher-login-ip:${ip}`, 15, 15 * 60 * 1000);
    const phoneLimit = checkRateLimit(
      `teacher-login-phone:${normalizedPhone}`,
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
          message: `Too many failed login attempts. Try again in ${waitMins} minutes.`,
        },
        { status: 429 }
      );
    }

    const teacher = await prisma.teacher.findUnique({
      where: { phone: normalizedPhone },
    });

    if (!teacher || !verifyPassword(password, teacher.passwordHash)) {
      return NextResponse.json(
        { success: false, message: "Invalid mobile number or password." },
        { status: 401 }
      );
    }

    if (!teacher.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "Your faculty account is currently paused. Contact Admin.",
        },
        { status: 403 }
      );
    }

    resetRateLimit(`teacher-login-phone:${normalizedPhone}`);

    const token = await signSessionToken({
      role: "TEACHER",
      teacherId: teacher.id,
      tokenVersion: teacher.tokenVersion,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
    });

    const response = NextResponse.json({
      success: true,
      message: `Welcome, ${teacher.name}!`,
    });

    response.cookies.set({
      name: TEACHER_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: isSecureRequest(req),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    console.error("Teacher login error:", error);
    return NextResponse.json(
      { success: false, message: "Server error during teacher login." },
      { status: 500 }
    );
  }
}
