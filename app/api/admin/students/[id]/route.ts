import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSessionFromRequest } from "@/lib/session";
import { generateTempPassword, hashPassword } from "@/lib/password";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSessionFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.student.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Student not found." },
        { status: 404 }
      );
    }

    const updateData: Record<string, unknown> = {};
    let newGeneratedPassword: string | null = null;

    if (typeof body.fullName === "string" && body.fullName.trim()) {
      updateData.fullName = body.fullName.trim();
    }
    if (typeof body.batchTiming === "string" && body.batchTiming.trim()) {
      updateData.batchTiming = body.batchTiming.trim();
    }
    if (typeof body.admissionDate === "string" && body.admissionDate.trim()) {
      updateData.admissionDate = body.admissionDate.trim();
    }
    if (body.teacherId === null || body.teacherId === "") {
      updateData.teacherId = null;
    } else if (typeof body.teacherId === "string" && body.teacherId.trim()) {
      updateData.teacherId = body.teacherId.trim();
    }
    if (
      typeof body.status === "string" &&
      ["ACTIVE", "COMPLETED", "SUSPENDED"].includes(body.status)
    ) {
      updateData.status = body.status;
      if (body.status === "SUSPENDED") {
        updateData.tokenVersion = { increment: 1 };
      }
    }
    if (body.resetPassword === true) {
      const nextPass =
        typeof body.newPassword === "string" && body.newPassword.trim().length >= 6
          ? body.newPassword.trim()
          : generateTempPassword(8);
      updateData.passwordHash = hashPassword(nextPass);
      updateData.mustChangePassword = true;
      updateData.tokenVersion = { increment: 1 };
      newGeneratedPassword = nextPass;
    }

    const updated = await prisma.student.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        rollNo: true,
        fullName: true,
        phone: true,
        courseName: true,
        batchTiming: true,
        admissionDate: true,
        teacherId: true,
        status: true,
        certId: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: newGeneratedPassword
        ? "Password reset and old student sessions revoked."
        : "Student record updated.",
      student: updated,
      resetCredentials: newGeneratedPassword
        ? { phone: updated.phone, password: newGeneratedPassword }
        : null,
    });
  } catch (error) {
    console.error("Admin student PATCH error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update student." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSessionFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    await prisma.student.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Student deleted from portal.",
    });
  } catch (error) {
    console.error("Admin student DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete student." },
      { status: 500 }
    );
  }
}
