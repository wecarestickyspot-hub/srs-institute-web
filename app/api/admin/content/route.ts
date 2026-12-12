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
      const description =
        typeof body.description === "string" ? body.description.trim() : null;
      const noteDate =
        typeof body.noteDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.noteDate)
          ? body.noteDate
          : getTodayIST();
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

      if (!title) {
        return NextResponse.json(
          { success: false, message: "Note title is required." },
          { status: 400 }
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
          uploadedByRole: "ADMIN",
          uploadedById: admin.username,
          uploaderName: "SRS Institute Admin",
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
