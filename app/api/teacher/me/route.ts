import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateTeacher } from "@/lib/portal-auth";
import { getTodayIST, isDailyPinCurrentlyActive } from "@/lib/session";
import { ALL_COURSE_OPTIONS } from "@/lib/courses-helper";

export async function GET(req: Request) {
  try {
    const teacher = await authenticateTeacher(req);
    if (!teacher) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const todayIST = getTodayIST();
    const courseFilter = teacher.assignedCourses;

    const [students, projects, notes, announcements, dailyPin] = await Promise.all([
      // Strict Faculty Isolation: ONLY students explicitly assigned to this teacher
      prisma.student.findMany({
        where: { teacherId: teacher.id },
        orderBy: { fullName: "asc" },
        select: {
          id: true,
          rollNo: true,
          fullName: true,
          phone: true,
          courseSlug: true,
          courseName: true,
          batchTiming: true,
          admissionDate: true,
          status: true,
          certId: true,
          attendances: {
            orderBy: { date: "desc" },
            take: 120,
            select: {
              date: true,
              status: true,
              markedBy: true,
            },
          },
        },
      }),
      prisma.courseProject.findMany({
        where: {
          OR: [
            { teacherId: teacher.id },
            ...(courseFilter.length > 0 ? [{ courseSlug: { in: courseFilter } }] : []),
          ],
        },
        orderBy: { createdAt: "desc" },
        take: 100,
        include: {
          submissions: {
            where: {
              // Teacher ONLY sees submissions from THEIR assigned students
              student: { teacherId: teacher.id },
            },
            orderBy: { submittedAt: "desc" },
            include: {
              student: {
                select: {
                  id: true,
                  rollNo: true,
                  fullName: true,
                  courseName: true,
                  batchTiming: true,
                },
              },
            },
          },
        },
      }),
      prisma.dailyNote.findMany({
        where: {
          OR: [
            { uploadedById: teacher.id },
            ...(courseFilter.length > 0 ? [{ courseSlug: { in: courseFilter } }] : []),
          ],
        },
        orderBy: [{ noteDate: "desc" }, { createdAt: "desc" }],
        take: 100,
      }),
      prisma.courseAnnouncement.findMany({
        where: { courseSlug: { in: courseFilter } },
        orderBy: { createdAt: "desc" },
        take: 30,
      }),
      prisma.dailyAttendancePin.findUnique({ where: { date: todayIST } }),
    ]);

    const formattedStudents = students.map((s) => {
      const presentCount = s.attendances.filter((a) => a.status === "PRESENT").length;
      const markedCount = s.attendances.length;
      const todayRec = s.attendances.find((a) => a.date === todayIST) || null;
      return {
        id: s.id,
        rollNo: s.rollNo,
        fullName: s.fullName,
        phone: s.phone,
        courseSlug: s.courseSlug,
        courseName: s.courseName,
        batchTiming: s.batchTiming,
        admissionDate: s.admissionDate,
        status: s.status,
        certId: s.certId,
        presentCount,
        markedCount,
        attendancePercent:
          markedCount > 0 ? Math.round((presentCount / markedCount) * 100) : 0,
        todayStatus: todayRec?.status || null,
      };
    });

    const assignedCourseObjects = ALL_COURSE_OPTIONS.filter((c) =>
      teacher.assignedCourses.includes(c.slug)
    );

    const response = NextResponse.json({
      success: true,
      todayIST,
      teacher: {
        id: teacher.id,
        name: teacher.name,
        phone: teacher.phone,
        designation: teacher.designation,
        assignedCourses: assignedCourseObjects,
      },
      dailyPin:
        dailyPin && isDailyPinCurrentlyActive(dailyPin)
          ? {
              pinCode: dailyPin.pinCode,
              isActive: true,
              expiresAt: dailyPin.expiresAt,
            }
          : { pinCode: null, isActive: false, expiresAt: null },
      students: formattedStudents,
      projects,
      notes,
      announcements: courseFilter.length > 0 ? announcements : [],
    });

    response.headers.set("Cache-Control", "no-store, private");
    return response;
  } catch (error) {
    console.error("Teacher dashboard load error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load teacher portal." },
      { status: 500 }
    );
  }
}
