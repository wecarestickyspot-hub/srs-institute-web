import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";
import {
  getStudentSessionFromRequest,
  getTodayIST,
  isDailyPinCurrentlyActive,
} from "@/lib/session";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";

function safePinMatches(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  try {
    const session = await getStudentSessionFromRequest(req);
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    // Strict IDOR protection: verify student record exclusively by verified session.studentId
    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
      select: { id: true, status: true, tokenVersion: true },
    });

    if (!student || student.tokenVersion !== session.tokenVersion) {
      return NextResponse.json(
        { success: false, message: "Session expired. Please sign in again." },
        { status: 401 }
      );
    }

    if (student.status !== "ACTIVE") {
      return NextResponse.json(
        {
          success: false,
          message:
            student.status === "COMPLETED"
              ? "Your course is already completed. Daily attendance is closed."
              : "Your account is inactive. Please contact the institute.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const rawPin = typeof body.pin === "string" ? body.pin.trim() : "";

    if (!/^\d{4}$/.test(rawPin)) {
      return NextResponse.json(
        { success: false, message: "Please enter the 4-digit Classroom Attendance PIN." },
        { status: 400 }
      );
    }

    const todayIST = getTodayIST();
    const pinRateKey = `attendance-pin:${student.id}:${todayIST}`;
    const limit = checkRateLimit(pinRateKey, 6, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many wrong PIN attempts. Please wait ${Math.ceil(
            limit.retryAfterSec / 60
          )} minutes or ask your trainer in class.`,
        },
        { status: 429 }
      );
    }

    // Check if already marked today BEFORE checking PIN
    const existing = await prisma.attendance.findUnique({
      where: {
        studentId_date: {
          studentId: student.id,
          date: todayIST,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          alreadyMarked: true,
          message: `Attendance for today (${todayIST}) is already marked as ${existing.status}.`,
        },
        { status: 409 }
      );
    }

    // Verify today's classroom PIN
    const dailyPin = await prisma.dailyAttendancePin.findUnique({
      where: { date: todayIST },
    });

    if (!dailyPin || !isDailyPinCurrentlyActive(dailyPin)) {
      if (dailyPin && dailyPin.isActive) {
        await prisma.dailyAttendancePin.update({
          where: { id: dailyPin.id },
          data: { isActive: false },
        });
      }
      return NextResponse.json(
        {
          success: false,
          message:
            "Classroom attendance window is closed or auto-paused for today. Please ask your trainer in class.",
        },
        { status: 400 }
      );
    }

    if (!safePinMatches(rawPin, dailyPin.pinCode)) {
      return NextResponse.json(
        {
          success: false,
          message: "Incorrect Classroom PIN. Please check the PIN on your classroom board.",
        },
        { status: 400 }
      );
    }

    resetRateLimit(pinRateKey);

    const record = await prisma.attendance.create({
      data: {
        studentId: student.id,
        date: todayIST,
        status: "PRESENT",
        markedBy: "STUDENT_PIN",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Present marked for today! Keep up the great attendance.",
      record,
    });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { success: false, message: "Attendance is already marked for today." },
        { status: 409 }
      );
    }
    console.error("Student attendance error:", error);
    return NextResponse.json(
      { success: false, message: "Could not mark attendance. Please try again." },
      { status: 500 }
    );
  }
}
