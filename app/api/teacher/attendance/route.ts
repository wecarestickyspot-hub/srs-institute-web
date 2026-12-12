import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateTeacher } from "@/lib/portal-auth";
import { getTodayIST } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const teacher = await authenticateTeacher(req);
    if (!teacher) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const status =
      body.status === "PRESENT" || body.status === "ABSENT" ? body.status : "";
    const date =
      typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
        ? body.date
        : getTodayIST();

    // Bulk mark support for assigned students in a batch/course
    if (Array.isArray(body.studentIds)) {
      const requestedIds: string[] = Array.from(
        new Set(
          (body.studentIds as unknown[])
            .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
            .map((id) => id.trim())
        )
      );

      if (requestedIds.length === 0 || !status) {
        return NextResponse.json(
          { success: false, message: "Select at least one student and valid status." },
          { status: 400 }
        );
      }

      // Strict faculty ownership verification for every requested student
      const ownedStudents = await prisma.student.findMany({
        where: { id: { in: requestedIds }, teacherId: teacher.id },
        select: { id: true },
      });

      if (ownedStudents.length !== requestedIds.length) {
        return NextResponse.json(
          {
            success: false,
            message: "Access denied: one or more selected students are not assigned to you.",
          },
          { status: 403 }
        );
      }

      await prisma.$transaction(
        ownedStudents.map((s) =>
          prisma.attendance.upsert({
            where: { studentId_date: { studentId: s.id, date } },
            update: { status, markedBy: "TEACHER" },
            create: { studentId: s.id, date, status, markedBy: "TEACHER" },
          })
        )
      );

      return NextResponse.json({
        success: true,
        count: ownedStudents.length,
        message: `Marked ${ownedStudents.length} students as ${status} for ${date}.`,
      });
    }

    const studentId = typeof body.studentId === "string" ? body.studentId : "";

    if (!studentId || !status) {
      return NextResponse.json(
        { success: false, message: "Valid studentId and status required." },
        { status: 400 }
      );
    }

    // Strict IDOR / Ownership check: verify student belongs to THIS teacher
    const student = await prisma.student.findFirst({
      where: { id: studentId, teacherId: teacher.id },
      select: { id: true, fullName: true },
    });

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          message: "You can mark attendance only for students assigned to you.",
        },
        { status: 403 }
      );
    }

    const record = await prisma.attendance.upsert({
      where: {
        studentId_date: { studentId: student.id, date },
      },
      update: { status, markedBy: "TEACHER" },
      create: { studentId: student.id, date, status, markedBy: "TEACHER" },
    });

    return NextResponse.json({
      success: true,
      message: `Marked ${student.fullName} as ${status} for ${date}.`,
      record,
    });
  } catch (error) {
    console.error("Teacher attendance POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update attendance." },
      { status: 500 }
    );
  }
}
