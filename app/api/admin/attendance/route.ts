import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSessionFromRequest, getTodayIST } from "@/lib/session";
import {
  DEFAULT_CAMPUS_LAT,
  DEFAULT_CAMPUS_LNG,
  DEFAULT_CAMPUS_RADIUS_METERS,
  DEFAULT_CLOSE_HOUR_IST,
  DEFAULT_OPEN_HOUR_IST,
  getCampusScheduleStatusIST,
} from "@/lib/geo";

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

    const [campusConfig, students] = await Promise.all([
      prisma.campusAttendanceConfig.upsert({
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
      }),
      prisma.student.findMany({
        where: { status: { in: ["ACTIVE", "COMPLETED"] } },
        orderBy: { fullName: "asc" },
        select: {
          id: true,
          rollNo: true,
          fullName: true,
          phone: true,
          courseSlug: true,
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

    const scheduleStatus = getCampusScheduleStatusIST(campusConfig);

    const register = students.map((s) => ({
      id: s.id,
      rollNo: s.rollNo,
      fullName: s.fullName,
      phone: s.phone,
      courseSlug: s.courseSlug,
      courseName: s.courseName,
      batchTiming: s.batchTiming,
      studentStatus: s.status,
      todayAttendance: s.attendances[0] || null,
    }));

    return NextResponse.json({
      success: true,
      date: targetDate,
      campusConfig: {
        ...campusConfig,
        scheduleOpen: scheduleStatus.open,
        scheduleReason: scheduleStatus.reason,
      },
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

    if (action === "update_gps_config") {
      const existingCfg = await prisma.campusAttendanceConfig.upsert({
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

      const isEnabled =
        typeof body.isEnabled === "boolean" ? body.isEnabled : existingCfg.isEnabled;
      const latitude =
        typeof body.latitude === "number" && Number.isFinite(body.latitude) && Math.abs(body.latitude) <= 90
          ? body.latitude
          : existingCfg.latitude;
      const longitude =
        typeof body.longitude === "number" && Number.isFinite(body.longitude) && Math.abs(body.longitude) <= 180
          ? body.longitude
          : existingCfg.longitude;
      const rawRadius = Number(body.radiusMeters);
      const radiusMeters =
        Number.isInteger(rawRadius) && rawRadius >= 30 && rawRadius <= 2000
          ? rawRadius
          : existingCfg.radiusMeters;
      const rawOpen = Number(body.openHourIST);
      const openHourIST =
        Number.isInteger(rawOpen) && rawOpen >= 0 && rawOpen <= 23
          ? rawOpen
          : existingCfg.openHourIST;
      const rawClose = Number(body.closeHourIST);
      const closeHourIST =
        Number.isInteger(rawClose) && rawClose >= 1 && rawClose <= 24 && rawClose > openHourIST
          ? rawClose
          : existingCfg.closeHourIST;
      const allowSunday =
        typeof body.allowSunday === "boolean" ? body.allowSunday : existingCfg.allowSunday;

      const updated = await prisma.campusAttendanceConfig.update({
        where: { id: "default" },
        data: {
          isEnabled,
          latitude,
          longitude,
          radiusMeters,
          openHourIST,
          closeHourIST,
          allowSunday,
        },
      });

      const schedule = getCampusScheduleStatusIST(updated);

      return NextResponse.json({
        success: true,
        message: updated.isEnabled
          ? `Campus GPS attendance updated (${updated.radiusMeters}m radius).`
          : "Campus GPS attendance paused.",
        campusConfig: {
          ...updated,
          scheduleOpen: schedule.open,
          scheduleReason: schedule.reason,
        },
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

    if (action === "bulk_mark") {
      const requestedIds: string[] = Array.isArray(body.studentIds)
        ? Array.from(
            new Set(
              (body.studentIds as unknown[])
                .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
                .map((id) => id.trim())
            )
          )
        : [];
      const date =
        typeof body.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
          ? body.date
          : todayIST;
      const status =
        body.status === "ABSENT" || body.status === "PRESENT" ? body.status : "";

      if (requestedIds.length === 0 || !status) {
        return NextResponse.json(
          { success: false, message: "Select at least one student and valid status." },
          { status: 400 }
        );
      }

      const validStudents = await prisma.student.findMany({
        where: { id: { in: requestedIds }, status: { in: ["ACTIVE", "COMPLETED"] } },
        select: { id: true },
      });

      if (validStudents.length === 0) {
        return NextResponse.json(
          { success: false, message: "No valid students found for bulk marking." },
          { status: 400 }
        );
      }

      await prisma.$transaction(
        validStudents.map((s) =>
          prisma.attendance.upsert({
            where: { studentId_date: { studentId: s.id, date } },
            update: { status, markedBy: "ADMIN" },
            create: { studentId: s.id, date, status, markedBy: "ADMIN" },
          })
        )
      );

      return NextResponse.json({
        success: true,
        count: validStudents.length,
        message: `Bulk marked ${validStudents.length} students as ${status} for ${date}.`,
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
