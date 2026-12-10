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
    const studentId = typeof body.studentId === "string" ? body.studentId : "";
    const status =
      body.status === "PRESENT" || body.status === "ABSENT" ? body.status : "";
    const date =
      typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
        ? body.date
        : getTodayIST();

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
