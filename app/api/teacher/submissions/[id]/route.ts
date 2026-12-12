import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateTeacher } from "@/lib/portal-auth";
import { sendPushToStudent } from "@/lib/push";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const teacher = await authenticateTeacher(req);
    if (!teacher) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await req.json();
    const status =
      body.status === "APPROVED" ||
      body.status === "NEEDS_REVISION" ||
      body.status === "SUBMITTED"
        ? body.status
        : "";
    const teacherFeedback =
      typeof body.teacherFeedback === "string"
        ? body.teacherFeedback.trim()
        : null;

    if (!status) {
      return NextResponse.json(
        { success: false, message: "Valid review status is required." },
        { status: 400 }
      );
    }

    const submission = await prisma.projectSubmission.findUnique({
      where: { id },
      include: {
        student: { select: { id: true, teacherId: true, fullName: true } },
      },
    });

    if (!submission || submission.student.teacherId !== teacher.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied: you can review submissions only from your assigned students.",
        },
        { status: 403 }
      );
    }

    const updated = await prisma.projectSubmission.update({
      where: { id },
      data: {
        status,
        teacherFeedback,
      },
    });

    void sendPushToStudent(submission.student.id, {
      title: `Project Review: ${status}`,
      body: teacherFeedback || `Faculty reviewed your project submission (${status}).`,
      url: "/student",
      tag: `srs-submission-${submission.id}`,
    });

    return NextResponse.json({
      success: true,
      message: `Updated ${submission.student.fullName}'s submission to ${status}.`,
      submission: updated,
    });
  } catch (error) {
    console.error("Teacher submission review error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to review submission." },
      { status: 500 }
    );
  }
}
