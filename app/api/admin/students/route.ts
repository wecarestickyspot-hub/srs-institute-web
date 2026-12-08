import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { coursesData } from "@/data/courses";
import {
  getAdminSessionFromRequest,
  getTodayIST,
  normalizeIndianPhone,
} from "@/lib/session";
import { generateTempPassword, hashPassword } from "@/lib/password";

async function generateNextRollNo(): Promise<string> {
  const year = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
  }).format(new Date());
  const prefix = `SRS${year}-`;
  const count = await prisma.student.count();
  let seq = count + 101;
  while (true) {
    const candidate = `${prefix}${seq}`;
    const exists = await prisma.student.findUnique({
      where: { rollNo: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
    seq += 1;
  }
}

function resolveCourse(courseInput: string): { slug: string; name: string } {
  const clean = courseInput.trim();
  const bySlug = coursesData.find(
    (c) => c.slug.toLowerCase() === clean.toLowerCase()
  );
  if (bySlug) return { slug: bySlug.slug, name: bySlug.name };

  const byName = coursesData.find(
    (c) => c.name.toLowerCase() === clean.toLowerCase()
  );
  if (byName) return { slug: byName.slug, name: byName.name };

  return { slug: "custom", name: clean };
}

export async function GET(req: Request) {
  try {
    const admin = await getAdminSessionFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim();
    const statusFilter = searchParams.get("status")?.trim();
    const todayIST = getTodayIST();

    const whereClause: Record<string, unknown> = {};
    if (statusFilter && statusFilter !== "ALL") {
      whereClause.status = statusFilter;
    }
    if (search) {
      whereClause.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
        { rollNo: { contains: search, mode: "insensitive" } },
        { courseName: { contains: search, mode: "insensitive" } },
      ];
    }

    const students = await prisma.student.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        rollNo: true,
        fullName: true,
        phone: true,
        email: true,
        courseSlug: true,
        courseName: true,
        batchTiming: true,
        admissionDate: true,
        totalClasses: true,
        status: true,
        certId: true,
        mustChangePassword: true,
        createdAt: true,
        attendances: {
          select: {
            date: true,
            status: true,
          },
        },
      },
    });

    const formatted = students.map((s) => {
      const presentCount = s.attendances.filter((a) => a.status === "PRESENT").length;
      const markedCount = s.attendances.length;
      const todayRec = s.attendances.find((a) => a.date === todayIST);
      return {
        id: s.id,
        rollNo: s.rollNo,
        fullName: s.fullName,
        phone: s.phone,
        email: s.email,
        courseSlug: s.courseSlug,
        courseName: s.courseName,
        batchTiming: s.batchTiming,
        admissionDate: s.admissionDate,
        totalClasses: s.totalClasses,
        status: s.status,
        certId: s.certId,
        mustChangePassword: s.mustChangePassword,
        presentCount,
        markedCount,
        todayStatus: todayRec?.status || null,
      };
    });

    return NextResponse.json({
      success: true,
      todayIST,
      students: formatted,
    });
  } catch (error) {
    console.error("Admin students GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load students." },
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
    const todayIST = getTodayIST();

    // Bulk CSV import mode
    if (body.mode === "bulk" && Array.isArray(body.students)) {
      const rows = body.students as Array<Record<string, unknown>>;
      if (rows.length === 0 || rows.length > 200) {
        return NextResponse.json(
          { success: false, message: "Provide between 1 and 200 student rows." },
          { status: 400 }
        );
      }

      const created: Array<{ rollNo: string; fullName: string; phone: string; password: string }> = [];
      const errors: Array<{ row: number; reason: string }> = [];

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const fullName = typeof row.fullName === "string" ? row.fullName.trim() : "";
        const rawPhone = typeof row.phone === "string" ? row.phone : String(row.phone || "");
        const phone = normalizeIndianPhone(rawPhone);
        const courseRaw = typeof row.course === "string" ? row.course.trim() : "";
        const batchTiming =
          typeof row.batchTiming === "string" && row.batchTiming.trim()
            ? row.batchTiming.trim()
            : "Morning 9:00 AM - 11:00 AM";
        const admissionDate =
          typeof row.admissionDate === "string" && row.admissionDate.trim()
            ? row.admissionDate.trim()
            : todayIST;
        const plainPassword =
          typeof row.password === "string" && row.password.trim().length >= 6
            ? row.password.trim()
            : generateTempPassword(8);

        if (!fullName || !phone || !courseRaw) {
          errors.push({
            row: i + 1,
            reason: `Invalid name, 10-digit phone, or course (${fullName || "unnamed"})`,
          });
          continue;
        }

        const resolvedCourse = resolveCourse(courseRaw);
        const rollNo =
          typeof row.rollNo === "string" && row.rollNo.trim()
            ? row.rollNo.trim().toUpperCase()
            : await generateNextRollNo();

        try {
          const student = await prisma.student.create({
            data: {
              rollNo,
              fullName,
              phone,
              passwordHash: hashPassword(plainPassword),
              mustChangePassword: true,
              courseSlug: resolvedCourse.slug,
              courseName: resolvedCourse.name,
              batchTiming,
              admissionDate,
              status: "ACTIVE",
            },
          });
          created.push({
            rollNo: student.rollNo,
            fullName: student.fullName,
            phone: student.phone,
            password: plainPassword,
          });
        } catch (err: unknown) {
          if (err && typeof err === "object" && "code" in err && err.code === "P2002") {
            errors.push({
              row: i + 1,
              reason: `Phone (${phone}) or Roll No (${rollNo}) already exists`,
            });
          } else {
            errors.push({ row: i + 1, reason: "Database insert failed" });
          }
        }
      }

      return NextResponse.json({
        success: true,
        message: `Imported ${created.length} students (${errors.length} skipped).`,
        created,
        errors,
      });
    }

    // Single student creation mode
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const rawPhone = typeof body.phone === "string" ? body.phone : "";
    const phone = normalizeIndianPhone(rawPhone);
    const email =
      typeof body.email === "string" && body.email.trim() ? body.email.trim() : null;
    const courseRaw = typeof body.course === "string" ? body.course.trim() : "";
    const batchTiming =
      typeof body.batchTiming === "string" && body.batchTiming.trim()
        ? body.batchTiming.trim()
        : "Morning 9:00 AM - 11:00 AM";
    const admissionDate =
      typeof body.admissionDate === "string" && body.admissionDate.trim()
        ? body.admissionDate.trim()
        : todayIST;
    const totalClasses = Number.isFinite(Number(body.totalClasses))
      ? Math.max(10, Math.min(365, Number(body.totalClasses)))
      : 60;
    const providedPassword =
      typeof body.password === "string" ? body.password.trim() : "";

    if (!fullName || !phone || !courseRaw) {
      return NextResponse.json(
        {
          success: false,
          message: "Full name, valid 10-digit mobile number, and course are required.",
        },
        { status: 400 }
      );
    }

    if (providedPassword && providedPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const plainPassword = providedPassword || generateTempPassword(8);
    const resolvedCourse = resolveCourse(courseRaw);
    const rollNo =
      typeof body.rollNo === "string" && body.rollNo.trim()
        ? body.rollNo.trim().toUpperCase()
        : await generateNextRollNo();

    const student = await prisma.student.create({
      data: {
        rollNo,
        fullName,
        phone,
        email,
        passwordHash: hashPassword(plainPassword),
        mustChangePassword: true,
        courseSlug: resolvedCourse.slug,
        courseName: resolvedCourse.name,
        batchTiming,
        admissionDate,
        totalClasses,
        status: "ACTIVE",
      },
      select: {
        id: true,
        rollNo: true,
        fullName: true,
        phone: true,
        courseName: true,
        batchTiming: true,
        status: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Student ${student.fullName} added successfully!`,
      student,
      issuedCredentials: {
        phone: student.phone,
        password: plainPassword,
        rollNo: student.rollNo,
      },
    });
  } catch (error: unknown) {
    console.error("Admin students POST error:", error);
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        {
          success: false,
          message: "A student with this mobile number or Roll Number already exists.",
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Failed to add student." },
      { status: 500 }
    );
  }
}
