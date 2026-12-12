import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSessionFromRequest } from "@/lib/session";

const ALLOWED_LEAD_STATUSES = new Set([
  "NEW",
  "CALLED",
  "DEMO_SCHEDULED",
  "ADMITTED",
  "CLOSED",
]);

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
    const existing = await prisma.enquiry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Enquiry not found." },
        { status: 404 }
      );
    }

    const body = await req.json();
    const updateData: {
      leadStatus?: string;
      followUpDate?: string | null;
      counselorNote?: string | null;
    } = {};

    if (typeof body.leadStatus === "string") {
      const normalized = body.leadStatus.trim().toUpperCase();
      if (!ALLOWED_LEAD_STATUSES.has(normalized)) {
        return NextResponse.json(
          { success: false, message: "Invalid enquiry lead status." },
          { status: 400 }
        );
      }
      updateData.leadStatus = normalized;
    }

    if (body.followUpDate === null || body.followUpDate === "") {
      updateData.followUpDate = null;
    } else if (typeof body.followUpDate === "string") {
      const trimmedDate = body.followUpDate.trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedDate)) {
        return NextResponse.json(
          { success: false, message: "Follow-up date must be YYYY-MM-DD." },
          { status: 400 }
        );
      }
      updateData.followUpDate = trimmedDate;
    }

    if (body.counselorNote === null || body.counselorNote === "") {
      updateData.counselorNote = null;
    } else if (typeof body.counselorNote === "string") {
      updateData.counselorNote = body.counselorNote.trim().slice(0, 600);
    }

    const updated = await prisma.enquiry.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: `Enquiry updated (${updated.leadStatus}).`,
      enquiry: updated,
    });
  } catch (error) {
    console.error("Admin enquiry PATCH error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update enquiry." },
      { status: 500 }
    );
  }
}

export async function DELETE(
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
    await prisma.enquiry.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Enquiry deleted from CRM.",
    });
  } catch (error) {
    console.error("Admin enquiry DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete enquiry." },
      { status: 500 }
    );
  }
}
