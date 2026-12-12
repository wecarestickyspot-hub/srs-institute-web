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
