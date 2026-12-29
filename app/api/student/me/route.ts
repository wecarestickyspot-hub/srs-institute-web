import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { coursesData } from "@/data/courses";
import {
  STUDENT_COOKIE_NAME,
  getStudentSessionFromRequest,
  getTodayIST,
} from "@/lib/session";
import {
  DEFAULT_CAMPUS_LAT,
  DEFAULT_CAMPUS_LNG,
  DEFAULT_CAMPUS_RADIUS_METERS,
  DEFAULT_CLOSE_HOUR_IST,
  DEFAULT_OPEN_HOUR_IST,
  getCampusScheduleStatusIST,
} from "@/lib/geo";
import { buildHolidayMapForStudent, findMatchingHolidayForStudent } from "@/lib/holidays";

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
        createdAt: true,
        totalClasses: true,
        status: true,
        certId: true,
        tokenVersion: true,
        teacherId: true,
        teacher: {
          select: {
            id: true,
            name: true,
            designation: true,
          },
        },
        attendances: {
          orderBy: { date: "desc" },
          take: 400,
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

    const [campusConfig, certificate, dailyNotes, projects, announcements, holidays, moduleProgress] =
      await Promise.all([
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
        // Only notes for THIS student's enrolled course
        prisma.dailyNote.findMany({
          where: { courseSlug: student.courseSlug },
          orderBy: [{ noteDate: "desc" }, { createdAt: "desc" }],
          take: 100,
          select: {
            id: true,
            title: true,
            topic: true,
            category: true,
            description: true,
            noteDate: true,
            courseSlug: true,
            courseName: true,
            attachmentId: true,
            attachmentName: true,
            externalUrl: true,
            uploaderName: true,
            createdAt: true,
            attachments: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                fileId: true,
                fileName: true,
                fileSize: true,
                mimeType: true,
                order: true,
              },
            },
          },
        }),
        // Only projects for THIS student's enrolled course, with ONLY THIS student's submission
        prisma.courseProject.findMany({
          where: { courseSlug: student.courseSlug },
          orderBy: { createdAt: "desc" },
          take: 50,
          select: {
            id: true,
            title: true,
            description: true,
            courseSlug: true,
            courseName: true,
            dueDate: true,
            attachmentId: true,
            attachmentName: true,
            externalUrl: true,
            teacherName: true,
            createdAt: true,
            submissions: {
              where: { studentId: student.id },
              select: {
                id: true,
                submissionLink: true,
                attachmentId: true,
                attachmentName: true,
                studentNote: true,
                status: true,
                teacherFeedback: true,
                submittedAt: true,
                updatedAt: true,
              },
            },
          },
        }),
        // Only notices for THIS student's enrolled course
        prisma.courseAnnouncement.findMany({
          where: { courseSlug: student.courseSlug },
          orderBy: { createdAt: "desc" },
          take: 10,
        }),
        // Holidays & Class Off applicable to this student
        prisma.holiday.findMany({
          where: {
            OR: [
              { scope: "ALL" },
              { scope: "COURSE", courseSlug: student.courseSlug },
              ...(student.teacherId
                ? [{ scope: "TEACHER", teacherId: student.teacherId }]
                : []),
            ],
          },
          orderBy: { date: "desc" },
          take: 200,
        }),
        prisma.courseModuleProgress.findMany({
          where: { courseSlug: student.courseSlug, completed: true },
          select: {
            moduleIndex: true,
            moduleTitle: true,
            completed: true,
            updatedBy: true,
          },
        }),
      ]);

    const holidayMap = buildHolidayMapForStudent(
      holidays,
      student.courseSlug,
      student.teacherId
    );
    const todayHoliday = findMatchingHolidayForStudent(
      holidays,
      todayIST,
      student.courseSlug,
      student.teacherId
    );

    // Compute app enrollment date (IST) so older pre-app students NEVER get false ABSENT before app existed
    const appEnrolledIST = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(student.createdAt);
    const trackingStartDate =
      /^\d{4}-\d{2}-\d{2}$/.test(student.admissionDate) &&
      student.admissionDate > appEnrolledIST
        ? student.admissionDate
        : appEnrolledIST;

    // Compute accurate Mon–Sat attendance excluding Sundays & Holidays (ONLY from trackingStartDate onwards)
    const attendanceMap = new Map<string, string>();
    for (const a of student.attendances) {
      attendanceMap.set(a.date, a.status);
    }

    let presentDays = 0;
    let absentDays = 0;

    // Count explicit records placed before trackingStartDate (if teacher/admin backfilled)
    for (const a of student.attendances) {
      if (a.date < trackingStartDate) {
        if (a.status === "PRESENT") presentDays += 1;
        else if (a.status === "ABSENT") absentDays += 1;
      }
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(trackingStartDate)) {
      const [ay, am, ad] = trackingStartDate.split("-").map(Number);
      const [ty, tm, td] = todayIST.split("-").map(Number);
      const cursor = new Date(Date.UTC(ay, am - 1, ad));
      const end = new Date(Date.UTC(ty, tm - 1, td));

      while (cursor.getTime() <= end.getTime()) {
        const isoDate = `${cursor.getUTCFullYear()}-${String(
          cursor.getUTCMonth() + 1
        ).padStart(2, "0")}-${String(cursor.getUTCDate()).padStart(2, "0")}`;
        const weekday = cursor.getUTCDay(); // 0 = Sunday (Coaching Off)

        if (weekday !== 0 && !holidayMap.has(isoDate)) {
          const recStatus = attendanceMap.get(isoDate);
          if (recStatus === "PRESENT") {
            presentDays += 1;
          } else if (recStatus === "ABSENT") {
            absentDays += 1;
          } else if (isoDate < todayIST) {
            absentDays += 1;
          }
        }

        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }
    } else {
      presentDays = student.attendances.filter((a) => a.status === "PRESENT").length;
      absentDays = student.attendances.filter((a) => a.status === "ABSENT").length;
    }

    const totalMarked = presentDays + absentDays;
    const attendancePercent =
      totalMarked > 0 ? Math.round((presentDays / totalMarked) * 100) : 0;

    const matchedCourse = coursesData.find(
      (c) =>
        c.slug === student.courseSlug ||
        c.name.toLowerCase() === student.courseName.toLowerCase()
    );

    const formattedProjects = projects.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      courseSlug: p.courseSlug,
      courseName: p.courseName,
      dueDate: p.dueDate,
      attachmentId: p.attachmentId,
      attachmentName: p.attachmentName,
      externalUrl: p.externalUrl,
      teacherName: p.teacherName,
      createdAt: p.createdAt,
      mySubmission: p.submissions[0] || null,
    }));

    const schedule = getCampusScheduleStatusIST(campusConfig);

    const response = NextResponse.json({
      success: true,
      todayIST,
      campusAttendance: {
        isEnabled: campusConfig.isEnabled,
        scheduleOpen: schedule.open,
        scheduleReason: schedule.reason,
        radiusMeters: campusConfig.radiusMeters,
        openHourIST: campusConfig.openHourIST,
        closeHourIST: campusConfig.closeHourIST,
        allowSunday: campusConfig.allowSunday,
      },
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
        trackingStartDate,
        totalClasses: student.totalClasses,
        status: student.status,
        assignedTeacher: student.teacher,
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
      holidays: Array.from(holidayMap.values()),
      todayHoliday,
      dailyNotes,
      projects: formattedProjects,
      announcements,
      moduleProgress,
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
