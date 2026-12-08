import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  STUDENT_COOKIE_NAME,
  getStudentSessionFromRequest,
  isSecureRequest,
  signSessionToken,
} from "@/lib/session";
import { hashPassword, verifyPassword } from "@/lib/password";

export async function POST(req: Request) {
  try {
    const session = await getStudentSessionFromRequest(req);
    if (!session) {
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
        {
          success: false,
          message: "New password must be at least 6 characters long.",
        },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
      select: { id: true, passwordHash: true, tokenVersion: true, status: true },
    });

    if (
      !student ||
      student.tokenVersion !== session.tokenVersion ||
      student.status === "SUSPENDED"
    ) {
      return NextResponse.json(
        { success: false, message: "Session invalid. Please log in again." },
        { status: 401 }
      );
    }

    if (!verifyPassword(currentPassword, student.passwordHash)) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const updated = await prisma.student.update({
      where: { id: student.id },
      data: {
        passwordHash: hashPassword(newPassword),
        mustChangePassword: false,
        tokenVersion: { increment: 1 },
      },
      select: { id: true, tokenVersion: true },
    });

    const newToken = await signSessionToken({
      role: "STUDENT",
      studentId: updated.id,
      tokenVersion: updated.tokenVersion,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
    });

    const response = NextResponse.json({
      success: true,
      message: "Password updated successfully!",
    });

    response.cookies.set({
      name: STUDENT_COOKIE_NAME,
      value: newToken,
      httpOnly: true,
      secure: isSecureRequest(req),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return response;
  } catch (error) {
    console.error("Student password change error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to change password." },
      { status: 500 }
    );
  }
}
