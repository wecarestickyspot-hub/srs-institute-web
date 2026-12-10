import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  TEACHER_COOKIE_NAME,
  isSecureRequest,
  signSessionToken,
} from "@/lib/session";
import { authenticateTeacher } from "@/lib/portal-auth";
import { hashPassword, verifyPassword } from "@/lib/password";

export async function POST(req: Request) {
  try {
    const teacher = await authenticateTeacher(req);
    if (!teacher) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const currentPassword =
      typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body.newPassword === "string" ? body.newPassword.trim() : "";

    if (!currentPassword || newPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const dbTeacher = await prisma.teacher.findUnique({
      where: { id: teacher.id },
      select: { id: true, passwordHash: true },
    });

    if (!dbTeacher || !verifyPassword(currentPassword, dbTeacher.passwordHash)) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const updated = await prisma.teacher.update({
      where: { id: teacher.id },
      data: {
        passwordHash: hashPassword(newPassword),
        tokenVersion: { increment: 1 },
      },
      select: { id: true, tokenVersion: true },
    });

    const newToken = await signSessionToken({
      role: "TEACHER",
      teacherId: updated.id,
      tokenVersion: updated.tokenVersion,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
    });

    const response = NextResponse.json({
      success: true,
      message: "Password updated successfully!",
    });

    response.cookies.set({
      name: TEACHER_COOKIE_NAME,
      value: newToken,
      httpOnly: true,
      secure: isSecureRequest(req),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    console.error("Teacher password change error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to change password." },
      { status: 500 }
    );
  }
}
