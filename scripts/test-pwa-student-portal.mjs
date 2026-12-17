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
  const createdStudentIds = [];
  const createdCertIds = [];
  let originalCampusConfig = null;
  let createdCampusConfig = false;

  try {
    console.log("🔍 1. Testing PWA Manifest, Icons, Service Worker & Privacy Headers...");
    const manifestRes = await fetch(`${BASE_URL}/manifest.webmanifest`);
    if (manifestRes.status !== 200) throw new Error(`Manifest status: ${manifestRes.status}`);
    const manifest = await manifestRes.json();
    if (manifest.start_url !== "/student" || manifest.display !== "standalone") {
      throw new Error(`Invalid manifest config: ${JSON.stringify(manifest)}`);
    }

    const icon192 = await fetch(`${BASE_URL}/icons/icon-192.png`);
    const icon512 = await fetch(`${BASE_URL}/icons/icon-512.png`);
    if (icon192.status !== 200 || icon512.status !== 200) {
      throw new Error("PWA PNG icons missing!");
    }

    const swRes = await fetch(`${BASE_URL}/sw.js`);
    if (swRes.status !== 200) throw new Error(`sw.js status: ${swRes.status}`);

    const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
    const robotsText = await robotsRes.text();
    if (!robotsText.includes("/student/") || !robotsText.includes("/admin/")) {
      throw new Error(`robots.txt missing private disallow rules: ${robotsText}`);
    }

    console.log("🔒 2. Testing Unauthenticated Access Guards...");
    const stuPageRes = await fetch(`${BASE_URL}/student`, { redirect: "manual" });
    if (stuPageRes.status !== 307 || !stuPageRes.headers.get("location")?.includes("/student/login")) {
      throw new Error(`Expected 307 redirect on /student, got ${stuPageRes.status}`);
    }

    const stuApiRes = await fetch(`${BASE_URL}/api/student/me`);
    if (stuApiRes.status !== 401) throw new Error(`Expected 401 on /api/student/me, got ${stuApiRes.status}`);

    const adminStuApiRes = await fetch(`${BASE_URL}/api/admin/students`);
    if (adminStuApiRes.status !== 401) {
      throw new Error(`Expected 401 on /api/admin/students, got ${adminStuApiRes.status}`);
    }

    console.log("🔑 3. Logging into Admin Portal & Enrolling 2 Isolated Test Students...");
    const adminLoginRes = await fetch(`${BASE_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: process.env.ADMIN_USER,
        password: process.env.ADMIN_PASS,
      }),
    });
    if (adminLoginRes.status !== 200) {
      throw new Error(`Admin login failed with status ${adminLoginRes.status}`);
    }
    const adminCookie = extractCookie(adminLoginRes.headers.getSetCookie(), "admin_session");
    if (!adminCookie) throw new Error("Admin signed cookie not issued!");

    const phoneA = "9999900001";
    const phoneB = "9999900002";

    // Remove stale leftovers if any
    await prisma.student.deleteMany({ where: { phone: { in: [phoneA, phoneB] } } });

    const createARes = await fetch(`${BASE_URL}/api/admin/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        fullName: "Audit Student Alpha",
        phone: phoneA,
        course: "data-analytics",
        batchTiming: "Morning 9:00 AM - 11:00 AM",
      }),
    });
    const createAJson = await createARes.json();
    if (!createAJson.success) throw new Error(`Create Student A failed: ${createAJson.message}`);
    createdStudentIds.push(createAJson.student.id);
    const passA = createAJson.issuedCredentials.password;

    const createBRes = await fetch(`${BASE_URL}/api/admin/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        fullName: "Audit Student Beta",
        phone: phoneB,
        course: "web-development",
        batchTiming: "Afternoon 2:00 PM - 4:00 PM",
        admissionDate: "2026-09-15",
      }),
    });
    const createBJson = await createBRes.json();
    if (!createBJson.success) throw new Error(`Create Student B failed: ${createBJson.message}`);
    createdStudentIds.push(createBJson.student.id);
    const passB = createBJson.issuedCredentials.password;

    const dbStuB = await prisma.student.findUnique({ where: { id: createBJson.student.id } });
    if (!dbStuB || dbStuB.admissionDate !== "2026-09-15") {
      throw new Error(`Custom past admissionDate failed! Got: ${dbStuB?.admissionDate}`);
    }

    // Check password hashing in DB
    const dbStuA = await prisma.student.findUnique({ where: { id: createAJson.student.id } });
    if (!dbStuA || dbStuA.passwordHash === passA || !dbStuA.passwordHash.includes(":")) {
      throw new Error("Password is not securely salted & hashed in database!");
    }

    console.log("📍 4. Configuring Campus GPS Attendance Window for Automated Check...");
    originalCampusConfig = await prisma.campusAttendanceConfig.findUnique({
      where: { id: "default" },
    });
    if (!originalCampusConfig) createdCampusConfig = true;

    const gpsCfgRes = await fetch(`${BASE_URL}/api/admin/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        action: "update_gps_config",
        isEnabled: true,
        latitude: 27.610538,
        longitude: 75.139902,
        radiusMeters: 120,
        openHourIST: 0,
        closeHourIST: 24,
        allowSunday: true,
      }),
    });
    const gpsCfgJson = await gpsCfgRes.json();
    if (!gpsCfgJson.success || !gpsCfgJson.campusConfig?.isEnabled) {
      throw new Error("Failed to configure Campus GPS attendance settings");
    }

    console.log("📱 5. Testing Student A Mobile+Password Login & Campus GPS Attendance Flow...");
    const stuLoginRes = await fetch(`${BASE_URL}/api/student/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: phoneA, password: passA }),
    });
    if (stuLoginRes.status !== 200) throw new Error("Student A login failed!");
    const stuACookie = extractCookie(stuLoginRes.headers.getSetCookie(), "srs_student_session");
    if (!stuACookie) throw new Error("Student A cookie missing!");

    // Cross-role check: Student A must NOT access Admin API
    const crossRoleRes = await fetch(`${BASE_URL}/api/admin/students`, {
      headers: { Cookie: stuACookie },
    });
    if (crossRoleRes.status !== 401) {
      throw new Error(`SECURITY FAIL: Student accessed admin API (${crossRoleRes.status})`);
    }

    // Outside campus check (~5km away MUST be blocked with 403)
    const farAttRes = await fetch(`${BASE_URL}/api/student/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: stuACookie },
      body: JSON.stringify({ latitude: 27.655, longitude: 75.1399 }),
    });
    if (farAttRes.status !== 403) {
      throw new Error(`Expected 403 when outside campus radius, got ${farAttRes.status}`);
    }

    // Inside campus check (~10m from SRS Sakpura Mohlla campus -> 200 PRESENT)
    const goodAttRes = await fetch(`${BASE_URL}/api/student/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: stuACookie },
      body: JSON.stringify({ latitude: 27.6106, longitude: 75.1399 }),
    });
    if (goodAttRes.status !== 200) {
      throw new Error(`Expected 200 for in-campus GPS attendance, got ${goodAttRes.status}`);
    }

    // Duplicate attendance same day check
    const dupAttRes = await fetch(`${BASE_URL}/api/student/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: stuACookie },
      body: JSON.stringify({ latitude: 27.6106, longitude: 75.1399 }),
    });
    if (dupAttRes.status !== 409) {
      throw new Error(`Expected 409 duplicate rejection, got ${dupAttRes.status}`);
    }

    // Paused GPS check using Student B
    const stuBLoginRes = await fetch(`${BASE_URL}/api/student/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: phoneB, password: passB }),
    });
    const stuBCookie = extractCookie(stuBLoginRes.headers.getSetCookie(), "srs_student_session");
    await fetch(`${BASE_URL}/api/admin/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ action: "update_gps_config", isEnabled: false }),
    });
    const pausedAttRes = await fetch(`${BASE_URL}/api/student/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: stuBCookie },
      body: JSON.stringify({ latitude: 27.6106, longitude: 75.1399 }),
    });
    if (pausedAttRes.status !== 403) {
      throw new Error(`Paused GPS attendance was not blocked! Got status ${pausedAttRes.status}`);
    }

    console.log("🛡️ 6. Testing Strict IDOR & Cookie Tampering Isolation...");
    const meRes = await fetch(`${BASE_URL}/api/student/me?studentId=${createBJson.student.id}`, {
      headers: { Cookie: stuACookie },
    });
    const meJson = await meRes.json();
    const serialized = JSON.stringify(meJson);
    if (
      !meJson.success ||
      meJson.student.fullName !== "Audit Student Alpha" ||
      serialized.includes("Audit Student Beta") ||
      serialized.includes(phoneB)
    ) {
      throw new Error("IDOR ISOLATION FAIL: Student A saw wrong/Student B data!");
    }

    // Tampered token signature check (both last-char canonical check and middle-char flip)
    const tamperedCookie = stuACookie.slice(0, -1) + (stuACookie.endsWith("A") ? "B" : "A");
    const tamperRes = await fetch(`${BASE_URL}/api/student/me`, {
      headers: { Cookie: tamperedCookie },
    });
    if (tamperRes.status !== 401) {
      throw new Error(`SECURITY FAIL: Tampered cookie accepted (${tamperRes.status})`);
    }

    const eqIdx = stuACookie.indexOf("=");
    const cookieVal = stuACookie.slice(eqIdx + 1);
    const dotIdx = cookieVal.indexOf(".");
    const tamperedMid =
      stuACookie.slice(0, eqIdx + 1) +
      cookieVal.slice(0, dotIdx + 5) +
      (cookieVal[dotIdx + 5] === "X" ? "Y" : "X") +
      cookieVal.slice(dotIdx + 6);
    const tamperMidRes = await fetch(`${BASE_URL}/api/student/me`, {
      headers: { Cookie: tamperedMid },
    });
    if (tamperMidRes.status !== 401) {
      throw new Error(`SECURITY FAIL: Middle-tampered cookie accepted (${tamperMidRes.status})`);
    }

    console.log("🎓 7. Testing 1-Click Certificate Generation & Public Verification...");
    const genCertRes = await fetch(
      `${BASE_URL}/api/admin/students/${createAJson.student.id}/certificate`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Cookie: adminCookie },
        body: JSON.stringify({ grade: "A+" }),
      }
    );
    const genCertJson = await genCertRes.json();
    if (!genCertJson.success || !genCertJson.certificate?.certId) {
      throw new Error(`1-click certificate generation failed: ${JSON.stringify(genCertJson)}`);
    }
    const certId = genCertJson.certificate.certId;
    createdCertIds.push(certId);

    // Student A's private profile now shows COMPLETED + Certificate
    const meAfterCertRes = await fetch(`${BASE_URL}/api/student/me`, {
      headers: { Cookie: stuACookie },
    });
    const meAfterCert = await meAfterCertRes.json();
    if (
      meAfterCert.student.status !== "COMPLETED" ||
      meAfterCert.certificate?.certId !== certId
    ) {
      throw new Error("Certificate not synced onto Student A private dashboard!");
    }

    // Public verification endpoint immediately verifies it
    const verifyRes = await fetch(`${BASE_URL}/api/verify?id=${encodeURIComponent(certId)}`);
    const verifyJson = await verifyRes.json();
    if (!verifyJson.found || verifyJson.data?.studentName !== "Audit Student Alpha") {
      throw new Error("Public /api/verify failed to verify newly generated certificate!");
    }

    console.log("\n✅ ALL PWA, SECURITY, CAMPUS GPS ATTENDANCE, IDOR & 1-CLICK CERTIFICATE TESTS PASSED!");
  } finally {
    if (createdCertIds.length > 0) {
      await prisma.certificate.deleteMany({ where: { certId: { in: createdCertIds } } });
    }
    if (createdStudentIds.length > 0) {
      await prisma.student.deleteMany({ where: { id: { in: createdStudentIds } } });
    }
    if (originalCampusConfig) {
      await prisma.campusAttendanceConfig.update({
        where: { id: "default" },
        data: {
          isEnabled: originalCampusConfig.isEnabled,
          latitude: originalCampusConfig.latitude,
          longitude: originalCampusConfig.longitude,
          radiusMeters: originalCampusConfig.radiusMeters,
          openHourIST: originalCampusConfig.openHourIST,
          closeHourIST: originalCampusConfig.closeHourIST,
          allowSunday: originalCampusConfig.allowSunday,
        },
      });
    } else if (createdCampusConfig) {
      await prisma.campusAttendanceConfig.upsert({
        where: { id: "default" },
        update: {
          isEnabled: true,
          latitude: 27.610538,
          longitude: 75.139902,
          radiusMeters: 120,
          openHourIST: 9,
          closeHourIST: 19,
          allowSunday: false,
        },
        create: {
          id: "default",
          isEnabled: true,
          latitude: 27.610538,
          longitude: 75.139902,
          radiusMeters: 120,
          openHourIST: 9,
          closeHourIST: 19,
          allowSunday: false,
        },
      });
    }
    await prisma.$disconnect();
  }
}

runTests().catch((err) => {
  console.error("❌ E2E Verification Failed:", err);
  process.exit(1);
});
