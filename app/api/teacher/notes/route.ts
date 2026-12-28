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
    const rawCategory =
      typeof body.category === "string" ? body.category.trim().slice(0, 60) : "";
    const category = rawCategory || null;
    const description =
      typeof body.description === "string" ? body.description.trim() : null;
    const noteDate =
      typeof body.noteDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.noteDate)
        ? body.noteDate
        : getTodayIST();
    const courseRaw =
      typeof body.courseSlug === "string" ? body.courseSlug.trim() : "";
    const externalUrl =
      typeof body.externalUrl === "string" && body.externalUrl.trim()
        ? body.externalUrl.trim()
        : null;

    // Accept either new attachments[] array OR legacy attachmentId/attachmentName
    const rawAttachments: Array<{
      fileId: string;
      fileName: string;
      fileSize?: number;
      mimeType?: string;
    }> = Array.isArray(body.attachments)
      ? body.attachments
          .filter(
            (a: unknown): a is {
              fileId: string;
              fileName?: string;
              fileSize?: number;
              mimeType?: string;
            } =>
              Boolean(
                a &&
                  typeof a === "object" &&
                  typeof (a as { fileId?: unknown }).fileId === "string" &&
                  (a as { fileId: string }).fileId.trim()
              )
          )
          .slice(0, 20)
          .map((a: { fileId: string; fileName?: string; fileSize?: number; mimeType?: string }) => ({
            fileId: a.fileId.trim(),
            fileName: (a.fileName || "attachment").trim().slice(0, 140),
            fileSize: typeof a.fileSize === "number" && a.fileSize >= 0 ? Math.round(a.fileSize) : 0,
            mimeType: typeof a.mimeType === "string" && a.mimeType ? a.mimeType : "application/octet-stream",
          }))
      : [];

    const legacyAttachmentId =
      typeof body.attachmentId === "string" && body.attachmentId.trim()
        ? body.attachmentId.trim()
        : null;
    const legacyAttachmentName =
      typeof body.attachmentName === "string" && body.attachmentName.trim()
        ? body.attachmentName.trim()
        : null;

    if (rawAttachments.length === 0 && legacyAttachmentId) {
      rawAttachments.push({
        fileId: legacyAttachmentId,
        fileName: legacyAttachmentName || "attachment",
        fileSize: 0,
        mimeType: "application/octet-stream",
      });
    }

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

    // Security check: verify every linked file belongs to this teacher or assigned course
    if (rawAttachments.length > 0) {
      const fileIds = Array.from(new Set(rawAttachments.map((a) => a.fileId)));
      const foundFiles = await prisma.uploadedFile.findMany({
        where: { id: { in: fileIds } },
        select: { id: true, uploadedById: true, courseSlug: true, fileName: true, fileSize: true, mimeType: true },
      });
      const fileMap = new Map(foundFiles.map((f) => [f.id, f]));
      for (const id of fileIds) {
        const f = fileMap.get(id);
        if (!f || (f.uploadedById !== teacher.id && f.courseSlug !== resolved.slug)) {
          return NextResponse.json(
            { success: false, message: "One or more attached files are invalid or unauthorized." },
            { status: 403 }
          );
        }
      }
      // Hydrate trusted file metadata from DB
      for (let i = 0; i < rawAttachments.length; i++) {
        const f = fileMap.get(rawAttachments[i].fileId);
        if (f) {
          rawAttachments[i] = {
            fileId: f.id,
            fileName: f.fileName,
            fileSize: f.fileSize,
            mimeType: f.mimeType,
          };
        }
      }
    }

    const primaryAttachment = rawAttachments[0] || null;

    const note = await prisma.dailyNote.create({
      data: {
        title,
        topic: topic || category,
        category,
        description,
        noteDate,
        courseSlug: resolved.slug,
        courseName: resolved.name,
        attachmentId: primaryAttachment ? primaryAttachment.fileId : null,
        attachmentName: primaryAttachment ? primaryAttachment.fileName : null,
        externalUrl,
        uploadedByRole: "TEACHER",
        uploadedById: teacher.id,
        uploaderName: teacher.name,
        attachments:
          rawAttachments.length > 0
            ? {
                create: rawAttachments.map((a, idx) => ({
                  fileId: a.fileId,
                  fileName: a.fileName,
                  fileSize: a.fileSize ?? 0,
                  mimeType: a.mimeType ?? "application/octet-stream",
                  order: idx,
                })),
              }
            : undefined,
      },
      include: {
        attachments: { orderBy: { order: "asc" } },
      },
    });

    const fileLabel =
      rawAttachments.length > 1
        ? ` (${rawAttachments.length} files)`
        : "";
    void sendPushToCourseStudents(note.courseSlug, {
      title: note.category
        ? `New ${note.category} Notes: ${note.courseName}`
        : `New Daily Notes: ${note.courseName}`,
      body: `${note.title}${fileLabel}`,
      url: "/student",
      tag: `srs-note-${note.courseSlug}`,
    });

    return NextResponse.json({
      success: true,
      message: `Daily note "${note.title}" uploaded for ${note.courseName}${fileLabel}!`,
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
