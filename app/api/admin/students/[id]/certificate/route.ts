import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatIssueDateIST, getAdminSessionFromRequest } from "@/lib/session";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAdminSessionFromRequest(req);
    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));

    const grade =
      typeof body.grade === "string" && body.grade.trim()
        ? body.grade.trim().toUpperCase()
        : "A+";
    const issueDate =
      typeof body.issueDate === "string" && body.issueDate.trim()
        ? body.issueDate.trim()
        : formatIssueDateIST();
    const customCertId =
      typeof body.customCertId === "string" && body.customCertId.trim()
        ? body.customCertId.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "")
        : "";

    const result = await prisma.$transaction(async (tx) => {
      const student = await tx.student.findUnique({ where: { id } });
      if (!student) {
        return { error: "Student not found.", status: 404 as const };
      }

      if (student.certId) {
        const existingCert = await tx.certificate.findUnique({
          where: { certId: student.certId },
        });
        return {
          alreadyExists: true as const,
          certificate: existingCert,
          student,
        };
      }

      let certId = customCertId;
      if (!certId) {
        // Derive deterministic readable Certificate ID (e.g. SRS2026101)
        const normalizedRoll = student.rollNo.replace(/[^A-Z0-9]/g, "");
        certId = normalizedRoll || `SRS${new Date().getFullYear()}101`;
        let suffix = 1;
        while (await tx.certificate.findUnique({ where: { certId } })) {
          certId = `${normalizedRoll || "SRS2026"}${suffix}`;
          suffix += 1;
        }
      } else {
        const collision = await tx.certificate.findUnique({ where: { certId } });
        if (collision) {
          return {
            error: `Certificate ID ${certId} already exists in registry.`,
            status: 400 as const,
          };
        }
      }

      const certificate = await tx.certificate.create({
        data: {
          certId,
          studentName: student.fullName,
          course: student.courseName,
          issueDate,
          grade,
        },
      });

      const updatedStudent = await tx.student.update({
        where: { id: student.id },
        data: {
          status: "COMPLETED",
          certId: certificate.certId,
        },
        select: {
          id: true,
          rollNo: true,
          fullName: true,
          phone: true,
          courseName: true,
          status: true,
          certId: true,
        },
      });

      return { alreadyExists: false as const, certificate, student: updatedStudent };
    });

    if ("error" in result) {
      return NextResponse.json(
        { success: false, message: result.error },
        { status: result.status }
      );
    }

    if (result.alreadyExists) {
      return NextResponse.json(
        {
          success: true,
          alreadyExists: true,
          message: `Certificate ${result.certificate?.certId} was already issued for ${result.student.fullName}.`,
          certificate: result.certificate,
          student: result.student,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      success: true,
      alreadyExists: false,
      message: `Certificate ${result.certificate.certId} generated and saved to database!`,
      certificate: result.certificate,
      student: result.student,
    });
  } catch (error) {
    console.error("1-click certificate generation error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to generate certificate." },
      { status: 500 }
    );
  }
}
