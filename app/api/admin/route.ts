import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSessionFromRequest, getTodayIST } from "@/lib/session";

export async function GET(request: Request) {
  try {
    const adminSession = await getAdminSessionFromRequest(request);
    if (!adminSession) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const rawPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const rawLimit = Number.parseInt(searchParams.get("limit") || "10", 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit =
      Number.isFinite(rawLimit) && rawLimit >= 5 && rawLimit <= 50 ? rawLimit : 10;
    const todayIST = getTodayIST();

    const whereClause = search
      ? {
          OR: [
            { certId: { contains: search, mode: "insensitive" as const } },
            { studentName: { contains: search, mode: "insensitive" as const } },
            { course: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [
      certificates,
      filteredCertificatesCount,
      enquiries,
      totalCertificates,
      totalEnquiries,
      totalStudents,
      activeStudents,
      todayPresentCount,
      totalTeachers,
    ] = await Promise.all([
      prisma.certificate.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.certificate.count({ where: whereClause }),
      prisma.enquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.certificate.count(),
      prisma.enquiry.count(),
      prisma.student.count(),
      prisma.student.count({ where: { status: "ACTIVE" } }),
      prisma.attendance.count({ where: { date: todayIST, status: "PRESENT" } }),
      prisma.teacher.count(),
    ]);

    const totalPages = Math.max(1, Math.ceil(filteredCertificatesCount / limit));

    return NextResponse.json({
      success: true,
      todayIST,
      certificates,
      certPagination: {
        page,
        limit,
        total: filteredCertificatesCount,
        totalPages,
      },
      enquiries,
      stats: {
        totalCertificates,
        totalEnquiries,
        totalStudents,
        activeStudents,
        todayPresentCount,
        totalTeachers,
      },
    });
  } catch (error) {
    console.error("Admin GET error:", error);
    return NextResponse.json(
      { success: false, message: "Server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const adminSession = await getAdminSessionFromRequest(request);
    if (!adminSession) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Please log in first." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { certId, studentName, course, issueDate, grade } = body;

    const trimmedCertId =
      typeof certId === "string" ? certId.trim().toUpperCase() : "";
    const trimmedName =
      typeof studentName === "string" ? studentName.trim() : "";
    const trimmedCourse = typeof course === "string" ? course.trim() : "";
    const trimmedIssueDate =
      typeof issueDate === "string" ? issueDate.trim() : "";
    const trimmedGrade =
      typeof grade === "string" ? grade.trim().toUpperCase() : "A+";

    if (!trimmedCertId || !trimmedName || !trimmedCourse || !trimmedIssueDate) {
      return NextResponse.json(
        { success: false, message: "All fields are required." },
        { status: 400 }
      );
    }

    const newCertificate = await prisma.certificate.create({
      data: {
        certId: trimmedCertId,
        studentName: trimmedName,
        course: trimmedCourse,
        issueDate: trimmedIssueDate,
        grade: trimmedGrade,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Certificate successfully registered in database!",
      data: newCertificate,
    });
  } catch (error: unknown) {
    console.error("Admin POST Save Error:", error);
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { success: false, message: "Certificate ID already exists in the system." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Internal database server error." },
      { status: 500 }
    );
  }
}
