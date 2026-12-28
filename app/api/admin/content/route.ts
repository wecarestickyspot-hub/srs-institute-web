import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSessionFromRequest, getTodayIST } from "@/lib/session";
import { resolveCourse } from "@/lib/courses-helper";
import { sendPushToCourseStudents } from "@/lib/push";

export async function GET(req: Request) {
  try {
    const admin = await getAdminSessionFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const [notes, projects, announcements] = await Promise.all([
      prisma.dailyNote.findMany({
        orderBy: [{ noteDate: "desc" }, { createdAt: "desc" }],
        take: 100,
        include: {
          attachments: { orderBy: { order: "asc" } },
        },
      }),
      prisma.courseProject.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        include: {
          _count: { select: { submissions: true } },
        },
      }),
      prisma.courseAnnouncement.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    return NextResponse.json({
      success: true,
      notes,
      projects,
      announcements,
    });
  } catch (error) {
    console.error("Admin content GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load notes & projects." },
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
    const type = body.type;
    const courseRaw =
      typeof body.courseSlug === "string" ? body.courseSlug.trim() : "";
    if (!courseRaw) {
      return NextResponse.json(
        { success: false, message: "Course selection is required." },
        { status: 400 }
      );
    }
    const resolved = resolveCourse(courseRaw);

    if (type === "note") {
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
      const externalUrl =
        typeof body.externalUrl === "string" && body.externalUrl.trim()
          ? body.externalUrl.trim()
          : null;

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

      if (!title) {
        return NextResponse.json(
          { success: false, message: "Note title is required." },
          { status: 400 }
        );
      }

      if (rawAttachments.length > 0) {
        const fileIds = Array.from(new Set(rawAttachments.map((a) => a.fileId)));
        const foundFiles = await prisma.uploadedFile.findMany({
          where: { id: { in: fileIds } },
          select: { id: true, fileName: true, fileSize: true, mimeType: true },
        });
        const fileMap = new Map(foundFiles.map((f) => [f.id, f]));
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
          uploadedByRole: "ADMIN",
          uploadedById: admin.username,
          uploaderName: "SRS Institute Admin",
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
    }

    if (type === "project") {
      const title = typeof body.title === "string" ? body.title.trim() : "";
      const description =
        typeof body.description === "string" ? body.description.trim() : "";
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

      if (!title || !description) {
        return NextResponse.json(
          { success: false, message: "Project title and instructions are required." },
          { status: 400 }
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
          teacherId: null,
          teacherName: "SRS Institute Admin",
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
        message: `Project "${project.title}" published for ${project.courseName}!`,
        project,
      });
    }

    if (type === "announcement") {
      const message = typeof body.message === "string" ? body.message.trim() : "";
      if (!message) {
        return NextResponse.json(
          { success: false, message: "Notice message is required." },
          { status: 400 }
        );
      }

      const announcement = await prisma.courseAnnouncement.create({
        data: {
          courseSlug: resolved.slug,
          courseName: resolved.name,
          message,
          authorName: "SRS Institute Admin",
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
        message: `Announcement posted for ${announcement.courseName}!`,
        announcement,
      });
    }

    return NextResponse.json(
      { success: false, message: "Unknown content type." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Admin content POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save study material." },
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
    const type = searchParams.get("type");
    const id = searchParams.get("id");
    if (!type || !id) {
      return NextResponse.json(
        { success: false, message: "type and id are required." },
        { status: 400 }
      );
    }

    if (type === "note") {
      await prisma.dailyNote.delete({ where: { id } });
    } else if (type === "project") {
      await prisma.courseProject.delete({ where: { id } });
    } else if (type === "announcement") {
      await prisma.courseAnnouncement.delete({ where: { id } });
    } else {
      return NextResponse.json(
        { success: false, message: "Invalid type." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, message: "Deleted successfully." });
  } catch (error) {
    console.error("Admin content DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete item." },
      { status: 500 }
    );
  }
}
