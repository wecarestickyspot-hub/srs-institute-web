import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateTeacher } from "@/lib/portal-auth";
import { resolveCourse } from "@/lib/courses-helper";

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
    const moduleIndex = Number(body.moduleIndex);
    const moduleTitle =
      typeof body.moduleTitle === "string"
        ? body.moduleTitle.trim().slice(0, 140)
        : `Module ${moduleIndex + 1}`;
    const completed = Boolean(body.completed);

    if (!courseRaw || !Number.isInteger(moduleIndex) || moduleIndex < 0 || moduleIndex > 100) {
      return NextResponse.json(
        { success: false, message: "Valid course and module index are required." },
        { status: 400 }
      );
    }

    const resolved = resolveCourse(courseRaw);
    if (!teacher.assignedCourses.includes(resolved.slug)) {
      return NextResponse.json(
        {
          success: false,
          message: "You can update syllabus progress only for your assigned courses.",
        },
        { status: 403 }
      );
    }

    const record = await prisma.courseModuleProgress.upsert({
      where: {
        courseSlug_moduleIndex: {
          courseSlug: resolved.slug,
          moduleIndex,
        },
      },
      update: {
        moduleTitle,
        completed,
        updatedBy: teacher.name,
      },
      create: {
        courseSlug: resolved.slug,
        moduleIndex,
        moduleTitle,
        completed,
        updatedBy: teacher.name,
      },
    });

    return NextResponse.json({
      success: true,
      message: completed
        ? `Marked "${moduleTitle}" as completed.`
        : `Marked "${moduleTitle}" as in progress.`,
      progress: record,
    });
  } catch (error) {
    console.error("Teacher progress POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update syllabus progress." },
      { status: 500 }
    );
  }
}
