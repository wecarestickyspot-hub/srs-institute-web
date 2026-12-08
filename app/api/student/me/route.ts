import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { coursesData } from "@/data/courses";
import {
  STUDENT_COOKIE_NAME,
  getStudentSessionFromRequest,
  getTodayIST,
  isDailyPinCurrentlyActive,
} from "@/lib/session";

export async function GET(req: Request) {
  try {
    const session = await getStudentSessionFromRequest(req);
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    // Strict IDOR prevention: ONLY query using verified session.studentId
    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
      select: {
        id: true,
        rollNo: true,
        fullName: true,
        phone: true,
        email: true,
        mustChangePassword: true,
        courseSlug: true,
        courseName: true,
        batchTiming: true,
        admissionDate: true,
        totalClasses: true,
        status: true,
        certId: true,
        tokenVersion: true,
        attendances: {
          orderBy: { date: "desc" },
          take: 120,
          select: {
            id: true,
            date: true,
            status: true,
            markedBy: true,
            markedAt: true,
          },
        },
      },
    });

    if (
      !student ||
      student.tokenVersion !== session.tokenVersion ||
      student.status === "SUSPENDED"
    ) {
      const res = NextResponse.json(
        { success: false, message: "Session expired or inactive. Please sign in again." },
        { status: 401 }
      );
      res.cookies.delete(STUDENT_COOKIE_NAME);
      return res;
    }

    const todayIST = getTodayIST();
    const todayAttendance =
      student.attendances.find((a) => a.date === todayIST) || null;

    const [dailyPin, certificate] = await Promise.all([
      prisma.dailyAttendancePin.findUnique({
        where: { date: todayIST },
        select: { isActive: true, expiresAt: true },
      }),
      student.certId
        ? prisma.certificate.findUnique({
            where: { certId: student.certId },
            select: {
              certId: true,
              studentName: true,
              course: true,
              issueDate: true,
              grade: true,
            },
          })
        : Promise.resolve(null),
    ]);

    const presentDays = student.attendances.filter(
      (a) => a.status === "PRESENT"
    ).length;
    const absentDays = student.attendances.filter(
      (a) => a.status === "ABSENT"
    ).length;
    const totalMarked = presentDays + absentDays;
    const attendancePercent =
      totalMarked > 0 ? Math.round((presentDays / totalMarked) * 100) : 0;

    const matchedCourse = coursesData.find(
      (c) =>
        c.slug === student.courseSlug ||
        c.name.toLowerCase() === student.courseName.toLowerCase()
    );

    const response = NextResponse.json({
      success: true,
      todayIST,
      pinSessionOpen: isDailyPinCurrentlyActive(dailyPin),
      pinExpiresAt: dailyPin?.expiresAt || null,
      student: {
        rollNo: student.rollNo,
        fullName: student.fullName,
        phone: student.phone,
        email: student.email,
        mustChangePassword: student.mustChangePassword,
        courseSlug: student.courseSlug,
        courseName: student.courseName,
        batchTiming: student.batchTiming,
        admissionDate: student.admissionDate,
        totalClasses: student.totalClasses,
        status: student.status,
      },
      courseDetails: matchedCourse
        ? {
            duration: matchedCourse.duration,
            level: matchedCourse.level,
            tools: matchedCourse.tools,
            syllabus: matchedCourse.curriculum,
          }
        : null,
      attendanceStats: {
        presentDays,
        absentDays,
        totalMarked,
        attendancePercent,
        todayMarked: Boolean(todayAttendance),
        todayRecord: todayAttendance,
      },
      attendances: student.attendances,
      certificate,
    });

    response.headers.set("Cache-Control", "no-store, private");
    return response;
  } catch (error) {
    console.error("Student profile fetch error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load student profile." },
      { status: 500 }
    );
  }
}
