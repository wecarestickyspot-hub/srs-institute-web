import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateTeacher } from "@/lib/portal-auth";
import { resolveCourse } from "@/lib/courses-helper";
import { sendPushToCourseStudents } from "@/lib/push";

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
    const courseRaw =
      typeof body.courseSlug === "string" ? body.courseSlug.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!courseRaw || !message) {
      return NextResponse.json(
        { success: false, message: "Course and notice message are required." },
        { status: 400 }
      );
    }

    // 1-Click broadcast to ALL students & courses assigned to this teacher
    if (courseRaw === "ALL") {
      const assignedStudents = await prisma.student.findMany({
        where: { teacherId: teacher.id },
        select: { courseSlug: true },
        distinct: ["courseSlug"],
      });

      const targetSlugs = Array.from(
        new Set([
          ...teacher.assignedCourses,
          ...assignedStudents.map((s) => s.courseSlug),
        ])
      ).filter(Boolean);

      if (targetSlugs.length === 0) {
        return NextResponse.json(
          { success: false, message: "No assigned courses or students found for your account." },
          { status: 400 }
        );
      }

      const resolvedCourses = targetSlugs.map((slug) => resolveCourse(slug));
      const created = await Promise.all(
        resolvedCourses.map((c) =>
          prisma.courseAnnouncement.create({
            data: {
              courseSlug: c.slug,
              courseName: c.name,
              message,
              authorName: teacher.name,
            },
          })
        )
      );

      for (const ann of created) {
        void sendPushToCourseStudents(ann.courseSlug, {
          title: `Notice from ${teacher.name}`,
          body: ann.message.slice(0, 120),
          url: "/student",
          tag: `srs-notice-${ann.courseSlug}`,
        });
      }

      return NextResponse.json({
        success: true,
        message: `Notice sent to ALL your assigned students across ${resolvedCourses.length} course(s)!`,
        count: created.length,
        announcements: created,
      });
    }

    const resolved = resolveCourse(courseRaw);
    if (!teacher.assignedCourses.includes(resolved.slug)) {
      return NextResponse.json(
        { success: false, message: "You can post notices only for your assigned courses." },
        { status: 403 }
      );
    }

    const announcement = await prisma.courseAnnouncement.create({
      data: {
        courseSlug: resolved.slug,
        courseName: resolved.name,
        message,
        authorName: teacher.name,
      },
    });

    void sendPushToCourseStudents(announcement.courseSlug, {
      title: `${announcement.courseName} Notice`,
      body: announcement.message.slice(0, 120),
      url: "/student",
      tag: `srs-notice-${announcement.courseSlug}`,
    });

    return NextResponse.json({
      success: true,
      message: `Notice posted for ${announcement.courseName} students!`,
      announcement,
    });
  } catch (error) {
    console.error("Teacher announcement POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to post notice." },
      { status: 500 }
    );
  }
}
