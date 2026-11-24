import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawId = searchParams.get("id");

    if (!rawId || !rawId.trim()) {
      return NextResponse.json(
        { found: false, message: "Certificate ID is required" },
        { status: 400 }
      );
    }

    const id = rawId.trim().toUpperCase();

    let certificate = await prisma.certificate.findUnique({
      where: { certId: id },
    });

    if (!certificate) {
      const strippedId = id.replace(/[^A-Z0-9]/g, "");
      if (strippedId && strippedId !== id) {
        certificate = await prisma.certificate.findUnique({
          where: { certId: strippedId },
        });
      }
    }

    if (certificate) {
      return NextResponse.json({
        found: true,
        data: {
          certId: certificate.certId,
          studentName: certificate.studentName,
          course: certificate.course,
          issueDate: certificate.issueDate,
          grade: certificate.grade,
          createdAt: certificate.createdAt,
        },
      });
    }

    return NextResponse.json({ found: false, message: "Certificate not found" });
  } catch (error) {
    console.error("Certificate search error:", error);
    return NextResponse.json(
      { found: false, error: true, message: "Database query error" },
      { status: 500 }
    );
  }
}
