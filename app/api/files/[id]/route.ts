import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  authenticateAdmin,
  authenticateStudent,
  authenticateTeacher,
} from "@/lib/portal-auth";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const [admin, teacher, student] = await Promise.all([
      authenticateAdmin(req),
      authenticateTeacher(req),
      authenticateStudent(req),
    ]);

    if (!admin && !teacher && !student) {
      return NextResponse.json(
        { success: false, message: "Unauthorized file access." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const file = await prisma.uploadedFile.findUnique({
      where: { id },
    });

    if (!file) {
      return NextResponse.json(
        { success: false, message: "File not found." },
        { status: 404 }
      );
    }

    let authorized = Boolean(admin);

    if (!authorized && teacher) {
      if (
        file.uploadedById === teacher.id ||
        (file.uploadedByRole !== "STUDENT" &&
          teacher.assignedCourses.includes(file.courseSlug))
      ) {
        authorized = true;
      } else if (file.uploadedByRole === "STUDENT") {
        // Teacher can view student submission files ONLY for students assigned to this teacher
        const uploaderStudent = await prisma.student.findUnique({
          where: { id: file.uploadedById },
          select: { teacherId: true },
        });
        authorized = uploaderStudent?.teacherId === teacher.id;
      }
    }

    if (!authorized && student) {
      // Student can download course materials for THEIR course, or their OWN submitted files
      if (
        (file.uploadedByRole !== "STUDENT" && file.courseSlug === student.courseSlug) ||
        (file.uploadedByRole === "STUDENT" && file.uploadedById === student.id)
      ) {
        authorized = true;
      }
    }

    if (!authorized) {
      return NextResponse.json(
        { success: false, message: "Access denied for this file." },
        { status: 403 }
      );
    }

    return new NextResponse(new Uint8Array(file.data), {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${file.fileName}"`,
        "Content-Length": String(file.fileSize),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store, private",
      },
    });
  } catch (error) {
    console.error("File download error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to download file." },
      { status: 500 }
    );
  }
}
