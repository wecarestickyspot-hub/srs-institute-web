import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSessionFromRequest } from "@/lib/session";
import { generateTempPassword, hashPassword } from "@/lib/password";
import { resolveCourse } from "@/lib/courses-helper";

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

    const existing = await prisma.teacher.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Teacher not found." },
        { status: 404 }
      );
    }

    const updateData: Record<string, unknown> = {};
    let newGeneratedPassword: string | null = null;

    if (typeof body.name === "string" && body.name.trim()) {
      updateData.name = body.name.trim();
    }
    if (typeof body.designation === "string" && body.designation.trim()) {
      updateData.designation = body.designation.trim();
    }
    if (typeof body.isActive === "boolean") {
      updateData.isActive = body.isActive;
      if (!body.isActive) {
        updateData.tokenVersion = { increment: 1 };
      }
    }
    if (Array.isArray(body.assignedCourses)) {
      updateData.assignedCourses = Array.from(
        new Set(
          (body.assignedCourses as unknown[])
            .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
            .map((c) => resolveCourse(c).slug)
        )
      );
    }
    if (body.resetPassword === true) {
      const nextPass =
        typeof body.newPassword === "string" && body.newPassword.trim().length >= 6
          ? body.newPassword.trim()
          : generateTempPassword(8);
      updateData.passwordHash = hashPassword(nextPass);
      updateData.tokenVersion = { increment: 1 };
      newGeneratedPassword = nextPass;
    }

    const updated = await prisma.teacher.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        phone: true,
        designation: true,
        assignedCourses: true,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: newGeneratedPassword
        ? "Teacher password reset & previous sessions revoked."
        : "Faculty profile updated.",
      teacher: updated,
      resetCredentials: newGeneratedPassword
        ? { name: updated.name, phone: updated.phone, password: newGeneratedPassword }
        : null,
    });
  } catch (error) {
    console.error("Admin teacher PATCH error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update teacher." },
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
    await prisma.teacher.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Teacher removed." });
  } catch (error) {
    console.error("Admin teacher DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete teacher." },
      { status: 500 }
    );
  }
}
