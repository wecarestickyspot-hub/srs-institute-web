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
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const courseRaw =
      typeof body.courseSlug === "string" ? body.courseSlug.trim() : "";
    const dueDate =
      typeof body.dueDate === "string" && body.dueDate.trim()
        ? body.dueDate.trim()
        : null;
    const attachmentId =
      typeof body.attachmentId === "string" && body.attachmentId.trim()
        ? body.attachmentId.trim()
        : null;
    const attachmentName =
      typeof body.attachmentName === "string" && body.attachmentName.trim()
        ? body.attachmentName.trim()
        : null;
    const externalUrl =
      typeof body.externalUrl === "string" && body.externalUrl.trim()
        ? body.externalUrl.trim()
        : null;

    if (!title || !description || !courseRaw) {
      return NextResponse.json(
        { success: false, message: "Course, project title, and instructions are required." },
        { status: 400 }
      );
    }

    const resolved = resolveCourse(courseRaw);
    if (!teacher.assignedCourses.includes(resolved.slug)) {
      return NextResponse.json(
        {
          success: false,
          message: "You can publish projects only for your assigned courses.",
        },
        { status: 403 }
      );
    }

    const project = await prisma.courseProject.create({
      data: {
        title,
        description,
        courseSlug: resolved.slug,
        courseName: resolved.name,
        dueDate,
        attachmentId,
        attachmentName,
        externalUrl,
        teacherId: teacher.id,
        teacherName: teacher.name,
      },
    });

    void sendPushToCourseStudents(project.courseSlug, {
      title: `New Project: ${project.courseName}`,
      body: project.title,
      url: "/student",
      tag: `srs-project-${project.courseSlug}`,
    });

    return NextResponse.json({
      success: true,
      message: `Project "${project.title}" published for ${project.courseName} students!`,
      project,
    });
  } catch (error) {
    console.error("Teacher project POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to publish project." },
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
        { success: false, message: "Project id is required." },
        { status: 400 }
      );
    }

    const existing = await prisma.courseProject.findUnique({ where: { id } });
    if (!existing || existing.teacherId !== teacher.id) {
      return NextResponse.json(
        { success: false, message: "Only the creator teacher can remove this project." },
        { status: 403 }
      );
    }

    await prisma.courseProject.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Project removed." });
  } catch (error) {
    console.error("Teacher project DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete project." },
      { status: 500 }
    );
  }
}
