import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSessionFromRequest, normalizeIndianPhone } from "@/lib/session";
import { generateTempPassword, hashPassword } from "@/lib/password";
import { resolveCourse } from "@/lib/courses-helper";

export async function GET(req: Request) {
  try {
    const admin = await getAdminSessionFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const teachers = await prisma.teacher.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        designation: true,
        assignedCourses: true,
        isActive: true,
        createdAt: true,
        _count: {
          select: {
            students: true,
            projects: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      teachers,
    });
  } catch (error) {
    console.error("Admin teachers GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load teachers." },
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
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const rawPhone = typeof body.phone === "string" ? body.phone : "";
    const phone = normalizeIndianPhone(rawPhone);
    const email =
      typeof body.email === "string" && body.email.trim() ? body.email.trim() : null;
    const designation =
      typeof body.designation === "string" && body.designation.trim()
        ? body.designation.trim()
        : "Faculty Mentor";
    const providedPassword =
      typeof body.password === "string" ? body.password.trim() : "";

    const rawCourses: unknown[] = Array.isArray(body.assignedCourses) ? body.assignedCourses : [];
    const assignedCourses: string[] = Array.from(
      new Set(
        rawCourses
          .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
          .map((c) => resolveCourse(c).slug)
      )
    );

    if (!name || !phone || assignedCourses.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Faculty name, 10-digit mobile number, and at least one course are required.",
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

    const teacher = await prisma.teacher.create({
      data: {
        name,
        phone,
        email,
        designation,
        passwordHash: hashPassword(plainPassword),
        assignedCourses,
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        phone: true,
        designation: true,
        assignedCourses: true,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Faculty ${teacher.name} created successfully!`,
      teacher,
      issuedCredentials: {
        name: teacher.name,
        phone: teacher.phone,
        password: plainPassword,
      },
    });
  } catch (error: unknown) {
    console.error("Admin teachers POST error:", error);
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { success: false, message: "A teacher with this mobile number already exists." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Failed to create teacher." },
      { status: 500 }
    );
  }
}
