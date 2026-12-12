import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateTeacher } from "@/lib/portal-auth";
import { resolveCourse } from "@/lib/courses-helper";
import { getTodayIST } from "@/lib/session";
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
    const topic = typeof body.topic === "string" ? body.topic.trim() : null;
    const description =
      typeof body.description === "string" ? body.description.trim() : null;
    const noteDate =
      typeof body.noteDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.noteDate)
        ? body.noteDate
        : getTodayIST();
    const courseRaw =
      typeof body.courseSlug === "string" ? body.courseSlug.trim() : "";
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

    if (!title || !courseRaw) {
      return NextResponse.json(
        { success: false, message: "Course and note title are required." },
        { status: 400 }
      );
    }

    const resolved = resolveCourse(courseRaw);
    if (!teacher.assignedCourses.includes(resolved.slug)) {
      return NextResponse.json(
        { success: false, message: "You can upload notes only for your assigned courses." },
        { status: 403 }
      );
    }

    const note = await prisma.dailyNote.create({
      data: {
        title,
        topic,
        description,
        noteDate,
        courseSlug: resolved.slug,
        courseName: resolved.name,
        attachmentId,
        attachmentName,
        externalUrl,
        uploadedByRole: "TEACHER",
        uploadedById: teacher.id,
        uploaderName: teacher.name,
      },
    });

    void sendPushToCourseStudents(note.courseSlug, {
      title: `New Daily Notes: ${note.courseName}`,
      body: note.topic ? `${note.title} — ${note.topic}` : note.title,
      url: "/student",
      tag: `srs-note-${note.courseSlug}`,
    });

    return NextResponse.json({
      success: true,
      message: `Daily note "${note.title}" uploaded for ${note.courseName}!`,
      note,
    });
  } catch (error) {
    console.error("Teacher note POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to upload note." },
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
        { success: false, message: "Note id is required." },
        { status: 400 }
      );
    }

    const existing = await prisma.dailyNote.findUnique({ where: { id } });
    if (!existing || existing.uploadedById !== teacher.id) {
      return NextResponse.json(
        { success: false, message: "You can delete only notes uploaded by you." },
        { status: 403 }
      );
    }

    await prisma.dailyNote.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Note deleted." });
  } catch (error) {
    console.error("Teacher note DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete note." },
      { status: 500 }
    );
  }
}
