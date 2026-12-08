import { NextResponse } from "next/server";
import { randomInt } from "crypto";
import { prisma } from "@/lib/prisma";
import { getAdminSessionFromRequest, getTodayIST } from "@/lib/session";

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
    const targetDate = searchParams.get("date")?.trim() || getTodayIST();

    const [dailyPin, students] = await Promise.all([
      prisma.dailyAttendancePin.findUnique({ where: { date: targetDate } }),
      prisma.student.findMany({
        where: { status: { in: ["ACTIVE", "COMPLETED"] } },
        orderBy: { fullName: "asc" },
        select: {
          id: true,
          rollNo: true,
          fullName: true,
          phone: true,
          courseName: true,
          batchTiming: true,
          status: true,
          attendances: {
            where: { date: targetDate },
            select: {
              id: true,
              status: true,
              markedBy: true,
              markedAt: true,
            },
          },
        },
      }),
    ]);

    const register = students.map((s) => ({
      id: s.id,
      rollNo: s.rollNo,
      fullName: s.fullName,
      phone: s.phone,
      courseName: s.courseName,
      batchTiming: s.batchTiming,
      studentStatus: s.status,
      todayAttendance: s.attendances[0] || null,
    }));

    return NextResponse.json({
      success: true,
      date: targetDate,
      dailyPin: dailyPin
        ? {
            pinCode: dailyPin.pinCode,
            isActive: dailyPin.isActive,
            updatedAt: dailyPin.updatedAt,
          }
        : null,
      register,
    });
  } catch (error) {
    console.error("Admin attendance GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load attendance data." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const admin = await getAdminSessionFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const action = body.action;
    const todayIST = getTodayIST();

    if (action === "generate_pin") {
      const pinCode = String(randomInt(1000, 10000));
      const dailyPin = await prisma.dailyAttendancePin.upsert({
        where: { date: todayIST },
        update: { pinCode, isActive: true },
        create: { date: todayIST, pinCode, isActive: true },
      });

      return NextResponse.json({
        success: true,
        message: `Today's Classroom PIN (${dailyPin.pinCode}) is now active!`,
        dailyPin,
      });
    }

    if (action === "toggle_pin") {
      const existing = await prisma.dailyAttendancePin.findUnique({
        where: { date: todayIST },
      });
      if (!existing) {
        const pinCode = String(randomInt(1000, 10000));
        const created = await prisma.dailyAttendancePin.create({
          data: { date: todayIST, pinCode, isActive: true },
        });
        return NextResponse.json({
          success: true,
          message: `Classroom PIN (${created.pinCode}) activated.`,
          dailyPin: created,
        });
      }

      const updated = await prisma.dailyAttendancePin.update({
        where: { date: todayIST },
        data: { isActive: !existing.isActive },
      });

      return NextResponse.json({
        success: true,
        message: updated.isActive
          ? "Classroom attendance PIN resumed."
          : "Classroom attendance PIN paused.",
        dailyPin: updated,
      });
    }

    if (action === "mark_student") {
      const studentId = typeof body.studentId === "string" ? body.studentId : "";
      const date =
        typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
          ? body.date
          : todayIST;
      const status =
        body.status === "ABSENT" || body.status === "PRESENT" ? body.status : "";

      if (!studentId || !status) {
        return NextResponse.json(
          { success: false, message: "Valid studentId and status are required." },
          { status: 400 }
        );
      }

      const record = await prisma.attendance.upsert({
        where: {
          studentId_date: { studentId, date },
        },
        update: {
          status,
          markedBy: "ADMIN",
        },
        create: {
          studentId,
          date,
          status,
          markedBy: "ADMIN",
        },
      });

      return NextResponse.json({
        success: true,
        message: `Marked ${status} for ${date}.`,
        record,
      });
    }

    return NextResponse.json(
      { success: false, message: "Unknown attendance action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Admin attendance POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to process attendance action." },
      { status: 500 }
    );
  }
}
