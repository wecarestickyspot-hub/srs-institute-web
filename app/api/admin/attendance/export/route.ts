import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSessionFromRequest, getTodayIST } from "@/lib/session";
import { buildMonthlyAttendanceCsv } from "@/lib/csv";

export async function GET(req: Request) {
  try {
    const admin = await getAdminSessionFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const rawMonth = searchParams.get("month")?.trim() || "";
    const month = /^\d{4}-\d{2}$/.test(rawMonth) ? rawMonth : getTodayIST().slice(0, 7);
    const courseSlug = searchParams.get("course")?.trim() || "";
    const batchTiming = searchParams.get("batch")?.trim() || "";

    const whereClause: Record<string, unknown> = {
      status: { in: ["ACTIVE", "COMPLETED"] },
    };
    if (courseSlug && courseSlug !== "ALL") {
      whereClause.courseSlug = courseSlug;
    }
    if (batchTiming && batchTiming !== "ALL") {
      whereClause.batchTiming = batchTiming;
    }

    const students = await prisma.student.findMany({
      where: whereClause,
      orderBy: [{ batchTiming: "asc" }, { fullName: "asc" }],
      select: {
        rollNo: true,
        fullName: true,
        phone: true,
        courseName: true,
        batchTiming: true,
        status: true,
        attendances: {
          where: { date: { startsWith: `${month}-` } },
          select: { date: true, status: true },
        },
      },
    });

    const csv = buildMonthlyAttendanceCsv(month, students);
    const fileLabel = courseSlug && courseSlug !== "ALL" ? `${courseSlug}-${month}` : month;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="SRS-Attendance-Register-${fileLabel}.csv"`,
        "Cache-Control": "no-store, private",
      },
    });
  } catch (error) {
    console.error("Admin attendance CSV export error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to export attendance register." },
      { status: 500 }
    );
  }
}
