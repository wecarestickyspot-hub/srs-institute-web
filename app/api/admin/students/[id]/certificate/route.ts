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

// GET unlinked manual certificates (sorted with name matches for THIS student first)
export async function GET(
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
    const student = await prisma.student.findUnique({
      where: { id },
      select: { id: true, fullName: true, rollNo: true, certId: true },
    });
    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student not found." },
        { status: 404 }
      );
    }

    const [certs, linkedStudents] = await Promise.all([
      prisma.certificate.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          certId: true,
          studentName: true,
          course: true,
          issueDate: true,
          grade: true,
        },
      }),
      prisma.student.findMany({
        where: { certId: { not: null } },
        select: { certId: true },
      }),
    ]);

    const linkedSet = new Set(linkedStudents.map((s) => s.certId).filter(Boolean));
    const targetName = student.fullName.trim().toLowerCase();
    const firstWord = targetName.split(/\s+/)[0] || "";

    const unlinkedCerts = certs
      .filter((c) => !linkedSet.has(c.certId))
      .map((c) => {
        const cName = c.studentName.trim().toLowerCase();
        const isExactMatch = cName === targetName;
        const isPartialMatch =
          !isExactMatch && firstWord.length >= 3 && cName.includes(firstWord);
        return {
          ...c,
          isExactMatch,
          isPartialMatch,
        };
      })
      .sort((a, b) => {
        if (a.isExactMatch !== b.isExactMatch) return a.isExactMatch ? -1 : 1;
        if (a.isPartialMatch !== b.isPartialMatch) return a.isPartialMatch ? -1 : 1;
        return a.studentName.localeCompare(b.studentName);
      });

    return NextResponse.json({
      success: true,
      matchCount: unlinkedCerts.filter((c) => c.isExactMatch).length,
      unlinkedCerts,
    });
  } catch (error) {
    console.error("Fetch unlinked certificates error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load existing certificates." },
      { status: 500 }
    );
  }
}

// PATCH: Link an existing manual certificate to this student (NO duplicate created!)
export async function PATCH(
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

    if (body.action === "unlink") {
      const updated = await prisma.student.update({
        where: { id },
        data: { certId: null },
        select: { id: true, fullName: true, rollNo: true, certId: true, status: true },
      });
      return NextResponse.json({
        success: true,
        message: `Certificate unlinked from ${updated.fullName}. (Certificate remains in public registry.)`,
        student: updated,
      });
    }

    const certId =
      typeof body.certId === "string" ? body.certId.trim() : "";
    const keepActive = body.keepActive !== false; // default true so running batches keep working!

    if (!certId) {
      return NextResponse.json(
        { success: false, message: "Please select an existing certificate to link." },
        { status: 400 }
      );
    }

    const [student, existingCert, alreadyLinkedTo] = await Promise.all([
      prisma.student.findUnique({ where: { id } }),
      prisma.certificate.findUnique({ where: { certId } }),
      prisma.student.findFirst({
        where: { certId, id: { not: id } },
        select: { fullName: true, rollNo: true },
      }),
    ]);

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student not found." },
        { status: 404 }
      );
    }
    if (!existingCert) {
      return NextResponse.json(
        { success: false, message: `Certificate ID "${certId}" was not found.` },
        { status: 404 }
      );
    }
    if (alreadyLinkedTo) {
      return NextResponse.json(
        {
          success: false,
          message: `Certificate ${certId} is already linked to ${alreadyLinkedTo.fullName} (${alreadyLinkedTo.rollNo}).`,
        },
        { status: 409 }
      );
    }

    const updatedStudent = await prisma.student.update({
      where: { id: student.id },
      data: {
        certId: existingCert.certId,
        ...(keepActive ? {} : { status: "COMPLETED" }),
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

    return NextResponse.json({
      success: true,
      message: keepActive
        ? `Linked ${existingCert.certId} to ${updatedStudent.fullName}! Visible in Student App while course stays ACTIVE.`
        : `Linked ${existingCert.certId} to ${updatedStudent.fullName} and marked COMPLETED.`,
      certificate: existingCert,
      student: updatedStudent,
    });
  } catch (error) {
    console.error("Link existing certificate error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to link existing certificate." },
      { status: 500 }
    );
  }
}
