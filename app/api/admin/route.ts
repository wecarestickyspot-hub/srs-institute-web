import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const hasAdminSession = cookieHeader.includes("admin_session=srs_authorized_user_2026");

    if (!hasAdminSession) {
      return NextResponse.json({ success: false, message: "Unauthorized access" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();

    const whereClause = search
      ? {
          OR: [
            { certId: { contains: search, mode: "insensitive" as const } },
            { studentName: { contains: search, mode: "insensitive" as const } },
            { course: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [certificates, totalCertificates, totalEnquiries] = await Promise.all([
      prisma.certificate.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.certificate.count(),
      prisma.enquiry.count(),
    ]);

    return NextResponse.json({
      success: true,
      certificates,
      stats: {
        totalCertificates,
        totalEnquiries,
      },
    });
  } catch (error) {
    console.error("Admin GET error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const hasAdminSession = cookieHeader.includes("admin_session=srs_authorized_user_2026");

    if (!hasAdminSession) {
      return NextResponse.json({ success: false, message: "Unauthorized: Please log in first." }, { status: 401 });
    }

    const body = await request.json();
    const { certId, studentName, course, issueDate, grade } = body;

    const trimmedCertId = typeof certId === "string" ? certId.trim().toUpperCase() : "";
    const trimmedName = typeof studentName === "string" ? studentName.trim() : "";
    const trimmedCourse = typeof course === "string" ? course.trim() : "";
    const trimmedIssueDate = typeof issueDate === "string" ? issueDate.trim() : "";
    const trimmedGrade = typeof grade === "string" ? grade.trim().toUpperCase() : "A+";

    if (!trimmedCertId || !trimmedName || !trimmedCourse || !trimmedIssueDate) {
      return NextResponse.json({ success: false, message: "All fields are required." }, { status: 400 });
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
    return NextResponse.json({ success: false, message: "Internal database server error." }, { status: 500 });
  }
}
