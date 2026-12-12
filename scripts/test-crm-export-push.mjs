import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const BASE_URL = "http://localhost:3009";
const prisma = new PrismaClient();

function extractCookie(setCookieHeaders, name) {
  for (const h of setCookieHeaders) {
    if (h.startsWith(`${name}=`)) {
      return h.split(";")[0];
    }
  }
  return null;
}

async function runTests() {
  const createdEnquiryIds = [];
  const createdStudentIds = [];
  const createdTeacherIds = [];

  const spamPhone = "9777700001";
  const crmPhone = "9777700002";
  const tPhone = "9777700010";
  const s1Phone = "9777700011";
  const s2Phone = "9777700012";

  try {
    await prisma.enquiry.deleteMany({ where: { phone: { in: [spamPhone, crmPhone] } } });
    await prisma.student.deleteMany({ where: { phone: { in: [s1Phone, s2Phone] } } });
    await prisma.teacher.deleteMany({ where: { phone: tPhone } });

    console.log("🐍 1. Verifying Python Programming route & About 4.9 rating...");
    const pyRes = await fetch(`${BASE_URL}/courses/python-programming`);
    if (pyRes.status !== 200) throw new Error(`/courses/python-programming returned ${pyRes.status}`);
    const pyHtml = await pyRes.text();
    if (!pyHtml.includes("Python Programming")) {
      throw new Error("Python Programming content missing on course page");
    }

    const aboutRes = await fetch(`${BASE_URL}/about`);
    const aboutHtml = await aboutRes.text();
    if (!aboutHtml.includes("4.9") || aboutHtml.includes("5.0 ★")) {
      throw new Error("About page rating mismatch (expected 4.9, not 5.0)");
    }

    console.log("🛡️ 2. Testing Enquiry Bot/Spam Guard & Rate Limit...");
    const botRes = await fetch(`${BASE_URL}/api/enquiry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Spam Bot",
        phone: spamPhone,
        course: "Python Programming",
        website: "https://evil-bot.example",
        submittedDelayMs: 5000,
      }),
    });
    if (botRes.status !== 400) throw new Error(`Honeypot failed to block bot (${botRes.status})`);

    const fastRes = await fetch(`${BASE_URL}/api/enquiry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Fast Bot",
        phone: spamPhone,
        course: "Python Programming",
        website: "",
        submittedDelayMs: 250,
      }),
    });
    if (fastRes.status !== 400) throw new Error(`Fast-submit check failed (${fastRes.status})`);

    const realEnqJson = await fetch(`${BASE_URL}/api/enquiry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Genuine Sikar Student",
        phone: crmPhone,
        course: "Python Programming",
        message: "Interested in morning batch",
        website: "",
        submittedDelayMs: 4200,
      }),
    }).then((r) => r.json());
    if (!realEnqJson.success || !realEnqJson.id) {
      throw new Error(`Genuine enquiry failed: ${realEnqJson.message}`);
    }
    const enqId = realEnqJson.id;
    createdEnquiryIds.push(enqId);

    const dupEnqRes = await fetch(`${BASE_URL}/api/enquiry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Genuine Sikar Student",
        phone: crmPhone,
        course: "Python Programming",
        website: "",
        submittedDelayMs: 4500,
      }),
    });
    if (dupEnqRes.status !== 429) {
      throw new Error(`Duplicate enquiry spam guard failed (got ${dupEnqRes.status})`);
    }

    console.log("📋 3. Testing Enquiry CRM Updates & Auth...");
    const unauthCrm = await fetch(`${BASE_URL}/api/admin/enquiries/${enqId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadStatus: "CALLED" }),
    });
    if (unauthCrm.status !== 401) throw new Error(`Unauth CRM PATCH returned ${unauthCrm.status}`);

    const adminLoginRes = await fetch(`${BASE_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: process.env.ADMIN_USER,
        password: process.env.ADMIN_PASS,
      }),
    });
    const adminCookie = extractCookie(adminLoginRes.headers.getSetCookie(), "admin_session");
    if (!adminCookie) throw new Error("Admin cookie missing");

    const crmUpdate = await fetch(`${BASE_URL}/api/admin/enquiries/${enqId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        leadStatus: "DEMO_SCHEDULED",
        followUpDate: "2026-12-25",
        counselorNote: "Demo booked at 10 AM",
      }),
    }).then((r) => r.json());
    if (!crmUpdate.success || crmUpdate.enquiry.leadStatus !== "DEMO_SCHEDULED") {
      throw new Error("Enquiry CRM update failed");
    }

    console.log("📊 4. Testing Bulk Attendance Marking & Monthly Excel/CSV Export...");
    const tJson = await fetch(`${BASE_URL}/api/admin/teachers`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        name: "CSV Bulk Teacher",
        phone: tPhone,
        assignedCourses: ["python-programming"],
      }),
    }).then((r) => r.json());
    createdTeacherIds.push(tJson.teacher.id);

    const s1Json = await fetch(`${BASE_URL}/api/admin/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        fullName: "Bulk Student One",
        phone: s1Phone,
        course: "python-programming",
        teacherId: tJson.teacher.id,
        batchTiming: "Morning 9:00 AM - 11:00 AM",
      }),
    }).then((r) => r.json());
    createdStudentIds.push(s1Json.student.id);

    const s2Json = await fetch(`${BASE_URL}/api/admin/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        fullName: "Bulk Student Two",
        phone: s2Phone,
        course: "python-programming",
        teacherId: tJson.teacher.id,
        batchTiming: "Morning 9:00 AM - 11:00 AM",
      }),
    }).then((r) => r.json());
    createdStudentIds.push(s2Json.student.id);

    const tLoginRes = await fetch(`${BASE_URL}/api/teacher/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: tPhone, password: tJson.issuedCredentials.password }),
    });
    const tCookie = extractCookie(tLoginRes.headers.getSetCookie(), "srs_teacher_session");
    if (!tCookie) throw new Error("Teacher cookie missing");

    const bulkTeacherRes = await fetch(`${BASE_URL}/api/teacher/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: tCookie },
      body: JSON.stringify({
        studentIds: [s1Json.student.id, s2Json.student.id],
        status: "PRESENT",
      }),
    }).then((r) => r.json());
    if (!bulkTeacherRes.success || bulkTeacherRes.count !== 2) {
      throw new Error("Teacher bulk attendance mark failed");
    }

    const curMonth = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
    }).format(new Date());

    const teacherCsvRes = await fetch(
      `${BASE_URL}/api/teacher/attendance/export?month=${curMonth}`,
      { headers: { Cookie: tCookie } }
    );
    if (
      teacherCsvRes.status !== 200 ||
      !teacherCsvRes.headers.get("content-type")?.includes("text/csv")
    ) {
      throw new Error(`Teacher CSV export failed (${teacherCsvRes.status})`);
    }
    const teacherCsv = await teacherCsvRes.text();
    if (!teacherCsv.includes("Bulk Student One") || !teacherCsv.includes("100%")) {
      throw new Error("Teacher CSV missing student rows or attendance %");
    }

    const bulkAdminRes = await fetch(`${BASE_URL}/api/admin/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        action: "bulk_mark",
        studentIds: [s1Json.student.id, s2Json.student.id],
        status: "ABSENT",
      }),
    }).then((r) => r.json());
    if (!bulkAdminRes.success || bulkAdminRes.count !== 2) {
      throw new Error("Admin bulk attendance mark failed");
    }

    const adminCsvRes = await fetch(
      `${BASE_URL}/api/admin/attendance/export?month=${curMonth}&course=python-programming`,
      { headers: { Cookie: adminCookie } }
    );
    if (adminCsvRes.status !== 200) {
      throw new Error(`Admin CSV export failed (${adminCsvRes.status})`);
    }

    console.log("🔔 5. Testing PWA Push Subscription Endpoint & VAPID Config...");
    const pushUnauth = await fetch(`${BASE_URL}/api/push/subscribe`);
    if (pushUnauth.status !== 401) throw new Error(`Expected 401 on /api/push/subscribe`);

    const s1LoginRes = await fetch(`${BASE_URL}/api/student/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: s1Phone, password: s1Json.issuedCredentials.password }),
    });
    const s1Cookie = extractCookie(s1LoginRes.headers.getSetCookie(), "srs_student_session");

    const pushStatus = await fetch(`${BASE_URL}/api/push/subscribe`, {
      headers: { Cookie: s1Cookie },
    }).then((r) => r.json());
    if (!pushStatus.success || !pushStatus.configured || !pushStatus.publicKey) {
      throw new Error("Push VAPID keys not configured on server");
    }

    const fakeEndpoint = `https://fcm.googleapis.com/fcm/send/audit-test-${Date.now()}`;
    const subSave = await fetch(`${BASE_URL}/api/push/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: s1Cookie },
      body: JSON.stringify({
        subscription: {
          endpoint: fakeEndpoint,
          keys: { p256dh: "BTestKey123456", auth: "AuthTest123" },
        },
      }),
    }).then((r) => r.json());
    if (!subSave.success) throw new Error("Failed to save push subscription");

    const subDel = await fetch(`${BASE_URL}/api/push/subscribe`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json", Cookie: s1Cookie },
      body: JSON.stringify({ endpoint: fakeEndpoint }),
    }).then((r) => r.json());
    if (!subDel.success) throw new Error("Failed to delete push subscription");

    // Delete CRM enquiry via API
    const delEnq = await fetch(`${BASE_URL}/api/admin/enquiries/${enqId}`, {
      method: "DELETE",
      headers: { Cookie: adminCookie },
    }).then((r) => r.json());
    if (!delEnq.success) throw new Error("Admin enquiry delete failed");

    console.log("\n🎉 ALL PYTHON COURSE, SPAM GUARD, CRM, BULK ATTENDANCE, CSV & PUSH TESTS PASSED!");
  } finally {
    if (createdEnquiryIds.length > 0) {
      await prisma.enquiry.deleteMany({ where: { id: { in: createdEnquiryIds } } });
    }
    if (createdStudentIds.length > 0) {
      await prisma.attendance.deleteMany({ where: { studentId: { in: createdStudentIds } } });
      await prisma.pushSubscription.deleteMany({ where: { userId: { in: createdStudentIds } } });
      await prisma.student.deleteMany({ where: { id: { in: createdStudentIds } } });
    }
    if (createdTeacherIds.length > 0) {
      await prisma.teacher.deleteMany({ where: { id: { in: createdTeacherIds } } });
    }
    await prisma.$disconnect();
    console.log("✨ Database cleanup complete.");
  }
}

runTests().catch((err) => {
  console.error("\n❌ TEST SUITE FAILED:", err);
  process.exit(1);
});
