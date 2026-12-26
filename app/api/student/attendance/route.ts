import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStudentSessionFromRequest, getTodayIST } from "@/lib/session";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";
import {
  DEFAULT_CAMPUS_LAT,
  DEFAULT_CAMPUS_LNG,
  DEFAULT_CAMPUS_RADIUS_METERS,
  DEFAULT_CLOSE_HOUR_IST,
  DEFAULT_OPEN_HOUR_IST,
  calculateDistanceMeters,
  getCampusScheduleStatusIST,
} from "@/lib/geo";
import { findMatchingHolidayForStudent } from "@/lib/holidays";

export async function POST(req: Request) {
  try {
    const session = await getStudentSessionFromRequest(req);
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
      select: { id: true, status: true, tokenVersion: true, courseSlug: true, teacherId: true },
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
    const latitude = typeof body.latitude === "number" ? body.latitude : Number(body.latitude);
    const longitude = typeof body.longitude === "number" ? body.longitude : Number(body.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180 ||
      (latitude === 0 && longitude === 0)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid GPS location is required. Please enable Location access and try again.",
        },
        { status: 400 }
      );
    }

    const todayIST = getTodayIST();
    const rateKey = `attendance-gps:${student.id}:${todayIST}`;
    const limit = checkRateLimit(rateKey, 15, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many location checks. Please wait ${Math.ceil(
            limit.retryAfterSec / 60
          )} minutes or ask your faculty in class.`,
        },
        { status: 429 }
      );
    }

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

    // Block check-in gracefully if today is an Institute Holiday or Student's Class Off
    const todayHolidays = await prisma.holiday.findMany({
      where: { date: todayIST },
    });
    const matchedHoliday = findMatchingHolidayForStudent(
      todayHolidays,
      todayIST,
      student.courseSlug,
      student.teacherId
    );
    if (matchedHoliday) {
      return NextResponse.json(
        {
          success: false,
          message:
            matchedHoliday.scope === "ALL"
              ? `Today is an Institute Holiday (${matchedHoliday.reason}). No attendance required!`
              : `Your class is OFF today (${matchedHoliday.reason}). No absent will be counted.`,
        },
        { status: 403 }
      );
    }

    const config = await prisma.campusAttendanceConfig.upsert({
      where: { id: "default" },
      update: {},
      create: {
        id: "default",
        isEnabled: true,
        latitude: DEFAULT_CAMPUS_LAT,
        longitude: DEFAULT_CAMPUS_LNG,
        radiusMeters: DEFAULT_CAMPUS_RADIUS_METERS,
        openHourIST: DEFAULT_OPEN_HOUR_IST,
        closeHourIST: DEFAULT_CLOSE_HOUR_IST,
        allowSunday: false,
      },
    });

    const schedule = getCampusScheduleStatusIST(config);
    if (!schedule.open) {
      return NextResponse.json(
        {
          success: false,
          message: schedule.reason,
        },
        { status: 403 }
      );
    }

    const distanceMeters = Math.round(
      calculateDistanceMeters(latitude, longitude, config.latitude, config.longitude)
    );

    if (distanceMeters > config.radiusMeters) {
      return NextResponse.json(
        {
          success: false,
          distanceMeters,
          allowedRadiusMeters: config.radiusMeters,
          message: `You appear to be ~${distanceMeters}m away from SRS Computer Institute campus (allowed range: ${config.radiusMeters}m). Please mark attendance inside the institute.`,
        },
        { status: 403 }
      );
    }

    resetRateLimit(rateKey);

    const record = await prisma.attendance.create({
      data: {
        studentId: student.id,
        date: todayIST,
        status: "PRESENT",
        markedBy: "STUDENT_GPS",
      },
    });

    return NextResponse.json({
      success: true,
      distanceMeters,
      message: `Present marked automatically (${distanceMeters}m from campus)! Keep up the great attendance.`,
      record,
    });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { success: false, message: "Attendance is already marked for today." },
        { status: 409 }
      );
    }
    console.error("Student GPS attendance error:", error);
    return NextResponse.json(
      { success: false, message: "Could not mark attendance. Please try again." },
      { status: 500 }
    );
  }
}
