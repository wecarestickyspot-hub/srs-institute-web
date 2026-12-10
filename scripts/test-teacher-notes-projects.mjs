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
  const createdTeacherIds = [];
  const createdStudentIds = [];
  const createdFileIds = [];
  const createdNoteIds = [];
  const createdProjectIds = [];
  const createdAnnouncementIds = [];

  const t1Phone = "9888800001";
  const t2Phone = "9888800002";
  const s1Phone = "9888800011";
  const s2Phone = "9888800012";

  try {
    // Cleanup stale test artifacts before starting
    await prisma.student.deleteMany({ where: { phone: { in: [s1Phone, s2Phone] } } });
    await prisma.teacher.deleteMany({ where: { phone: { in: [t1Phone, t2Phone] } } });

    console.log("🔒 1. Checking unauthenticated access guards for Teacher & File APIs...");
    const teacherPageRes = await fetch(`${BASE_URL}/teacher`, { redirect: "manual" });
    if (
      teacherPageRes.status !== 307 ||
      !teacherPageRes.headers.get("location")?.includes("/teacher/login")
    ) {
      throw new Error(`Expected 307 redirect on /teacher, got ${teacherPageRes.status}`);
    }

    const teacherMeUnauth = await fetch(`${BASE_URL}/api/teacher/me`);
    if (teacherMeUnauth.status !== 401) {
      throw new Error(`Expected 401 on /api/teacher/me, got ${teacherMeUnauth.status}`);
    }

    const adminTeachersUnauth = await fetch(`${BASE_URL}/api/admin/teachers`);
    if (adminTeachersUnauth.status !== 401) {
      throw new Error(`Expected 401 on /api/admin/teachers, got ${adminTeachersUnauth.status}`);
    }

    const uploadUnauth = await fetch(`${BASE_URL}/api/files/upload`, { method: "POST" });
    if (uploadUnauth.status !== 401) {
      throw new Error(`Expected 401 on /api/files/upload, got ${uploadUnauth.status}`);
    }

    console.log("🔑 2. Logging in as Admin & provisioning 2 Teachers + 2 Students...");
    const adminLoginRes = await fetch(`${BASE_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: process.env.ADMIN_USER,
        password: process.env.ADMIN_PASS,
      }),
    });
    if (adminLoginRes.status !== 200) {
      throw new Error(`Admin login failed (${adminLoginRes.status})`);
    }
    const adminCookie = extractCookie(adminLoginRes.headers.getSetCookie(), "admin_session");
    if (!adminCookie) throw new Error("Admin cookie missing");

    const createT1 = await fetch(`${BASE_URL}/api/admin/teachers`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        name: "Audit Faculty One",
        phone: t1Phone,
        designation: "Data Analytics Lead",
        assignedCourses: ["data-analytics"],
      }),
    }).then((r) => r.json());
    if (!createT1.success) throw new Error(`Create Teacher 1 failed: ${createT1.message}`);
    createdTeacherIds.push(createT1.teacher.id);
    const t1Pass = createT1.issuedCredentials.password;

    const createT2 = await fetch(`${BASE_URL}/api/admin/teachers`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        name: "Audit Faculty Two",
        phone: t2Phone,
        designation: "Web Dev Mentor",
        assignedCourses: ["web-development"],
      }),
    }).then((r) => r.json());
    if (!createT2.success) throw new Error(`Create Teacher 2 failed: ${createT2.message}`);
    createdTeacherIds.push(createT2.teacher.id);
    const t2Pass = createT2.issuedCredentials.password;

    const createS1 = await fetch(`${BASE_URL}/api/admin/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        fullName: "Student DataAnalytics One",
        phone: s1Phone,
        course: "data-analytics",
        teacherId: createT1.teacher.id,
        batchTiming: "Morning 9:00 AM - 11:00 AM",
      }),
    }).then((r) => r.json());
    if (!createS1.success) throw new Error(`Create Student 1 failed: ${createS1.message}`);
    createdStudentIds.push(createS1.student.id);
    const s1Pass = createS1.issuedCredentials.password;

    const createS2 = await fetch(`${BASE_URL}/api/admin/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({
        fullName: "Student WebDev Two",
        phone: s2Phone,
        course: "web-development",
        teacherId: createT2.teacher.id,
        batchTiming: "Evening 4:00 PM - 6:00 PM",
      }),
    }).then((r) => r.json());
    if (!createS2.success) throw new Error(`Create Student 2 failed: ${createS2.message}`);
    createdStudentIds.push(createS2.student.id);
    const s2Pass = createS2.issuedCredentials.password;

    console.log("👨‍🏫 3. Testing Teacher 1 Faculty Isolation & Cross-Student Attendance Guard...");
    const t1LoginRes = await fetch(`${BASE_URL}/api/teacher/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: t1Phone, password: t1Pass }),
    });
    const t1LoginJson = await t1LoginRes.json();
    if (!t1LoginJson.success) throw new Error(`Teacher 1 login failed: ${t1LoginJson.message}`);
    const t1Cookie = extractCookie(t1LoginRes.headers.getSetCookie(), "srs_teacher_session");
    if (!t1Cookie) throw new Error("Teacher 1 cookie missing");

    const t1Me = await fetch(`${BASE_URL}/api/teacher/me`, {
      headers: { Cookie: t1Cookie },
    }).then((r) => r.json());
    if (!t1Me.success) throw new Error(`Teacher 1 /me failed: ${t1Me.message}`);
    const t1StudentIds = t1Me.students.map((s) => s.id);
    if (!t1StudentIds.includes(createS1.student.id)) {
      throw new Error("Teacher 1 did not receive their assigned Student 1");
    }
    if (t1StudentIds.includes(createS2.student.id)) {
      throw new Error("FACULTY ISOLATION BREACH: Teacher 1 can see Teacher 2's student!");
    }

    // Cross-faculty attendance attempt MUST be blocked with 403
    const crossAttRes = await fetch(`${BASE_URL}/api/teacher/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: t1Cookie },
      body: JSON.stringify({ studentId: createS2.student.id, status: "PRESENT" }),
    });
    if (crossAttRes.status !== 403) {
      throw new Error(`Expected 403 for cross-faculty attendance, got ${crossAttRes.status}`);
    }

    const ownAttRes = await fetch(`${BASE_URL}/api/teacher/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: t1Cookie },
      body: JSON.stringify({ studentId: createS1.student.id, status: "PRESENT" }),
    });
    if (ownAttRes.status !== 200) {
      throw new Error(`Expected 200 for Teacher 1 marking own student, got ${ownAttRes.status}`);
    }

    console.log("📁 4. Testing Secure File Upload, Executable Blocking & Course Publishing...");
    // Block .exe upload
    const exeForm = new FormData();
    exeForm.append("courseSlug", "data-analytics");
    exeForm.append("file", new Blob(["MZ_FAKE_EXE"], { type: "application/octet-stream" }), "malware.exe");
    const exeRes = await fetch(`${BASE_URL}/api/files/upload`, {
      method: "POST",
      headers: { Cookie: t1Cookie },
      body: exeForm,
    });
    if (exeRes.status !== 400) {
      throw new Error(`Expected 400 blocking .exe file upload, got ${exeRes.status}`);
    }

    // Block uploading for unassigned course
    const wrongCourseForm = new FormData();
    wrongCourseForm.append("courseSlug", "web-development");
    wrongCourseForm.append("file", new Blob(["Notes"], { type: "text/plain" }), "web.txt");
    const wrongCourseRes = await fetch(`${BASE_URL}/api/files/upload`, {
      method: "POST",
      headers: { Cookie: t1Cookie },
      body: wrongCourseForm,
    });
    if (wrongCourseRes.status !== 403) {
      throw new Error(`Expected 403 for uploading to unassigned course, got ${wrongCourseRes.status}`);
    }

    // Upload valid Data Analytics note attachment
    const noteContent = "SRS Data Analytics Day 1: SQL SELECT, WHERE, GROUP BY Queries";
    const validForm = new FormData();
    validForm.append("courseSlug", "data-analytics");
    validForm.append("file", new Blob([noteContent], { type: "application/pdf" }), "day1-sql-notes.pdf");
    const validUploadJson = await fetch(`${BASE_URL}/api/files/upload`, {
      method: "POST",
      headers: { Cookie: t1Cookie },
      body: validForm,
    }).then((r) => r.json());
    if (!validUploadJson.success) {
      throw new Error(`Valid note file upload failed: ${validUploadJson.message}`);
    }
    const noteFileId = validUploadJson.file.id;
    createdFileIds.push(noteFileId);

    // Publish Daily Note
    const createNoteJson = await fetch(`${BASE_URL}/api/teacher/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: t1Cookie },
      body: JSON.stringify({
        courseSlug: "data-analytics",
        title: "Day 1 - SQL Foundations",
        topic: "SELECT & GROUP BY",
        description: "Practice all 10 queries from the PDF.",
        attachmentId: noteFileId,
        attachmentName: validUploadJson.file.fileName,
      }),
    }).then((r) => r.json());
    if (!createNoteJson.success) throw new Error(`Create note failed: ${createNoteJson.message}`);
    createdNoteIds.push(createNoteJson.note.id);

    // Publish Course Project
    const createProjectJson = await fetch(`${BASE_URL}/api/teacher/projects`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: t1Cookie },
      body: JSON.stringify({
        courseSlug: "data-analytics",
        title: "Sales KPI Dashboard Project",
        description: "Build an interactive Power BI dashboard from retail CSV.",
        dueDate: "2026-12-20",
        attachmentId: noteFileId,
        attachmentName: validUploadJson.file.fileName,
      }),
    }).then((r) => r.json());
    if (!createProjectJson.success) {
      throw new Error(`Create project failed: ${createProjectJson.message}`);
    }
    const projectId = createProjectJson.project.id;
    createdProjectIds.push(projectId);

    // Publish Course Announcement
    const createNoticeJson = await fetch(`${BASE_URL}/api/teacher/announcements`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: t1Cookie },
      body: JSON.stringify({
        courseSlug: "data-analytics",
        message: "Tomorrow SQL practical lab at 10 AM sharp.",
      }),
    }).then((r) => r.json());
    if (!createNoticeJson.success) {
      throw new Error(`Create notice failed: ${createNoticeJson.message}`);
    }
    createdAnnouncementIds.push(createNoticeJson.announcement.id);

    console.log("🎓 5. Testing Student 1 Access, Download & Project Submission...");
    const s1LoginRes = await fetch(`${BASE_URL}/api/student/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: s1Phone, password: s1Pass }),
    });
    const s1Cookie = extractCookie(s1LoginRes.headers.getSetCookie(), "srs_student_session");
    if (!s1Cookie) throw new Error("Student 1 cookie missing");

    const s1Me = await fetch(`${BASE_URL}/api/student/me`, {
      headers: { Cookie: s1Cookie },
    }).then((r) => r.json());
    if (!s1Me.success) throw new Error("Student 1 /me failed");
    if (s1Me.student.assignedTeacher?.name !== "Audit Faculty One") {
      throw new Error(`Expected assigned faculty 'Audit Faculty One', got ${s1Me.student.assignedTeacher?.name}`);
    }
    if (!s1Me.dailyNotes.some((n) => n.id === createNoteJson.note.id)) {
      throw new Error("Student 1 did not see their course Daily Note");
    }
    if (!s1Me.projects.some((p) => p.id === projectId)) {
      throw new Error("Student 1 did not see their course Project");
    }
    if (!s1Me.announcements.some((a) => a.id === createNoticeJson.announcement.id)) {
      throw new Error("Student 1 did not see their course Notice");
    }

    // Download note file as Student 1
    const s1DownloadRes = await fetch(`${BASE_URL}/api/files/${noteFileId}`, {
      headers: { Cookie: s1Cookie },
    });
    if (s1DownloadRes.status !== 200) {
      throw new Error(`Student 1 failed to download course note (${s1DownloadRes.status})`);
    }
    const downloadedText = await s1DownloadRes.text();
    if (downloadedText !== noteContent) {
      throw new Error("Downloaded note content corrupted!");
    }

    // Student 1 uploads project solution file and submits
    const subForm = new FormData();
    subForm.append("courseSlug", "data-analytics");
    subForm.append("file", new Blob(["Student1 Dashboard Solution"], { type: "text/plain" }), "s1-solution.txt");
    const subFileJson = await fetch(`${BASE_URL}/api/files/upload`, {
      method: "POST",
      headers: { Cookie: s1Cookie },
      body: subForm,
    }).then((r) => r.json());
    if (!subFileJson.success) throw new Error(`Student 1 file upload failed: ${subFileJson.message}`);
    const subFileId = subFileJson.file.id;
    createdFileIds.push(subFileId);

    const submitJson = await fetch(`${BASE_URL}/api/student/projects/${projectId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: s1Cookie },
      body: JSON.stringify({
        submissionLink: "https://github.com/example/s1-dashboard",
        attachmentId: subFileId,
        attachmentName: subFileJson.file.fileName,
        studentNote: "Completed all KPI charts.",
      }),
    }).then((r) => r.json());
    if (!submitJson.success) throw new Error(`Student 1 submit failed: ${submitJson.message}`);
    const submissionId = submitJson.submission.id;

    console.log("🛡️ 6. Verifying Strict Cross-Course & Cross-Student Isolation (Student 2 & Teacher 2)...");
    const s2LoginRes = await fetch(`${BASE_URL}/api/student/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: s2Phone, password: s2Pass }),
    });
    const s2Cookie = extractCookie(s2LoginRes.headers.getSetCookie(), "srs_student_session");
    if (!s2Cookie) throw new Error("Student 2 cookie missing");

    const s2Me = await fetch(`${BASE_URL}/api/student/me`, {
      headers: { Cookie: s2Cookie },
    }).then((r) => r.json());
    if (s2Me.dailyNotes.some((n) => n.id === createNoteJson.note.id)) {
      throw new Error("COURSE ISOLATION BREACH: Web Dev student saw Data Analytics daily note!");
    }
    if (s2Me.projects.some((p) => p.id === projectId)) {
      throw new Error("COURSE ISOLATION BREACH: Web Dev student saw Data Analytics project!");
    }
    if (s2Me.announcements.some((a) => a.id === createNoticeJson.announcement.id)) {
      throw new Error("COURSE ISOLATION BREACH: Web Dev student saw Data Analytics notice!");
    }

    const s2NoteDownload = await fetch(`${BASE_URL}/api/files/${noteFileId}`, {
      headers: { Cookie: s2Cookie },
    });
    if (s2NoteDownload.status !== 403) {
      throw new Error(`Expected 403 when Student 2 downloads Data Analytics file, got ${s2NoteDownload.status}`);
    }

    const s2SubFileDownload = await fetch(`${BASE_URL}/api/files/${subFileId}`, {
      headers: { Cookie: s2Cookie },
    });
    if (s2SubFileDownload.status !== 403) {
      throw new Error(`Expected 403 when Student 2 downloads Student 1's submission file, got ${s2SubFileDownload.status}`);
    }

    const s2SubmitOther = await fetch(`${BASE_URL}/api/student/projects/${projectId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: s2Cookie },
      body: JSON.stringify({ studentNote: "Hacking other course" }),
    });
    if (s2SubmitOther.status !== 403) {
      throw new Error(`Expected 403 when Student 2 submits to Data Analytics project, got ${s2SubmitOther.status}`);
    }

    // Teacher 2 checks
    const t2LoginRes = await fetch(`${BASE_URL}/api/teacher/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: t2Phone, password: t2Pass }),
    });
    const t2Cookie = extractCookie(t2LoginRes.headers.getSetCookie(), "srs_teacher_session");
    if (!t2Cookie) throw new Error("Teacher 2 cookie missing");

    const t2Me = await fetch(`${BASE_URL}/api/teacher/me`, {
      headers: { Cookie: t2Cookie },
    }).then((r) => r.json());
    if (t2Me.students.some((s) => s.id === createS1.student.id)) {
      throw new Error("FACULTY ISOLATION BREACH: Teacher 2 can see Teacher 1's student!");
    }

    const t2ReviewOther = await fetch(`${BASE_URL}/api/teacher/submissions/${submissionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: t2Cookie },
      body: JSON.stringify({ status: "APPROVED", teacherFeedback: "Unauthorized" }),
    });
    if (t2ReviewOther.status !== 403) {
      throw new Error(`Expected 403 when Teacher 2 reviews Teacher 1 student submission, got ${t2ReviewOther.status}`);
    }

    console.log("✅ 7. Teacher 1 Reviewing Student 1 Submission & Admin Faculty Reassignment...");
    const t1ReviewJson = await fetch(`${BASE_URL}/api/teacher/submissions/${submissionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: t1Cookie },
      body: JSON.stringify({
        status: "APPROVED",
        teacherFeedback: "Excellent SQL and Power BI KPIs!",
      }),
    }).then((r) => r.json());
    if (!t1ReviewJson.success) {
      throw new Error(`Teacher 1 review failed: ${t1ReviewJson.message}`);
    }

    const s1AfterReview = await fetch(`${BASE_URL}/api/student/me`, {
      headers: { Cookie: s1Cookie },
    }).then((r) => r.json());
    const reviewedProj = s1AfterReview.projects.find((p) => p.id === projectId);
    if (
      reviewedProj?.mySubmission?.status !== "APPROVED" ||
      reviewedProj?.mySubmission?.teacherFeedback !== "Excellent SQL and Power BI KPIs!"
    ) {
      throw new Error("Student 1 did not see Teacher 1's APPROVED status & feedback");
    }

    // Admin Faculty reassignment check
    const reassignJson = await fetch(`${BASE_URL}/api/admin/students/${createS1.student.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Cookie: adminCookie },
      body: JSON.stringify({ teacherId: createT2.teacher.id }),
    }).then((r) => r.json());
    if (!reassignJson.success || reassignJson.student.teacherId !== createT2.teacher.id) {
      throw new Error("Admin failed to reassign Student 1 faculty");
    }

    console.log("\n🎉 ALL TEACHER PORTAL, FACULTY ISOLATION, NOTES, PROJECTS & FILE SECURITY TESTS PASSED!");
  } finally {
    console.log("🧹 Cleaning up test records...");
    if (createdProjectIds.length > 0) {
      await prisma.projectSubmission.deleteMany({
        where: { projectId: { in: createdProjectIds } },
      });
      await prisma.courseProject.deleteMany({
        where: { id: { in: createdProjectIds } },
      });
    }
    if (createdNoteIds.length > 0) {
      await prisma.dailyNote.deleteMany({
        where: { id: { in: createdNoteIds } },
      });
    }
    if (createdAnnouncementIds.length > 0) {
      await prisma.courseAnnouncement.deleteMany({
        where: { id: { in: createdAnnouncementIds } },
      });
    }
    if (createdFileIds.length > 0) {
      await prisma.uploadedFile.deleteMany({
        where: { id: { in: createdFileIds } },
      });
    }
    if (createdStudentIds.length > 0) {
      await prisma.attendance.deleteMany({
        where: { studentId: { in: createdStudentIds } },
      });
      await prisma.student.deleteMany({
        where: { id: { in: createdStudentIds } },
      });
    }
    if (createdTeacherIds.length > 0) {
      await prisma.teacher.deleteMany({
        where: { id: { in: createdTeacherIds } },
      });
    }
    await prisma.$disconnect();
    console.log("✨ Database cleanup complete.");
  }
}

runTests().catch((err) => {
  console.error("\n❌ TEST SUITE FAILED:", err);
  process.exit(1);
});
