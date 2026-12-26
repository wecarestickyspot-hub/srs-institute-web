import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateTeacher } from "@/lib/portal-auth";
import { resolveCourse } from "@/lib/courses-helper";
import { sendPushToCourseStudents } from "@/lib/push";

export async function GET(req: Request) {
  try {
    const teacher = await authenticateTeacher(req);
    if (!teacher) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const holidays = await prisma.holiday.findMany({
      where: {
        OR: [{ scope: "ALL" }, { teacherId: teacher.id }],
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 100,
    });

    return NextResponse.json({ success: true, holidays });
  } catch (error) {
    console.error("Teacher holidays GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load class-off dates." },
      { status: 500 }
    );
  }
}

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
    const date = typeof body.date === "string" ? body.date.trim() : "";
    const reason =
      typeof body.reason === "string" && body.reason.trim()
        ? body.reason.trim().slice(0, 120)
        : "Faculty on leave — Class Off";

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid date (YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    let courseSlug: string | null = null;
    let courseName: string | null = null;
    const rawCourse = typeof body.courseSlug === "string" ? body.courseSlug.trim() : "";

    if (rawCourse && rawCourse !== "ALL") {
      const resolved = resolveCourse(rawCourse);
      if (!teacher.assignedCourses.includes(resolved.slug)) {
        return NextResponse.json(
          { success: false, message: "You can mark Class Off only for your assigned courses." },
          { status: 403 }
        );
      }
      courseSlug = resolved.slug;
      courseName = resolved.name;
    }

    const existing = await prisma.holiday.findFirst({
      where: {
        date,
        scope: "TEACHER",
        teacherId: teacher.id,
        courseSlug,
      },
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
            scope: "TEACHER",
            courseSlug,
            courseName,
            teacherId: teacher.id,
            teacherName: teacher.name,
            createdByRole: "TEACHER",
          },
        });

    if (courseSlug) {
      void sendPushToCourseStudents(courseSlug, {
        title: `Class Off (${courseName}): ${date}`,
        body: `${reason} — No absent will be counted.`,
        url: "/student",
        tag: `srs-teacher-off-${teacher.id}-${date}`,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Class Off saved for ${date}${courseName ? ` (${courseName})` : " (All your students)"}.`,
      holiday,
    });
  } catch (error) {
    console.error("Teacher holidays POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save Class Off." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const teacher = await authenticateTeacher(req);
    if (!teacher) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Class-off id is required." },
        { status: 400 }
      );
    }

    const existing = await prisma.holiday.findUnique({ where: { id } });
    if (
      !existing ||
      existing.teacherId !== teacher.id ||
      existing.createdByRole !== "TEACHER"
    ) {
      return NextResponse.json(
        { success: false, message: "You can remove only your own Class Off entries." },
        { status: 403 }
      );
    }

    await prisma.holiday.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Class Off entry removed.",
    });
  } catch (error) {
    console.error("Teacher holidays DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete Class Off." },
      { status: 500 }
    );
  }
}
