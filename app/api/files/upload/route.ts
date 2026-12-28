import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  authenticateAdmin,
  authenticateStudent,
  authenticateTeacher,
} from "@/lib/portal-auth";
import { resolveCourse } from "@/lib/courses-helper";
import { inferNoteMimeType } from "@/lib/note-categories";

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB limit safe for serverless & PostgreSQL

const BLOCKED_EXTENSIONS = new Set([
  ".exe",
  ".bat",
  ".cmd",
  ".sh",
  ".ps1",
  ".msi",
  ".dll",
  ".vbs",
  ".com",
  ".scr",
]);

export async function POST(req: Request) {
  try {
    const [admin, teacher, student] = await Promise.all([
      authenticateAdmin(req),
      authenticateTeacher(req),
      authenticateStudent(req),
    ]);

    if (!admin && !teacher && !student) {
      return NextResponse.json(
        { success: false, message: "Unauthorized file upload." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const rawCourse = formData.get("courseSlug");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select a valid file to upload." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          message: "File size must be between 1 byte and 4 MB. For larger files, paste a Google Drive link.",
        },
        { status: 400 }
      );
    }

    const safeFileName = file.name.replace(/[^\w.\-() ]+/g, "_").slice(0, 140) || "attachment";
    const extIdx = safeFileName.lastIndexOf(".");
    const ext = extIdx >= 0 ? safeFileName.slice(extIdx).toLowerCase() : "";
    if (BLOCKED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        { success: false, message: `Executable file type (${ext}) is not allowed.` },
        { status: 400 }
      );
    }

    let courseSlug =
      typeof rawCourse === "string" && rawCourse.trim()
        ? resolveCourse(rawCourse).slug
        : "";
    let uploadedByRole = "ADMIN";
    let uploadedById = "admin";

    if (admin) {
      uploadedByRole = "ADMIN";
      uploadedById = admin.username;
      if (!courseSlug) courseSlug = "general";
    } else if (teacher) {
      uploadedByRole = "TEACHER";
      uploadedById = teacher.id;
      if (!courseSlug || !teacher.assignedCourses.includes(courseSlug)) {
        return NextResponse.json(
          { success: false, message: "You can upload files only for your assigned courses." },
          { status: 403 }
        );
      }
    } else if (student) {
      uploadedByRole = "STUDENT";
      uploadedById = student.id;
      courseSlug = student.courseSlug;
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const saved = await prisma.uploadedFile.create({
      data: {
        fileName: safeFileName,
        mimeType: inferNoteMimeType(safeFileName, file.type),
        fileSize: file.size,
        data: buffer,
        courseSlug,
        uploadedByRole,
        uploadedById,
      },
      select: {
        id: true,
        fileName: true,
        fileSize: true,
        courseSlug: true,
      },
    });

    return NextResponse.json({
      success: true,
      file: saved,
    });
  } catch (error) {
    console.error("File upload error:", error);
    return NextResponse.json(
      { success: false, message: "File upload failed." },
      { status: 500 }
    );
  }
}
