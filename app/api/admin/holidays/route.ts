import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSessionFromRequest } from "@/lib/session";
import { resolveCourse } from "@/lib/courses-helper";
import {
  sendPushToAllActiveStudents,
  sendPushToCourseStudents,
} from "@/lib/push";

export async function GET(req: Request) {
  try {
    const admin = await getAdminSessionFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const holidays = await prisma.holiday.findMany({
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 200,
    });

    return NextResponse.json({ success: true, holidays });
  } catch (error) {
    console.error("Admin holidays GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load holidays." },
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
    const date = typeof body.date === "string" ? body.date.trim() : "";
    const reason =
      typeof body.reason === "string" && body.reason.trim()
        ? body.reason.trim().slice(0, 120)
        : "";
    const scope =
      body.scope === "COURSE" || body.scope === "TEACHER" ? body.scope : "ALL";

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid date (YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    if (!reason) {
      return NextResponse.json(
        { success: false, message: "Please enter a holiday / class-off reason." },
        { status: 400 }
      );
    }

    let courseSlug: string | null = null;
    let courseName: string | null = null;
    let teacherId: string | null = null;
    let teacherName: string | null = null;

    if (scope === "COURSE") {
      const rawCourse = typeof body.courseSlug === "string" ? body.courseSlug.trim() : "";
      if (!rawCourse) {
        return NextResponse.json(
          { success: false, message: "Please select a course for Class Off." },
          { status: 400 }
        );
      }
      const resolved = resolveCourse(rawCourse);
      courseSlug = resolved.slug;
      courseName = resolved.name;
    }

    if (scope === "TEACHER") {
      const rawTeacherId = typeof body.teacherId === "string" ? body.teacherId.trim() : "";
      if (!rawTeacherId) {
        return NextResponse.json(
          { success: false, message: "Please select a faculty teacher for Class Off." },
          { status: 400 }
        );
      }
      const teacher = await prisma.teacher.findUnique({
        where: { id: rawTeacherId },
        select: { id: true, name: true },
      });
      if (!teacher) {
        return NextResponse.json(
          { success: false, message: "Selected teacher not found." },
          { status: 404 }
        );
      }
      teacherId = teacher.id;
      teacherName = teacher.name;

      if (typeof body.courseSlug === "string" && body.courseSlug.trim()) {
        const resolved = resolveCourse(body.courseSlug.trim());
        courseSlug = resolved.slug;
        courseName = resolved.name;
      }
    }

    // Prevent duplicate identical entry
    const existing = await prisma.holiday.findFirst({
      where: { date, scope, courseSlug, teacherId },
    });

    const holiday = existing
      ? await prisma.holiday.update({
          where: { id: existing.id },
          data: { reason },
        })
      : await prisma.holiday.create({
          data: {
            date,
            reason,
            scope,
            courseSlug,
            courseName,
            teacherId,
            teacherName,
            createdByRole: "ADMIN",
          },
        });

    if (scope === "ALL") {
      void sendPushToAllActiveStudents({
        title: `Institute Holiday: ${date}`,
        body: `${reason} — No absent will be counted for this date.`,
        url: "/student",
        tag: `srs-holiday-${date}`,
      });
    } else if (scope === "COURSE" && courseSlug) {
      void sendPushToCourseStudents(courseSlug, {
        title: `Class Off (${courseName}): ${date}`,
        body: `${reason} — Attendance will not be marked absent.`,
        url: "/student",
        tag: `srs-classoff-${courseSlug}-${date}`,
      });
    }

    return NextResponse.json({
      success: true,
      message:
        scope === "ALL"
          ? `Institute holiday marked for ${date} (${reason}).`
          : `Class Off marked for ${date} (${reason}).`,
      holiday,
    });
  } catch (error) {
    console.error("Admin holidays POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save holiday." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await getAdminSessionFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Holiday id is required." },
        { status: 400 }
      );
    }

    await prisma.holiday.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Holiday / Class Off removed.",
    });
  } catch (error) {
    console.error("Admin holidays DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete holiday." },
      { status: 500 }
    );
  }
}
