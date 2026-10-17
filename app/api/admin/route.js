import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(request) {
  try {
    // 👇 SMART SECURITY: Ab hum password nahi, Login wali Cookie check karenge!
    const sessionCookie = request.cookies.get("admin_session");

    // Agar cookie nahi hai, ya value match nahi karti (jo aapne login api me set ki thi)
    if (!sessionCookie || sessionCookie.value !== "srs_authorized_user_2026") {
      return NextResponse.json({ success: false, message: "Unauthorized: Aapko pehle Login karna hoga! 🚨" }, { status: 401 });
    }
    // 👆 SECURITY CHECK KHATAM

    const body = await request.json();
    
    // Yahan se 'password' hata diya hai kyunki ab uski zarurat nahi
    const { certId, studentName, course, issueDate, grade } = body;

    // Validation: Kya saari fields bhari hain?
    if (!certId || !studentName || !course || !issueDate || !grade) {
      return NextResponse.json({ success: false, message: "Saari fields bharna zaroori hai" }, { status: 400 });
    }

    // Database mein save karna
    const newCertificate = await prisma.certificate.create({
      data: {
        certId: certId.toUpperCase(),
        studentName,
        course,
        issueDate,
        grade,
      },
    });

    return NextResponse.json({ success: true, message: "Certificate successfully save ho gaya! ✅", data: newCertificate });

  } catch (error) {
    console.error("Save Error:", error);
    // Agar ID pehle se database mein hai (Duplicate ID)
    if (error.code === 'P2002') {
      return NextResponse.json({ success: false, message: "Yeh Certificate ID pehle se use ho chuki hai!" }, { status: 400 });
    }
    return NextResponse.json({ success: false, message: "Server Error" }, { status: 500 });
  }
}