import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateStudent, authenticateTeacher } from "@/lib/portal-auth";
import { isWebPushConfigured } from "@/lib/push";

export async function GET(req: Request) {
  try {
    const [student, teacher] = await Promise.all([
      authenticateStudent(req),
      authenticateTeacher(req),
    ]);

    if (!student && !teacher) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const role = student ? "STUDENT" : "TEACHER";
    const userId = student ? student.id : teacher!.id;
    const count = await prisma.pushSubscription.count({
      where: { role, userId },
    });

    return NextResponse.json({
      success: true,
      configured: isWebPushConfigured(),
      publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || null,
      hasSubscription: count > 0,
    });
  } catch (error) {
    console.error("Push status GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to check push status." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const [student, teacher] = await Promise.all([
      authenticateStudent(req),
      authenticateTeacher(req),
    ]);

    if (!student && !teacher) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const sub = body?.subscription;
    const endpoint = typeof sub?.endpoint === "string" ? sub.endpoint.trim() : "";
    const p256dh = typeof sub?.keys?.p256dh === "string" ? sub.keys.p256dh.trim() : "";
    const auth = typeof sub?.keys?.auth === "string" ? sub.keys.auth.trim() : "";

    if (!endpoint || !endpoint.startsWith("https://") || !p256dh || !auth) {
      return NextResponse.json(
        { success: false, message: "Invalid browser push subscription payload." },
        { status: 400 }
      );
    }

    const role = student ? "STUDENT" : "TEACHER";
    const userId = student ? student.id : teacher!.id;
    const courseSlug = student ? student.courseSlug : null;

    await prisma.pushSubscription.upsert({
      where: { endpoint },
      update: { p256dh, auth, role, userId, courseSlug },
      create: { endpoint, p256dh, auth, role, userId, courseSlug },
    });

    return NextResponse.json({
      success: true,
      message: "Push notifications enabled on this device!",
    });
  } catch (error) {
    console.error("Push subscribe POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save push subscription." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const [student, teacher] = await Promise.all([
      authenticateStudent(req),
      authenticateTeacher(req),
    ]);

    if (!student && !teacher) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const endpoint = typeof body?.endpoint === "string" ? body.endpoint.trim() : "";
    const role = student ? "STUDENT" : "TEACHER";
    const userId = student ? student.id : teacher!.id;

    if (endpoint) {
      await prisma.pushSubscription.deleteMany({
        where: { endpoint, role, userId },
      });
    } else {
      await prisma.pushSubscription.deleteMany({
        where: { role, userId },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Push notifications disabled on this device.",
    });
  } catch (error) {
    console.error("Push unsubscribe DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to remove push subscription." },
      { status: 500 }
    );
  }
}
