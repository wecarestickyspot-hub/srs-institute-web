import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateStudent } from "@/lib/portal-auth";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const student = await authenticateStudent(req);
    if (!student) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id: projectId } = await context.params;
    const project = await prisma.courseProject.findUnique({
      where: { id: projectId },
    });

    if (!project || project.courseSlug !== student.courseSlug) {
      return NextResponse.json(
        {
          success: false,
          message: "Project not found for your enrolled course.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const submissionLink =
      typeof body.submissionLink === "string" && body.submissionLink.trim()
        ? body.submissionLink.trim()
        : null;
    const attachmentId =
      typeof body.attachmentId === "string" && body.attachmentId.trim()
        ? body.attachmentId.trim()
        : null;
    const attachmentName =
      typeof body.attachmentName === "string" && body.attachmentName.trim()
        ? body.attachmentName.trim()
        : null;
    const studentNote =
      typeof body.studentNote === "string" && body.studentNote.trim()
        ? body.studentNote.trim()
        : null;

    if (!submissionLink && !attachmentId && !studentNote) {
      return NextResponse.json(
        {
          success: false,
          message: "Please attach your project file, paste a project link, or write a summary note.",
        },
        { status: 400 }
      );
    }

    const submission = await prisma.projectSubmission.upsert({
      where: {
        projectId_studentId: {
          projectId: project.id,
          studentId: student.id,
        },
      },
      update: {
        submissionLink,
        attachmentId,
        attachmentName,
        studentNote,
        status: "SUBMITTED",
      },
      create: {
        projectId: project.id,
        studentId: student.id,
        submissionLink,
        attachmentId,
        attachmentName,
        studentNote,
        status: "SUBMITTED",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Project work submitted for faculty review!",
      submission,
    });
  } catch (error) {
    console.error("Student project submission error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to submit project." },
      { status: 500 }
    );
  }
}
