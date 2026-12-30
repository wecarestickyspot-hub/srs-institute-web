"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { coursesData } from "@/data/courses";
import PrintableCertificate, { CertificateDetails } from "@/components/PrintableCertificate";
import HolidayManagerCard, { ManagedHolidayItem } from "@/components/HolidayManagerCard";
import AdminPaginationBar from "@/components/AdminPaginationBar";
import { ALL_COURSE_OPTIONS } from "@/lib/courses-helper";
import {
  CUSTOM_NOTE_CATEGORY,
  formatFileSize,
  getFileBadge,
  getNoteCategoryPresets,
  NOTE_FILE_ACCEPT,
  normalizeNoteAttachments,
  NoteAttachmentItem,
} from "@/lib/note-categories";
import {
  buildEnquiryFollowUpMessage,
  buildStudentCredentialsMessage,
  buildStudentPortalReminderMessage,
  buildTeacherCredentialsMessage,
  buildWhatsAppUrl,
} from "@/lib/whatsapp";
import {
  Award,
  BookOpenCheck,
  Users,
  Search,
  PlusCircle,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  CalendarCheck,
  UserPlus,
  Upload,
  KeyRound,
  Copy,
  Check,
  Printer,
  PauseCircle,
  PlayCircle,
  Inbox,
  X,
  Phone,
  FileText,
  FolderGit2,
  Download,
  Trash2,
  MessageCircle,
  MapPin,
} from "lucide-react";

interface CertificateItem {
  id: string;
  certId: string;
  studentName: string;
  course: string;
  issueDate: string;
  grade: string;
  createdAt: string;
}

interface StudentItem {
  id: string;
  rollNo: string;
  fullName: string;
  phone: string;
  email: string | null;
  courseSlug: string;
  courseName: string;
  batchTiming: string;
  admissionDate: string;
  totalClasses: number;
  status: string;
  certId: string | null;
  teacherId?: string | null;
  teacherName?: string | null;
  presentCount: number;
  markedCount: number;
  todayStatus: string | null;
}

interface TeacherItem {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  designation: string;
  assignedCourses: string[];
  isActive: boolean;
  _count?: { students: number; projects: number };
}

interface AdminNoteItem {
  id: string;
  title: string;
  topic?: string | null;
  category?: string | null;
  noteDate: string;
  courseName: string;
  attachmentId: string | null;
  attachmentName: string | null;
  attachments?: NoteAttachmentItem[];
  externalUrl: string | null;
  uploaderName: string;
}

interface AdminProjectItem {
  id: string;
  title: string;
  courseName: string;
  dueDate: string | null;
  teacherName: string;
  attachmentId: string | null;
  attachmentName: string | null;
  externalUrl: string | null;
  _count?: { submissions: number };
}

interface AdminAnnouncementItem {
  id: string;
  courseName: string;
  message: string;
  authorName: string;
}

interface AttendanceRegisterRow {
  id: string;
  rollNo: string;
  fullName: string;
  phone: string;
  courseSlug: string;
  courseName: string;
  batchTiming: string;
  studentStatus: string;
  todayAttendance: {
    id: string;
    status: string;
    markedBy: string;
    markedAt: string;
  } | null;
}

interface EnquiryItem {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  age: number | null;
  course: string;
  message: string | null;
  leadStatus: string;
  followUpDate: string | null;
  counselorNote: string | null;
  createdAt: string;
}

const BATCH_TIMINGS = [
  "Morning 8:00 AM - 10:00 AM",
  "Morning 9:00 AM - 11:00 AM",
  "Morning 11:00 AM - 1:00 PM",
  "Afternoon 2:00 PM - 4:00 PM",
  "Evening 4:00 PM - 6:00 PM",
  "Evening 5:00 PM - 7:00 PM",
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "students" | "teachers" | "attendance" | "content" | "certificates" | "enquiries"
  >("students");

  // Overview Stats
  const [stats, setStats] = useState({
    totalCertificates: 0,
    totalEnquiries: 0,
    totalStudents: 0,
    activeStudents: 0,
    todayPresentCount: 0,
    totalTeachers: 0,
  });
  const [todayIST, setTodayIST] = useState("");
  const [fetching, setFetching] = useState(true);

  // Students State
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [studentSearch, setStudentSearch] = useState("");
  const [studentFilter, setStudentFilter] = useState("ALL");
  const [studentMode, setStudentMode] = useState<"single" | "bulk">("single");
  const getInitialTodayIST = () =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

  const [studentForm, setStudentForm] = useState({
    fullName: "",
    phone: "",
    password: "",
    course: "",
    batchTiming: BATCH_TIMINGS[1],
    admissionDate: getInitialTodayIST(),
    teacherId: "",
    rollNo: "",
    email: "",
  });

  // Teachers State
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [teacherForm, setTeacherForm] = useState({
    name: "",
    phone: "",
    designation: "Faculty Mentor",
    password: "",
    assignedCourses: [] as string[],
  });
  const [savingTeacher, setSavingTeacher] = useState(false);
  const [teacherFeedback, setTeacherFeedback] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });
  const [teacherCreds, setTeacherCreds] = useState<{
    name: string;
    phone: string;
    password: string;
    coursesText?: string;
  } | null>(null);

  // Content (Daily Notes, Projects & Notices) State
  const [adminNotes, setAdminNotes] = useState<AdminNoteItem[]>([]);
  const [adminProjects, setAdminProjects] = useState<AdminProjectItem[]>([]);
  const [adminNotices, setAdminNotices] = useState<AdminAnnouncementItem[]>([]);
  const [contentMode, setContentMode] = useState<"note" | "project" | "announcement">("note");
  const [contentForm, setContentForm] = useState({
    courseSlug: ALL_COURSE_OPTIONS[0]?.slug || "web-design",
    title: "",
    category: "",
    customCategory: "",
    description: "",
    noteDate: getInitialTodayIST(),
    dueDate: "",
    externalUrl: "",
    message: "",
  });
  const [contentFiles, setContentFiles] = useState<File[]>([]);
  const [savingContent, setSavingContent] = useState(false);

  // Client-side pagination (10 per page) for long admin lists
  const ADMIN_PAGE_SIZE = 10;
  const [studentsPage, setStudentsPage] = useState(1);
  const [attPage, setAttPage] = useState(1);
  const [notesPage, setNotesPage] = useState(1);
  const [projectsPage, setProjectsPage] = useState(1);
  const [enquiriesPage, setEnquiriesPage] = useState(1);
  const [contentFeedback, setContentFeedback] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });
  const [bulkCsvText, setBulkCsvText] = useState("");
  const [savingStudent, setSavingStudent] = useState(false);
  const [studentFeedback, setStudentFeedback] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });
  const [issuedCreds, setIssuedCreds] = useState<{
    phone: string;
    password: string;
    rollNo?: string;
    name?: string;
    courseName?: string;
  } | null>(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  // 1-Click Certificate Generator / Link Existing Modal State
  const [certTargetStudent, setCertTargetStudent] = useState<StudentItem | null>(null);
  const [certActionMode, setCertActionMode] = useState<"link" | "generate">("generate");
  const [unlinkedCerts, setUnlinkedCerts] = useState<
    Array<{
      certId: string;
      studentName: string;
      course: string;
      issueDate: string;
      grade: string;
      isExactMatch?: boolean;
      isPartialMatch?: boolean;
    }>
  >([]);
  const [loadingUnlinkedCerts, setLoadingUnlinkedCerts] = useState(false);
  const [selectedLinkCertId, setSelectedLinkCertId] = useState("");
  const [keepCourseActiveOnLink, setKeepCourseActiveOnLink] = useState(true);
  const [certGrade, setCertGrade] = useState("A+");
  const [certIssueDate, setCertIssueDate] = useState(() =>
    new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  );
  const [generatingCert, setGeneratingCert] = useState(false);
  const [previewCertificate, setPreviewCertificate] = useState<CertificateDetails | null>(
    null
  );

  // Attendance Tab State (Campus GPS Geofence)
  const [campusConfig, setCampusConfig] = useState<{
    isEnabled: boolean;
    latitude: number;
    longitude: number;
    radiusMeters: number;
    openHourIST: number;
    closeHourIST: number;
    allowSunday: boolean;
    scheduleOpen?: boolean;
    scheduleReason?: string;
  }>({
    isEnabled: true,
    latitude: 27.610538,
    longitude: 75.139902,
    radiusMeters: 120,
    openHourIST: 9,
    closeHourIST: 19,
    allowSunday: false,
    scheduleOpen: true,
    scheduleReason: "",
  });
  const [gpsDetecting, setGpsDetecting] = useState(false);
  const [attendanceRegister, setAttendanceRegister] = useState<AttendanceRegisterRow[]>([]);
  const [holidays, setHolidays] = useState<ManagedHolidayItem[]>([]);
  const [attendanceMsg, setAttendanceMsg] = useState("");
  const [attCourseFilter, setAttCourseFilter] = useState("ALL");
  const [attBatchFilter, setAttBatchFilter] = useState("ALL");
  const [attSelectedIds, setAttSelectedIds] = useState<string[]>([]);
  const [attExportMonth, setAttExportMonth] = useState(() =>
    getInitialTodayIST().slice(0, 7)
  );

  // Certificates Registry State
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [certPage, setCertPage] = useState(1);
  const [certPagination, setCertPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [formData, setFormData] = useState({
    certId: "",
    studentName: "",
    course: "",
    issueDate: new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    grade: "A+",
  });
  const [customCertCourse, setCustomCertCourse] = useState("");
  const [loadingCertForm, setLoadingCertForm] = useState(false);
  const [formStatus, setFormStatus] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });

  // Enquiries CRM State
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState("ALL");
  const [enquiryDrafts, setEnquiryDrafts] = useState<
    Record<string, { leadStatus: string; followUpDate: string; counselorNote: string }>
  >({});
  const [enquiryFeedback, setEnquiryFeedback] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });

  const loadAllData = useCallback(
    async (certSearch = "", stuSearch = "", stuStatus = "ALL", pageNum = 1) => {
      setFetching(true);
      try {
        const adminParams = new URLSearchParams();
        adminParams.set("page", String(pageNum));
        adminParams.set("limit", "10");
        if (certSearch) adminParams.set("search", certSearch);

        const [adminRes, stuRes, attRes, teachRes, contentRes, holRes] = await Promise.all([
          fetch(`/api/admin?${adminParams.toString()}`),
          fetch(
            `/api/admin/students?search=${encodeURIComponent(
              stuSearch
            )}&status=${encodeURIComponent(stuStatus)}`
          ),
          fetch("/api/admin/attendance"),
          fetch("/api/admin/teachers"),
          fetch("/api/admin/content"),
          fetch("/api/admin/holidays"),
        ]);

        if (adminRes.status === 401 || stuRes.status === 401) {
          router.push("/admin/login");
          return;
        }

        const [adminJson, stuJson, attJson, teachJson, contentJson, holJson] = await Promise.all([
          adminRes.json(),
          stuRes.json(),
          attRes.json(),
          teachRes.json(),
          contentRes.json(),
          holRes.json(),
        ]);

        if (adminJson.success) {
          setCertificates(adminJson.certificates || []);
          if (adminJson.certPagination) {
            setCertPagination(adminJson.certPagination);
            setCertPage(adminJson.certPagination.page);
          }
          setEnquiries(adminJson.enquiries || []);
          if (adminJson.stats) setStats(adminJson.stats);
          if (adminJson.todayIST) setTodayIST(adminJson.todayIST);
        }
        if (stuJson.success) {
          setStudents(stuJson.students || []);
        }
        if (attJson.success) {
          if (attJson.campusConfig) setCampusConfig(attJson.campusConfig);
          setAttendanceRegister(attJson.register || []);
        }
        if (teachJson.success) {
          setTeachers(teachJson.teachers || []);
        }
        if (contentJson.success) {
          setAdminNotes(contentJson.notes || []);
          setAdminProjects(contentJson.projects || []);
          setAdminNotices(contentJson.announcements || []);
        }
        if (holJson.success) {
          setHolidays(holJson.holidays || []);
        }
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setFetching(false);
      }
    },
    [router]
  );

  useEffect(() => {
    let ignore = false;
    async function init() {
      if (!ignore) {
        await loadAllData();
      }
    }
    init();
    return () => {
      ignore = true;
    };
  }, [loadAllData]);

  // Add Single Student
  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStudent(true);
    setStudentFeedback({ type: "idle", message: "" });
    setIssuedCreds(null);

    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(studentForm),
      });
      const result = await res.json();
      if (result.success) {
        setStudentFeedback({ type: "success", message: result.message });
        if (result.issuedCredentials) {
          setIssuedCreds({
            ...result.issuedCredentials,
            name: studentForm.fullName,
            courseName: result.student?.courseName || studentForm.course,
          });
        }
        setStudentForm({
          fullName: "",
          phone: "",
          password: "",
          course: "",
          batchTiming: BATCH_TIMINGS[1],
          admissionDate: getInitialTodayIST(),
          teacherId: "",
          rollNo: "",
          email: "",
        });
        await loadAllData(searchQuery, studentSearch, studentFilter);
      } else {
        setStudentFeedback({ type: "error", message: result.message });
      }
    } catch {
      setStudentFeedback({ type: "error", message: "Network error adding student." });
    } finally {
      setSavingStudent(false);
    }
  };

  // Bulk CSV Import
  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkCsvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setStudentFeedback({ type: "error", message: "Paste CSV rows first." });
      return;
    }

    const parsedRows = lines
      .filter((line, idx) => !(idx === 0 && line.toLowerCase().includes("phone")))
      .map((line) => {
        const cols = line.split(",").map((c) => c.trim());
        const col4 = cols[4] || "";
        const col5 = cols[5] || "";
        const col4IsDate = /^\d{4}-\d{2}-\d{2}$/.test(col4) || /^\d{2}[/-]\d{2}[/-]\d{4}$/.test(col4);
        return {
          fullName: cols[0] || "",
          phone: cols[1] || "",
          course: cols[2] || "",
          batchTiming: cols[3] || BATCH_TIMINGS[1],
          admissionDate: col4IsDate ? col4 : getInitialTodayIST(),
          password: col4IsDate ? col5 : col4,
        };
      });

    setSavingStudent(true);
    setStudentFeedback({ type: "idle", message: "" });

    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "bulk", students: parsedRows }),
      });
      const result = await res.json();
      if (result.success) {
        const errorNotes =
          result.errors?.length > 0
            ? ` Issues: ${result.errors
                .slice(0, 3)
                .map((er: { row: number; reason: string }) => `Row ${er.row}: ${er.reason}`)
                .join("; ")}`
            : "";
        setStudentFeedback({
          type: result.created?.length > 0 ? "success" : "error",
          message: `${result.message}${errorNotes}`,
        });
        if (result.created?.length > 0) {
          setBulkCsvText("");
          await loadAllData(searchQuery, studentSearch, studentFilter);
        }
      } else {
        setStudentFeedback({ type: "error", message: result.message });
      }
    } catch {
      setStudentFeedback({ type: "error", message: "Bulk import failed." });
    } finally {
      setSavingStudent(false);
    }
  };

  const handleResetStudentPassword = async (stu: StudentItem) => {
    try {
      const res = await fetch(`/api/admin/students/${stu.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetPassword: true }),
      });
      const result = await res.json();
      if (result.success && result.resetCredentials) {
        setStudentFeedback({
          type: "success",
          message: `Password reset for ${stu.fullName}. Share new login credentials below.`,
        });
        setIssuedCreds({
          phone: result.resetCredentials.phone,
          password: result.resetCredentials.password,
          rollNo: stu.rollNo,
          name: stu.fullName,
          courseName: stu.courseName,
        });
      }
    } catch {
      setStudentFeedback({ type: "error", message: "Could not reset password." });
    }
  };

  const handleToggleSuspend = async (stu: StudentItem) => {
    const nextStatus = stu.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    const res = await fetch(`/api/admin/students/${stu.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadAllData(searchQuery, studentSearch, studentFilter);
    }
  };

  const openCertificatePanel = async (stu: StudentItem) => {
    setCertTargetStudent(stu);
    setSelectedLinkCertId("");
    setKeepCourseActiveOnLink(true);
    setUnlinkedCerts([]);
    setLoadingUnlinkedCerts(true);
    setCertActionMode("generate");
    try {
      const res = await fetch(`/api/admin/students/${stu.id}/certificate`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.unlinkedCerts)) {
        setUnlinkedCerts(json.unlinkedCerts);
        const exact = json.unlinkedCerts.find(
          (c: { isExactMatch?: boolean; certId: string }) => c.isExactMatch
        );
        if (exact) {
          setCertActionMode("link");
          setSelectedLinkCertId(exact.certId);
        }
      }
    } finally {
      setLoadingUnlinkedCerts(false);
    }
  };

  const handleLinkExistingCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTargetStudent || !selectedLinkCertId) return;
    setGeneratingCert(true);
    try {
      const res = await fetch(
        `/api/admin/students/${certTargetStudent.id}/certificate`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            certId: selectedLinkCertId,
            keepActive: keepCourseActiveOnLink,
          }),
        }
      );
      const result = await res.json();
      if (result.success) {
        setStudentFeedback({ type: "success", message: result.message });
        if (result.certificate) {
          setPreviewCertificate({
            ...result.certificate,
            rollNo: certTargetStudent.rollNo,
          });
        }
        setCertTargetStudent(null);
        await loadAllData(searchQuery, studentSearch, studentFilter);
      } else {
        setStudentFeedback({
          type: "error",
          message: result.message || "Failed to link certificate.",
        });
      }
    } catch {
      setStudentFeedback({
        type: "error",
        message: "Server error linking certificate.",
      });
    } finally {
      setGeneratingCert(false);
    }
  };

  // 1-Click Generate Certificate for Student
  const handleConfirmGenerateCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTargetStudent) return;
    setGeneratingCert(true);

    try {
      const res = await fetch(
        `/api/admin/students/${certTargetStudent.id}/certificate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            grade: certGrade,
            issueDate: certIssueDate,
          }),
        }
      );
      const result = await res.json();
      if (result.success && result.certificate) {
        setStudentFeedback({
          type: "success",
          message: result.message,
        });
        setPreviewCertificate({
          ...result.certificate,
          rollNo: certTargetStudent.rollNo,
        });
        setCertTargetStudent(null);
        await loadAllData(searchQuery, studentSearch, studentFilter);
      } else {
        setStudentFeedback({
          type: "error",
          message: result.message || "Failed to generate certificate.",
        });
      }
    } catch {
      setStudentFeedback({
        type: "error",
        message: "Server error generating certificate.",
      });
    } finally {
      setGeneratingCert(false);
    }
  };

  // Attendance Actions
  const handleAttendanceAction = async (payload: Record<string, unknown>) => {
    const res = await fetch("/api/admin/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (result.success) {
      setAttendanceMsg(result.message);
      await loadAllData(searchQuery, studentSearch, studentFilter);
    }
  };

  const handleUseCurrentGpsForCampus = () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setAttendanceMsg("Browser geolocation is not supported on this device.");
      return;
    }
    setGpsDetecting(true);
    setAttendanceMsg("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(6));
        const nextLng = Number(pos.coords.longitude.toFixed(6));
        setCampusConfig((prev) => ({
          ...prev,
          latitude: nextLat,
          longitude: nextLng,
        }));
        await handleAttendanceAction({
          action: "update_gps_config",
          ...campusConfig,
          latitude: nextLat,
          longitude: nextLng,
        });
        setGpsDetecting(false);
      },
      () => {
        setGpsDetecting(false);
        setAttendanceMsg(
          "Could not access location. Allow Location permission or enter Latitude/Longitude manually."
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Manual Certificate Registration
  const handleManualCertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedCourse =
      formData.course === "__CUSTOM__"
        ? customCertCourse.trim()
        : formData.course.trim();

    if (!formData.certId.trim() || !formData.studentName.trim() || !resolvedCourse) {
      setFormStatus({ type: "error", message: "Please fill out all required fields." });
      return;
    }
    setLoadingCertForm(true);
    setFormStatus({ type: "idle", message: "" });
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certId: formData.certId.trim().toUpperCase(),
          studentName: formData.studentName.trim(),
          course: resolvedCourse,
          issueDate: formData.issueDate.trim(),
          grade: formData.grade,
        }),
      });
      const result = await res.json();
      if (result.success) {
        setFormStatus({
          type: "success",
          message: `Certificate ${formData.certId.toUpperCase()} registered successfully!`,
        });
        setFormData({
          certId: "",
          studentName: "",
          course: "",
          issueDate: new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
          grade: "A+",
        });
        setCustomCertCourse("");
        setCertPage(1);
        await loadAllData(searchQuery, studentSearch, studentFilter, 1);
      } else {
        setFormStatus({
          type: "error",
          message: result.message || "Failed to register certificate.",
        });
      }
    } catch {
      setFormStatus({ type: "error", message: "Network or database connection error." });
    } finally {
      setLoadingCertForm(false);
    }
  };

  const handleCopyCreds = () => {
    if (!issuedCreds) return;
    const text = `SRS Student App Login (${issuedCreds.name || issuedCreds.rollNo})\nPortal Link: https://srscomputerinstitute.in/student/login\nMobile: ${issuedCreds.phone}\nPassword: ${issuedCreds.password}`;
    navigator.clipboard?.writeText(text);
    setCopiedCreds(true);
    setTimeout(() => setCopiedCreds(false), 2000);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  // Teachers Management Handlers
  const handleToggleTeacherCourse = (slug: string) => {
    setTeacherForm((prev) => ({
      ...prev,
      assignedCourses: prev.assignedCourses.includes(slug)
        ? prev.assignedCourses.filter((c) => c !== slug)
        : [...prev.assignedCourses, slug],
    }));
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTeacher(true);
    setTeacherFeedback({ type: "idle", message: "" });
    setTeacherCreds(null);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(teacherForm),
      });
      const json = await res.json();
      if (json.success) {
        setTeacherFeedback({ type: "success", message: json.message });
        if (json.issuedCredentials) {
          setTeacherCreds({
            ...json.issuedCredentials,
            coursesText:
              json.teacher?.assignedCourses?.join(", ") ||
              teacherForm.assignedCourses.join(", "),
          });
        }
        setTeacherForm({
          name: "",
          phone: "",
          designation: "Faculty Mentor",
          password: "",
          assignedCourses: [],
        });
        await loadAllData(searchQuery, studentSearch, studentFilter);
      } else {
        setTeacherFeedback({ type: "error", message: json.message });
      }
    } catch {
      setTeacherFeedback({ type: "error", message: "Failed to create teacher." });
    } finally {
      setSavingTeacher(false);
    }
  };

  const handleResetTeacherPassword = async (t: TeacherItem) => {
    const res = await fetch(`/api/admin/teachers/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resetPassword: true }),
    });
    const json = await res.json();
    if (json.success && json.resetCredentials) {
      setTeacherFeedback({ type: "success", message: json.message });
      setTeacherCreds({
        ...json.resetCredentials,
        coursesText: t.assignedCourses.join(", "),
      });
    }
  };

  const handleToggleTeacherStatus = async (t: TeacherItem) => {
    const res = await fetch(`/api/admin/teachers/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !t.isActive }),
    });
    if (res.ok) await loadAllData(searchQuery, studentSearch, studentFilter);
  };

  const handleReassignStudentTeacher = async (studentId: string, teacherId: string) => {
    const res = await fetch(`/api/admin/students/${studentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teacherId: teacherId || null }),
    });
    if (res.ok) {
      setStudentFeedback({ type: "success", message: "Updated student's assigned faculty." });
      await loadAllData(searchQuery, studentSearch, studentFilter);
    }
  };

  // Admin Content (Daily Notes, Projects & Announcements) Handler
  const handlePublishAdminContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContent(true);
    setContentFeedback({ type: "idle", message: "" });
    try {
      const uploadedAttachments: NoteAttachmentItem[] = [];
      if (contentMode !== "announcement" && contentFiles.length > 0) {
        const filesToUpload = contentMode === "note" ? contentFiles : contentFiles.slice(0, 1);
        for (const file of filesToUpload) {
          const fd = new FormData();
          fd.append("file", file);
          fd.append("courseSlug", contentForm.courseSlug);
          const upRes = await fetch("/api/files/upload", { method: "POST", body: fd });
          const upJson = await upRes.json();
          if (!upJson.success) throw new Error(upJson.message || "File upload failed.");
          uploadedAttachments.push({
            fileId: upJson.file.id,
            fileName: upJson.file.fileName,
            fileSize: file.size,
            mimeType: file.type || "application/octet-stream",
          });
        }
      }

      const finalCategory =
        contentForm.category === CUSTOM_NOTE_CATEGORY
          ? contentForm.customCategory.trim()
          : contentForm.category.trim();

      const primary = uploadedAttachments[0];
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: contentMode,
          courseSlug: contentForm.courseSlug,
          title: contentForm.title,
          category: contentMode === "note" ? finalCategory || undefined : undefined,
          topic: contentMode === "note" ? finalCategory || undefined : undefined,
          description: contentForm.description,
          noteDate: contentForm.noteDate,
          dueDate: contentForm.dueDate,
          externalUrl: contentForm.externalUrl,
          message: contentForm.message,
          attachmentId: primary?.fileId,
          attachmentName: primary?.fileName,
          attachments: contentMode === "note" ? uploadedAttachments : undefined,
        }),
      });
      const json = await res.json();
      setContentFeedback({
        type: json.success ? "success" : "error",
        message: json.message,
      });
      if (json.success) {
        setContentForm((prev) => ({
          ...prev,
          title: "",
          description: "",
          externalUrl: "",
          message: "",
          customCategory: "",
        }));
        setContentFiles([]);
        await loadAllData(searchQuery, studentSearch, studentFilter);
      }
    } catch (err: unknown) {
      setContentFeedback({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to publish.",
      });
    } finally {
      setSavingContent(false);
    }
  };

  const handleDeleteAdminContent = async (
    type: "note" | "project" | "announcement",
    id: string
  ) => {
    const res = await fetch(
      `/api/admin/content?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) await loadAllData(searchQuery, studentSearch, studentFilter);
  };

  const getEnquiryDraft = (enq: EnquiryItem) =>
    enquiryDrafts[enq.id] || {
      leadStatus: enq.leadStatus || "NEW",
      followUpDate: enq.followUpDate || "",
      counselorNote: enq.counselorNote || "",
    };

  const handleUpdateEnquiry = async (enq: EnquiryItem) => {
    const draft = getEnquiryDraft(enq);
    setEnquiryFeedback({ type: "idle", message: "" });
    const res = await fetch(`/api/admin/enquiries/${enq.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const json = await res.json();
    setEnquiryFeedback({
      type: json.success ? "success" : "error",
      message: json.message,
    });
    if (json.success) {
      await loadAllData(searchQuery, studentSearch, studentFilter);
    }
  };

  const handleDeleteEnquiry = async (enq: EnquiryItem) => {
    setEnquiryFeedback({ type: "idle", message: "" });
    const res = await fetch(`/api/admin/enquiries/${enq.id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    setEnquiryFeedback({
      type: json.success ? "success" : "error",
      message: json.message,
    });
    if (json.success) {
      await loadAllData(searchQuery, studentSearch, studentFilter);
    }
  };

  const filteredRegister = attendanceRegister.filter((row) => {
    const matchesCourse = attCourseFilter === "ALL" || row.courseSlug === attCourseFilter;
    const matchesBatch = attBatchFilter === "ALL" || row.batchTiming === attBatchFilter;
    return matchesCourse && matchesBatch;
  });
  const filteredRegisterIds = filteredRegister.map((r) => r.id);
  const allAttSelected =
    filteredRegisterIds.length > 0 &&
    filteredRegisterIds.every((id) => attSelectedIds.includes(id));

  const filteredEnquiries = enquiries.filter(
    (enq) => enquiryStatusFilter === "ALL" || (enq.leadStatus || "NEW") === enquiryStatusFilter
  );

  // Safely clamp pagination pages whenever filters/data change
  const safeStudentsPage = Math.min(studentsPage, Math.max(1, Math.ceil(students.length / ADMIN_PAGE_SIZE)));
  const pagedStudents = students.slice(
    (safeStudentsPage - 1) * ADMIN_PAGE_SIZE,
    safeStudentsPage * ADMIN_PAGE_SIZE
  );
  const safeAttPage = Math.min(attPage, Math.max(1, Math.ceil(filteredRegister.length / ADMIN_PAGE_SIZE)));
  const pagedRegister = filteredRegister.slice(
    (safeAttPage - 1) * ADMIN_PAGE_SIZE,
    safeAttPage * ADMIN_PAGE_SIZE
  );
  const safeNotesPage = Math.min(notesPage, Math.max(1, Math.ceil(adminNotes.length / ADMIN_PAGE_SIZE)));
  const pagedAdminNotes = adminNotes.slice(
    (safeNotesPage - 1) * ADMIN_PAGE_SIZE,
    safeNotesPage * ADMIN_PAGE_SIZE
  );
  const safeProjectsPage = Math.min(projectsPage, Math.max(1, Math.ceil(adminProjects.length / ADMIN_PAGE_SIZE)));
  const pagedAdminProjects = adminProjects.slice(
    (safeProjectsPage - 1) * ADMIN_PAGE_SIZE,
    safeProjectsPage * ADMIN_PAGE_SIZE
  );
  const safeEnquiriesPage = Math.min(enquiriesPage, Math.max(1, Math.ceil(filteredEnquiries.length / ADMIN_PAGE_SIZE)));
  const pagedEnquiries = filteredEnquiries.slice(
    (safeEnquiriesPage - 1) * ADMIN_PAGE_SIZE,
    safeEnquiriesPage * ADMIN_PAGE_SIZE
  );

  const adminTabs = [
    { id: "students" as const, label: "Students", count: stats.totalStudents, icon: Users },
    { id: "teachers" as const, label: "Teachers", count: teachers.length, icon: BookOpenCheck },
    { id: "attendance" as const, label: "Attendance", count: stats.todayPresentCount, icon: CalendarCheck },
    { id: "content" as const, label: "Notes & Projects", count: adminNotes.length + adminProjects.length, icon: FileText },
    { id: "certificates" as const, label: "Certificates", count: stats.totalCertificates, icon: Award },
    { id: "enquiries" as const, label: "Enquiries", count: stats.totalEnquiries, icon: Inbox },
  ];

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-[#0f172a] selection:bg-[#4f46e5]/15 selection:text-[#3730a3]">
      <div className="flex min-h-screen">
        {/* Desktop Admin Sidebar (Executive Slate + Indigo Shell) */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-[#e2e8f0] fixed inset-y-0 left-0 z-40 print:hidden">
          <div className="px-5 h-16 flex items-center gap-3 border-b border-[#f1f5f9]">
            <div className="relative w-8 h-8 rounded-lg overflow-hidden ring-1 ring-[#e2e8f0] flex-shrink-0">
              <Image
                src="/logo.jpg"
                alt="SRS Computer Institute"
                fill
                sizes="32px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-bold text-sm text-[#0f172a] leading-tight truncate">
                SRS Admin
              </p>
              <p className="text-[11px] font-semibold text-[#4f46e5] truncate">
                Executive Console
              </p>
            </div>
          </div>

          <nav
            aria-label="Admin Navigation"
            className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
          >
            {adminTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#eef2ff] text-[#4338ca]"
                      : "text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a]"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-[18px] h-[18px] flex-shrink-0 ${
                        active ? "text-[#4f46e5]" : "text-[#64748b]"
                      }`}
                    />
                    <span className="truncate">{tab.label}</span>
                  </span>
                  <span
                    className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full ${
                      active
                        ? "bg-[#4f46e5] text-white"
                        : "bg-[#f1f5f9] text-[#475569]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Quick Links & Actions */}
          <div className="p-3 border-t border-[#f1f5f9] space-y-1.5">
            <Link
              href="/student/login"
              target="_blank"
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] transition"
            >
              <span>Student & Teacher App</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#64748b]" />
            </Link>
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a] transition"
            >
              <span>Public Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#64748b]" />
            </Link>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => loadAllData(searchQuery, studentSearch, studentFilter)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold bg-[#f8fafc] hover:bg-[#f1f5f9] text-[#334155] border border-[#e2e8f0] cursor-pointer"
                title="Refresh All Data"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${fetching ? "animate-spin" : ""}`} />
                <span>Sync</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#dc2626] bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
          {/* Mobile & Tablet Header */}
          <header className="lg:hidden sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#e2e8f0] print:hidden">
            <div className="px-4 h-14 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative w-8 h-8 rounded-lg overflow-hidden ring-1 ring-[#e2e8f0] flex-shrink-0">
                  <Image
                    src="/logo.jpg"
                    alt="SRS Computer Institute"
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <span className="font-heading font-bold text-sm text-[#0f172a] block truncate">
                    SRS Admin
                  </span>
                  <span className="text-[10px] font-semibold text-[#4f46e5] block truncate">
                    Executive Console
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => loadAllData(searchQuery, studentSearch, studentFilter)}
                  className="w-9 h-9 rounded-xl bg-[#f1f5f9] text-[#475569] flex items-center justify-center cursor-pointer"
                  title="Refresh All Data"
                >
                  <RefreshCw className={`w-4 h-4 ${fetching ? "animate-spin" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-xs font-bold bg-red-50 text-red-700 border border-red-200 px-3 py-2 rounded-xl cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>

            {/* Mobile Horizontal Pill Tabs */}
            <div className="px-3 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
              {adminTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#4f46e5] text-white border-[#4f46e5]"
                        : "bg-[#f8fafc] text-[#475569] border-[#e2e8f0]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                    <span className="opacity-75 tabular-nums">({tab.count})</span>
                  </button>
                );
              })}
            </div>
          </header>

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex-grow w-full space-y-6">
        {/* Top Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
          <div className="p-5 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
              Active Students
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0a1128] mt-1">
              {stats.activeStudents}
              <span className="text-xs font-semibold text-[#64748b] ml-1.5">
                / {stats.totalStudents} total
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
              Present Today ({todayIST || "IST"})
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#15803d] mt-1">
              {stats.todayPresentCount}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
              Certificates Issued
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#8c6a0f] mt-1">
              {stats.totalCertificates}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
              Admission Enquiries
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#0a1128] mt-1">
              {stats.totalEnquiries}
            </div>
          </div>
        </div>

        {/* Certificate Preview Modal/Panel (Works for both Student 1-Click & Registry Print) */}
        {previewCertificate && (
          <div className="bg-[#fcf9f0] rounded-3xl p-6 sm:p-8 border-2 border-[#c59b27] shadow-2xl space-y-4">
            <div className="flex items-center justify-between print:hidden">
              <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                Generated Official Certificate Preview
              </h2>
              <button
                type="button"
                onClick={() => setPreviewCertificate(null)}
                className="p-2 rounded-xl bg-white border border-[#cbd5e1] text-[#475569] hover:text-[#0a1128] cursor-pointer"
                aria-label="Close certificate preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <PrintableCertificate certificate={previewCertificate} />
          </div>
        )}

        {/* TAB 1: STUDENTS MANAGEMENT + 1-CLICK CERTIFICATE */}
        {activeTab === "students" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print:hidden">
            {/* Left Panel: Add / Bulk Upload Students */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-[#c59b27]/30 shadow-lg relative overflow-hidden space-y-5">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#b8860b] via-[#c59b27] to-[#dfb743]" />

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#fcf9f0] border border-[#c59b27]/30 text-[#8c6a0f] flex items-center justify-center">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-heading font-extrabold text-base text-[#0a1128]">
                      Enroll Student to App
                    </h2>
                    <p className="text-[11px] text-[#64748b]">
                      Only enrolled students can log in to PWA
                    </p>
                  </div>
                </div>

                <div className="flex bg-[#f1f5f9] p-1 rounded-xl text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setStudentMode("single")}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                      studentMode === "single"
                        ? "bg-white text-[#0a1128] shadow-sm"
                        : "text-[#64748b]"
                    }`}
                  >
                    Single
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentMode("bulk")}
                    className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                      studentMode === "bulk"
                        ? "bg-white text-[#0a1128] shadow-sm"
                        : "text-[#64748b]"
                    }`}
                  >
                    Bulk CSV
                  </button>
                </div>
              </div>

              {studentFeedback.type === "success" && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>{studentFeedback.message}</span>
                </div>
              )}

              {studentFeedback.type === "error" && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>{studentFeedback.message}</span>
                </div>
              )}

              {/* Newly Created / Reset Credentials Copy & Free WhatsApp Box */}
              {issuedCreds && (
                <div className="p-4 rounded-2xl bg-[#0a1128] text-white space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#dfb743]">
                      Share Student App Login Credentials
                    </span>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={buildWhatsAppUrl(
                          issuedCreds.phone,
                          buildStudentCredentialsMessage({
                            fullName: issuedCreds.name || "Student",
                            rollNo: issuedCreds.rollNo || "Assigned on Login",
                            phone: issuedCreds.phone,
                            password: issuedCreds.password,
                            courseName: issuedCreds.courseName || "SRS Course",
                          })
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#16a34a] hover:bg-[#15803d] text-white px-2.5 py-1 rounded-lg"
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyCreds}
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#c59b27] px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        {copiedCreds ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedCreds ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                  </div>
                  <div className="text-xs space-y-1 font-mono bg-white/10 p-3 rounded-xl">
                    {issuedCreds.name && <div>Name: {issuedCreds.name}</div>}
                    {issuedCreds.rollNo && <div>Roll No: {issuedCreds.rollNo}</div>}
                    <div>Mobile: {issuedCreds.phone}</div>
                    <div>Password: {issuedCreds.password}</div>
                  </div>
                </div>
              )}

              {studentMode === "single" ? (
                <form onSubmit={handleAddStudent} className="space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                      Student Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={studentForm.fullName}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, fullName: e.target.value })
                      }
                      placeholder="e.g. Rohit Kumar Saini"
                      className="form-input"
                      disabled={savingStudent}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                        Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={studentForm.phone}
                        onChange={(e) =>
                          setStudentForm({ ...studentForm, phone: e.target.value })
                        }
                        placeholder="9876543210"
                        className="form-input"
                        disabled={savingStudent}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                        Password (Optional)
                      </label>
                      <input
                        type="text"
                        value={studentForm.password}
                        onChange={(e) =>
                          setStudentForm({ ...studentForm, password: e.target.value })
                        }
                        placeholder="Auto if empty"
                        className="form-input"
                        disabled={savingStudent}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                      Enrolled Course <span className="text-red-500">*</span>
                    </label>
                    <select
                      required
                      value={studentForm.course}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, course: e.target.value })
                      }
                      className="form-input"
                      disabled={savingStudent}
                    >
                      <option value="" disabled>
                        -- Select Course --
                      </option>
                      {coursesData.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                      Assign Faculty / Teacher
                    </label>
                    <select
                      value={studentForm.teacherId}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, teacherId: e.target.value })
                      }
                      className="form-input text-xs"
                      disabled={savingStudent}
                    >
                      <option value="">-- Unassigned (Assign Later) --</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.designation})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                      Batch Timing
                    </label>
                    <select
                      value={studentForm.batchTiming}
                      onChange={(e) =>
                        setStudentForm({ ...studentForm, batchTiming: e.target.value })
                      }
                      className="form-input text-xs"
                      disabled={savingStudent}
                    >
                      {BATCH_TIMINGS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                        Admission Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={studentForm.admissionDate}
                        onChange={(e) =>
                          setStudentForm({
                            ...studentForm,
                            admissionDate: e.target.value,
                          })
                        }
                        className="form-input text-xs"
                        disabled={savingStudent}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                        Roll No (Optional)
                      </label>
                      <input
                        type="text"
                        value={studentForm.rollNo}
                        onChange={(e) =>
                          setStudentForm({
                            ...studentForm,
                            rollNo: e.target.value.toUpperCase(),
                          })
                        }
                        placeholder="Auto SRS2026-..."
                        className="form-input font-mono text-xs"
                        disabled={savingStudent}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingStudent}
                    className="btn-primary w-full py-3 justify-center text-xs uppercase tracking-wider font-bold mt-2"
                  >
                    {savingStudent ? "Creating Student..." : "Upload Student to Server →"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleBulkImport} className="space-y-3.5">
                  <p className="text-xs text-[#64748b] leading-relaxed">
                    Paste one student per line in CSV format:
                    <br />
                    <code className="text-[11px] text-[#0a1128] bg-[#f1f5f9] px-1.5 py-0.5 rounded">
                      Full Name, Mobile, Course, Batch Timing, Admission Date (YYYY-MM-DD), Password
                    </code>
                  </p>
                  <textarea
                    rows={6}
                    value={bulkCsvText}
                    onChange={(e) => setBulkCsvText(e.target.value)}
                    placeholder={`Rahul Sharma, 9876543210, Data Analytics, Morning 9:00 AM - 11:00 AM, 2026-09-15, srs12345\nPriya Saini, 9876543211, Tally Prime with GST, Morning 11:00 AM - 1:00 PM, 2026-10-01`}
                    className="form-input font-mono text-xs"
                    disabled={savingStudent}
                  />
                  <button
                    type="submit"
                    disabled={savingStudent}
                    className="btn-primary w-full py-3 justify-center text-xs uppercase tracking-wider font-bold"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{savingStudent ? "Importing..." : "Bulk Import Students"}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Right Panel: Students List & 1-Click Certificate Generation */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-7 border border-[#e2e8f0] shadow-sm space-y-5">
              {/* Link Existing OR Generate New Certificate Card */}
              {certTargetStudent && (() => {
                const exactMatches = unlinkedCerts.filter((c) => c.isExactMatch);
                return (
                  <div className="p-5 rounded-2xl bg-[#fcf9f0] border-2 border-[#c59b27] space-y-4 animate-drawer">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c6a0f]">
                          Link Existing or Generate Certificate
                        </span>
                        <h3 className="font-heading font-extrabold text-base text-[#0a1128]">
                          {certTargetStudent.fullName} ({certTargetStudent.rollNo})
                        </h3>
                        <p className="text-xs text-[#475569]">{certTargetStudent.courseName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCertTargetStudent(null)}
                        className="p-1 text-[#64748b] hover:text-[#0a1128] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* 2-Mode Toggle */}
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white border border-[#e2e8f0]">
                      <button
                        type="button"
                        onClick={() => setCertActionMode("link")}
                        className={`py-2 px-3 rounded-lg text-xs font-bold transition cursor-pointer ${
                          certActionMode === "link"
                            ? "bg-[#0a1128] text-white"
                            : "text-[#64748b] hover:text-[#0a1128]"
                        }`}
                      >
                        Link Existing{exactMatches.length > 0 ? ` (${exactMatches.length} Match)` : ""}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCertActionMode("generate")}
                        className={`py-2 px-3 rounded-lg text-xs font-bold transition cursor-pointer ${
                          certActionMode === "generate"
                            ? "bg-[#c59b27] text-white"
                            : "text-[#64748b] hover:text-[#0a1128]"
                        }`}
                      >
                        Generate New
                      </button>
                    </div>

                    {certActionMode === "link" ? (
                      <form onSubmit={handleLinkExistingCertificate} className="space-y-3">
                        {loadingUnlinkedCerts ? (
                          <p className="text-xs text-[#64748b]">Loading unlinked certificates...</p>
                        ) : unlinkedCerts.length === 0 ? (
                          <p className="text-xs text-[#64748b]">
                            No unlinked manual certificates found. Switch to <strong>Generate New</strong>.
                          </p>
                        ) : (
                          <>
                            {exactMatches.length > 0 && (
                              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                                <p className="font-bold">
                                  Found {exactMatches.length} existing certificate(s) matching &ldquo;{certTargetStudent.fullName}&rdquo;!
                                </p>
                                <p className="text-[11px] text-emerald-800">
                                  Link it below to show in Student App without creating a duplicate.
                                </p>
                              </div>
                            )}

                            <div>
                              <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                                Select Existing Certificate *
                              </label>
                              <select
                                required
                                value={selectedLinkCertId}
                                onChange={(e) => setSelectedLinkCertId(e.target.value)}
                                className="form-input text-xs"
                              >
                                <option value="">-- Choose Certificate ID --</option>
                                {unlinkedCerts.map((c) => (
                                  <option key={c.certId} value={c.certId}>
                                    {c.isExactMatch ? "★ MATCH · " : c.isPartialMatch ? "• " : ""}
                                    {c.certId} — {c.studentName} ({c.course.replace(/\s+/g, " ")} · {c.issueDate})
                                  </option>
                                ))}
                              </select>
                            </div>

                            <label className="flex items-start gap-2 text-xs text-[#0a1128] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={keepCourseActiveOnLink}
                                onChange={(e) => setKeepCourseActiveOnLink(e.target.checked)}
                                className="mt-0.5 accent-[#0a1128]"
                              />
                              <span>
                                <strong>Keep course ACTIVE (running)</strong> — Certificate will show inside Student App, while daily attendance, notes &amp; projects keep running.
                              </span>
                            </label>
                          </>
                        )}

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setCertTargetStudent(null)}
                            className="px-4 py-2 rounded-xl border border-[#cbd5e1] text-xs font-bold text-[#475569] bg-white cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={generatingCert || !selectedLinkCertId}
                            className="btn-primary py-2 px-5 text-xs uppercase tracking-wider disabled:opacity-50"
                          >
                            <Award className="w-4 h-4" />
                            <span>{generatingCert ? "Linking..." : "Link Certificate to App"}</span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      <form onSubmit={handleConfirmGenerateCertificate} className="space-y-4">
                        {exactMatches.length > 0 && (
                          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <span>
                              <strong>Duplicate warning:</strong> {exactMatches.length} certificate(s) already exist for {certTargetStudent.fullName} ({exactMatches.map((m) => m.certId).join(", ")}).
                            </span>
                            <button
                              type="button"
                              onClick={() => setCertActionMode("link")}
                              className="text-xs font-bold text-amber-900 underline cursor-pointer flex-shrink-0"
                            >
                              Link Instead →
                            </button>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                              Grade Awarded
                            </label>
                            <select
                              value={certGrade}
                              onChange={(e) => setCertGrade(e.target.value)}
                              className="form-input text-xs"
                            >
                              <option value="A+">A+ (Distinction)</option>
                              <option value="A">A (Excellent)</option>
                              <option value="B+">B+ (Very Good)</option>
                              <option value="B">B (Good)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                              Issue Date
                            </label>
                            <input
                              type="text"
                              required
                              value={certIssueDate}
                              onChange={(e) => setCertIssueDate(e.target.value)}
                              className="form-input text-xs"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setCertTargetStudent(null)}
                            className="px-4 py-2 rounded-xl border border-[#cbd5e1] text-xs font-bold text-[#475569] bg-white cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={generatingCert}
                            className="btn-primary py-2 px-5 text-xs uppercase tracking-wider"
                          >
                            <Award className="w-4 h-4" />
                            <span>
                              {generatingCert
                                ? "Generating..."
                                : "Confirm & Save New Certificate"}
                            </span>
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })()}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                    Enrolled Students Directory
                  </h2>
                  <p className="text-xs text-[#64748b]">
                    Click &ldquo;Generate Certificate&rdquo; when a student finishes their course
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={studentFilter}
                    onChange={(e) => {
                      setStudentFilter(e.target.value);
                      loadAllData(searchQuery, studentSearch, e.target.value);
                    }}
                    className="px-2.5 py-2 text-xs font-semibold rounded-xl border border-[#cbd5e1] bg-white"
                  >
                    <option value="ALL">All Status</option>
                    <option value="ACTIVE">Active</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="SUSPENDED">Suspended</option>
                  </select>

                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94a3b8]" />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => {
                        setStudentSearch(e.target.value);
                        loadAllData(searchQuery, e.target.value, studentFilter);
                      }}
                      placeholder="Name / phone / roll..."
                      className="pl-8 pr-3 py-2 text-xs rounded-xl border border-[#cbd5e1] w-40 sm:w-48 outline-none focus:border-[#c59b27]"
                    />
                  </div>
                </div>
              </div>

              {students.length === 0 ? (
                <div className="py-12 text-center bg-[#faf9f6] rounded-2xl border border-dashed border-[#cbd5e1]">
                  <Users className="w-10 h-10 text-[#94a3b8] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#0a1128]">No students uploaded yet</p>
                  <p className="text-xs text-[#64748b] mt-1">
                    Add your first student on the left to enable their Student PWA login.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pagedStudents.map((stu) => (
                    <div
                      key={stu.id}
                      className="p-4 rounded-2xl border border-[#e2e8f0] hover:border-[#c59b27]/40 bg-[#faf9f6] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-extrabold text-[#8c6a0f] bg-[#fcf9f0] px-2 py-0.5 rounded border border-[#c59b27]/30">
                            {stu.rollNo}
                          </span>
                          <span className="font-bold text-sm text-[#0a1128]">
                            {stu.fullName}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              stu.status === "COMPLETED"
                                ? "bg-emerald-100 text-emerald-800"
                                : stu.status === "SUSPENDED"
                                ? "bg-red-100 text-red-700"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {stu.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#475569]">
                          <strong>{stu.courseName}</strong> · {stu.batchTiming}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#64748b]">
                          <span>Mobile: {stu.phone}</span>
                          <span>•</span>
                          <span>Joined: {stu.admissionDate}</span>
                          <span>•</span>
                          <span>Attendance: {stu.presentCount} days</span>
                          <span>•</span>
                          <select
                            aria-label={`Assign faculty for ${stu.fullName}`}
                            value={stu.teacherId || ""}
                            onChange={(e) =>
                              handleReassignStudentTeacher(stu.id, e.target.value)
                            }
                            className="px-2 py-0.5 rounded border border-[#cbd5e1] bg-white text-[11px] font-bold text-[#0a1128]"
                          >
                            <option value="">Faculty: Unassigned</option>
                            {teachers.map((t) => (
                              <option key={t.id} value={t.id}>
                                Faculty: {t.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                        {stu.certId ? (
                          <button
                            type="button"
                            onClick={() => {
                              const cert = certificates.find((c) => c.certId === stu.certId);
                              setPreviewCertificate(
                                cert
                                  ? { ...cert, rollNo: stu.rollNo }
                                  : {
                                      certId: stu.certId || "",
                                      studentName: stu.fullName,
                                      course: stu.courseName,
                                      issueDate: stu.admissionDate,
                                      grade: "A+",
                                      rollNo: stu.rollNo,
                                    }
                              );
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Cert: {stu.certId}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void openCertificatePanel(stu)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#c59b27] hover:bg-[#b8860b] text-white text-xs font-bold cursor-pointer shadow-sm"
                          >
                            <Award className="w-3.5 h-3.5" />
                            <span>Link / Gen Cert</span>
                          </button>
                        )}

                        <a
                          href={buildWhatsAppUrl(
                            stu.phone,
                            buildStudentPortalReminderMessage({
                              fullName: stu.fullName,
                              rollNo: stu.rollNo,
                              courseName: stu.courseName,
                            })
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                          title="Message Student on WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleResetStudentPassword(stu)}
                          className="p-2 rounded-xl bg-white border border-[#cbd5e1] text-[#475569] hover:text-[#0a1128] cursor-pointer"
                          title="Reset Student Password"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSuspend(stu)}
                          className="px-2.5 py-2 rounded-xl bg-white border border-[#cbd5e1] text-[11px] font-bold text-[#475569] hover:text-red-600 cursor-pointer"
                        >
                          {stu.status === "SUSPENDED" ? "Activate" : "Suspend"}
                        </button>
                      </div>
                    </div>
                  ))}
                  <AdminPaginationBar
                    currentPage={safeStudentsPage}
                    totalItems={students.length}
                    pageSize={ADMIN_PAGE_SIZE}
                    onPageChange={setStudentsPage}
                    label="students"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: AUTOMATIC CAMPUS GPS ATTENDANCE */}
        {activeTab === "attendance" && (
          <div className="space-y-6 print:hidden">
            {/* Automatic Campus GPS Banner */}
            <div className="bg-[#0a1128] text-white rounded-3xl p-6 sm:p-8 border border-[#c59b27]/40 shadow-xl space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#dfb743]">
                    Zero Daily PIN · Automatic Campus Geofence · {todayIST}
                  </span>
                  <h2 className="font-heading font-extrabold text-xl sm:text-2xl mt-1">
                    Campus GPS Auto-Attendance Settings
                  </h2>
                  <p className="text-xs text-[#cbd5e1] mt-1 max-w-2xl">
                    Students tap once inside the institute to mark attendance automatically when within campus radius and coaching hours — no daily PIN generation needed.
                  </p>
                  {attendanceMsg && (
                    <p className="mt-2 text-xs font-bold text-emerald-300">{attendanceMsg}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                      campusConfig.scheduleOpen
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                        : "bg-amber-500/20 text-amber-200 border border-amber-400/30"
                    }`}
                  >
                    {campusConfig.scheduleOpen ? "CHECK-IN OPEN NOW" : "CHECK-IN CLOSED / PAUSED"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleAttendanceAction({
                        action: "update_gps_config",
                        isEnabled: !campusConfig.isEnabled,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                  >
                    {campusConfig.isEnabled ? (
                      <>
                        <PauseCircle className="w-4 h-4 text-amber-300" />
                        <span>Pause GPS Check-In</span>
                      </>
                    ) : (
                      <>
                        <PlayCircle className="w-4 h-4 text-emerald-300" />
                        <span>Enable GPS Check-In</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-white/5 p-4 rounded-2xl border border-white/10">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#cbd5e1] mb-1">
                    Campus Latitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={campusConfig.latitude}
                    onChange={(e) =>
                      setCampusConfig({ ...campusConfig, latitude: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#cbd5e1] mb-1">
                    Campus Longitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={campusConfig.longitude}
                    onChange={(e) =>
                      setCampusConfig({ ...campusConfig, longitude: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#cbd5e1] mb-1">
                    Allowed Campus Radius
                  </label>
                  <select
                    aria-label="Allowed Campus Radius"
                    value={campusConfig.radiusMeters}
                    onChange={(e) =>
                      setCampusConfig({ ...campusConfig, radiusMeters: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-bold outline-none"
                  >
                    <option value={50} className="text-[#0a1128]">50 Meters (Strict)</option>
                    <option value={80} className="text-[#0a1128]">80 Meters</option>
                    <option value={120} className="text-[#0a1128]">120 Meters (Recommended)</option>
                    <option value={200} className="text-[#0a1128]">200 Meters</option>
                    <option value={350} className="text-[#0a1128]">350 Meters</option>
                    <option value={500} className="text-[#0a1128]">500 Meters</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#cbd5e1] mb-1">
                    Open Hour (IST)
                  </label>
                  <select
                    aria-label="Campus Open Hour IST"
                    value={campusConfig.openHourIST}
                    onChange={(e) =>
                      setCampusConfig({ ...campusConfig, openHourIST: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-bold outline-none"
                  >
                    {[6, 7, 8, 9, 10, 11].map((h) => (
                      <option key={h} value={h} className="text-[#0a1128]">
                        {h}:00 AM
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[#cbd5e1] mb-1">
                    Close Hour (IST)
                  </label>
                  <select
                    aria-label="Campus Close Hour IST"
                    value={campusConfig.closeHourIST}
                    onChange={(e) =>
                      setCampusConfig({ ...campusConfig, closeHourIST: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-bold outline-none"
                  >
                    {[16, 17, 18, 19, 20, 21, 22].map((h) => (
                      <option key={h} value={h} className="text-[#0a1128]">
                        {h - 12}:00 PM
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-[#cbd5e1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={campusConfig.allowSunday}
                    onChange={(e) =>
                      setCampusConfig({ ...campusConfig, allowSunday: e.target.checked })
                    }
                  />
                  <span>Allow Sunday Check-In</span>
                </label>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={gpsDetecting}
                    onClick={handleUseCurrentGpsForCampus}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
                  >
                    <MapPin className="w-4 h-4 text-[#dfb743]" />
                    <span>
                      {gpsDetecting ? "Reading GPS..." : "Use My Current Location as Campus"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleAttendanceAction({
                        action: "update_gps_config",
                        ...campusConfig,
                      })
                    }
                    className="btn-primary py-2.5 px-5 text-xs uppercase tracking-wider justify-center"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Save GPS Settings</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Premium Institute Holiday & Class-Off Manager */}
            <HolidayManagerCard
              mode="ADMIN"
              todayIST={todayIST}
              holidays={holidays}
              courses={coursesData.map((c) => ({ slug: c.slug, name: c.name }))}
              teachers={teachers.map((t) => ({ id: t.id, name: t.name }))}
              onChanged={() =>
                loadAllData(searchQuery, studentSearch, studentFilter, certPage)
              }
            />

            {/* Today's Register */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
                <div>
                  <h3 className="font-heading font-extrabold text-lg text-[#0a1128]">
                    Daily Student Attendance Register ({todayIST})
                  </h3>
                  <p className="text-xs text-[#64748b]">
                    Mark individual or bulk batch attendance, or export monthly register to Excel/CSV
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Filter attendance by course"
                    value={attCourseFilter}
                    onChange={(e) => {
                      setAttCourseFilter(e.target.value);
                      setAttSelectedIds([]);
                    }}
                    className="px-3 py-2 rounded-xl border border-[#cbd5e1] text-xs font-semibold bg-white"
                  >
                    <option value="ALL">All Courses</option>
                    {coursesData.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter attendance by batch"
                    value={attBatchFilter}
                    onChange={(e) => {
                      setAttBatchFilter(e.target.value);
                      setAttSelectedIds([]);
                    }}
                    className="px-3 py-2 rounded-xl border border-[#cbd5e1] text-xs font-semibold bg-white"
                  >
                    <option value="ALL">All Batches</option>
                    {BATCH_TIMINGS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1.5 bg-[#faf9f6] border border-[#cbd5e1] rounded-xl px-2 py-1">
                    <input
                      type="month"
                      aria-label="Export month"
                      value={attExportMonth}
                      onChange={(e) => setAttExportMonth(e.target.value)}
                      className="text-xs bg-transparent outline-none text-[#0a1128]"
                    />
                    <a
                      href={`/api/admin/attendance/export?month=${encodeURIComponent(
                        attExportMonth
                      )}&course=${encodeURIComponent(attCourseFilter)}&batch=${encodeURIComponent(
                        attBatchFilter
                      )}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0a1128] text-white text-[11px] font-bold hover:bg-[#1e293b]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV</span>
                    </a>
                  </div>
                </div>
              </div>

              {filteredRegister.length > 0 && (
                <div className="mb-4 p-3.5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0a1128] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allAttSelected}
                      onChange={(e) =>
                        setAttSelectedIds(e.target.checked ? filteredRegisterIds : [])
                      }
                    />
                    <span>
                      Select All Visible ({attSelectedIds.length}/{filteredRegister.length})
                    </span>
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleAttendanceAction({
                          action: "bulk_mark",
                          studentIds:
                            attSelectedIds.length > 0 ? attSelectedIds : filteredRegisterIds,
                          status: "PRESENT",
                        }).then(() => setAttSelectedIds([]))
                      }
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {attSelectedIds.length > 0
                        ? `Mark Selected (${attSelectedIds.length}) Present`
                        : `Mark All Visible (${filteredRegister.length}) Present`}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleAttendanceAction({
                          action: "bulk_mark",
                          studentIds:
                            attSelectedIds.length > 0 ? attSelectedIds : filteredRegisterIds,
                          status: "ABSENT",
                        }).then(() => setAttSelectedIds([]))
                      }
                      className="px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
                    >
                      {attSelectedIds.length > 0
                        ? `Mark Selected (${attSelectedIds.length}) Absent`
                        : `Mark All Visible (${filteredRegister.length}) Absent`}
                    </button>
                  </div>
                </div>
              )}

              {filteredRegister.length === 0 ? (
                <p className="text-xs text-[#64748b] py-8 text-center">
                  No enrolled students match this filter.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e2e8f0] text-[#64748b] font-bold uppercase tracking-wider">
                        <th className="py-3 px-2 w-8">Sel</th>
                        <th className="py-3 px-2">Roll No</th>
                        <th className="py-3 px-2">Student Name</th>
                        <th className="py-3 px-2">Course & Batch</th>
                        <th className="py-3 px-2">Today Status</th>
                        <th className="py-3 px-2 text-right">Admin Override</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1f5f9]">
                      {pagedRegister.map((row) => (
                        <tr key={row.id} className="hover:bg-[#faf9f6]">
                          <td className="py-3 px-2">
                            <input
                              type="checkbox"
                              aria-label={`Select ${row.fullName}`}
                              checked={attSelectedIds.includes(row.id)}
                              onChange={(e) =>
                                setAttSelectedIds((prev) =>
                                  e.target.checked
                                    ? [...prev, row.id]
                                    : prev.filter((id) => id !== row.id)
                                )
                              }
                            />
                          </td>
                          <td className="py-3 px-2 font-mono font-bold text-[#8c6a0f]">
                            {row.rollNo}
                          </td>
                          <td className="py-3 px-2 font-bold text-[#0a1128]">
                            {row.fullName}
                            <span className="block text-[11px] font-normal text-[#64748b]">
                              {row.phone}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-[#475569]">
                            {row.courseName}
                            <span className="block text-[11px] text-[#64748b]">
                              {row.batchTiming}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            {row.todayAttendance ? (
                              <span
                                className={`px-2.5 py-1 rounded-full font-bold text-[10px] uppercase ${
                                  row.todayAttendance.status === "PRESENT"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : "bg-red-50 text-red-700 border border-red-200"
                                }`}
                              >
                                {row.todayAttendance.status} ({row.todayAttendance.markedBy})
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full font-bold text-[10px] uppercase bg-slate-100 text-slate-600">
                                NOT MARKED
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-2 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() =>
                                handleAttendanceAction({
                                  action: "mark_student",
                                  studentId: row.id,
                                  status: "PRESENT",
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] cursor-pointer"
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleAttendanceAction({
                                  action: "mark_student",
                                  studentId: row.id,
                                  status: "ABSENT",
                                })
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-[11px] cursor-pointer"
                            >
                              Absent
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <AdminPaginationBar
                    currentPage={safeAttPage}
                    totalItems={filteredRegister.length}
                    pageSize={ADMIN_PAGE_SIZE}
                    onPageChange={setAttPage}
                    label="students"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: CERTIFICATES REGISTRY (Existing Manual Issue + Search) */}
        {activeTab === "certificates" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start print:hidden">
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#c59b27]/30 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#b8860b] via-[#c59b27] to-[#dfb743]" />

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#fcf9f0] border border-[#c59b27]/30 text-[#c59b27] flex items-center justify-center">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                    Manual Certificate Entry
                  </h2>
                  <p className="text-xs text-[#64748b]">
                    Or use 1-Click Generation inside Students tab
                  </p>
                </div>
              </div>

              {formStatus.type === "success" && (
                <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <span>{formStatus.message}</span>
                </div>
              )}

              {formStatus.type === "error" && (
                <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <span>{formStatus.message}</span>
                </div>
              )}

              <form onSubmit={handleManualCertSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                    Certificate ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.certId}
                    onChange={(e) =>
                      setFormData({ ...formData, certId: e.target.value.toUpperCase() })
                    }
                    placeholder="e.g. SRS2026042"
                    className="form-input font-mono font-bold"
                    disabled={loadingCertForm}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                    Student Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.studentName}
                    onChange={(e) =>
                      setFormData({ ...formData, studentName: e.target.value })
                    }
                    placeholder="e.g. Rahul Sharma"
                    className="form-input"
                    disabled={loadingCertForm}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                    Course Completed <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.course}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData({ ...formData, course: val });
                      if (val !== "__CUSTOM__") setCustomCertCourse("");
                    }}
                    className="form-input"
                    disabled={loadingCertForm}
                  >
                    <option value="" disabled>
                      -- Select Course --
                    </option>
                    <option value="__CUSTOM__">Custom Course (Type Manually...)</option>
                    {coursesData.map((c) => (
                      <option key={c.slug} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                    <option value="RSCIT Computer Course">RSCIT Computer Course</option>
                  </select>
                  {formData.course === "__CUSTOM__" && (
                    <input
                      type="text"
                      required
                      value={customCertCourse}
                      onChange={(e) => setCustomCertCourse(e.target.value)}
                      placeholder="Type custom course name (e.g. ADCA, Diploma in Computer Applications)"
                      aria-label="Custom Course Name"
                      className="form-input mt-2.5"
                      disabled={loadingCertForm}
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                      Issue Date
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.issueDate}
                      onChange={(e) =>
                        setFormData({ ...formData, issueDate: e.target.value })
                      }
                      className="form-input text-xs"
                      disabled={loadingCertForm}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                      Grade Awarded
                    </label>
                    <select
                      value={formData.grade}
                      onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                      className="form-input"
                      disabled={loadingCertForm}
                    >
                      <option value="A+">A+ (Distinction)</option>
                      <option value="A">A (Excellent)</option>
                      <option value="B+">B+ (Very Good)</option>
                      <option value="B">B (Good)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loadingCertForm}
                  className="btn-primary w-full py-3.5 mt-2 justify-center font-bold text-xs uppercase tracking-wider shadow-md"
                >
                  {loadingCertForm ? "Registering Certificate..." : "Save Certificate Record →"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                    Registered Certificates
                  </h2>
                  <p className="text-xs text-[#64748b]">
                    Verify publicly or print official certificate
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      const q = e.target.value;
                      setSearchQuery(q);
                      setCertPage(1);
                      loadAllData(q, studentSearch, studentFilter, 1);
                    }}
                    placeholder="Search by ID or name..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#cbd5e1] focus:border-[#c59b27] outline-none"
                  />
                </div>
              </div>

              {certificates.length === 0 ? (
                <div className="py-12 text-center bg-[#faf9f6] rounded-2xl border border-dashed border-[#cbd5e1]">
                  <Award className="w-10 h-10 text-[#94a3b8] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#0a1128]">No certificates found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e2e8f0] text-[#64748b] font-bold uppercase tracking-wider">
                        <th className="py-3 px-2">Cert ID</th>
                        <th className="py-3 px-2">Student</th>
                        <th className="py-3 px-2">Course</th>
                        <th className="py-3 px-2">Date & Grade</th>
                        <th className="py-3 px-2 text-right">Print</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1f5f9]">
                      {certificates.map((c) => (
                        <tr key={c.certId} className="hover:bg-[#faf9f6]">
                          <td className="py-3 px-2 font-mono font-bold text-[#c59b27]">
                            <Link
                              href={`/verify?id=${c.certId}`}
                              target="_blank"
                              className="hover:underline flex items-center gap-1"
                            >
                              <span>{c.certId}</span>
                              <ExternalLink className="w-3 h-3 text-[#94a3b8]" />
                            </Link>
                          </td>
                          <td className="py-3 px-2 font-bold text-[#0a1128]">{c.studentName}</td>
                          <td className="py-3 px-2 text-[#475569] max-w-[160px] truncate">
                            {c.course}
                          </td>
                          <td className="py-3 px-2 text-[#64748b]">
                            {c.issueDate} ·{" "}
                            <span className="font-bold text-[#8c6a0f]">{c.grade}</span>
                          </td>
                          <td className="py-3 px-2 text-right">
                            <button
                              type="button"
                              onClick={() => setPreviewCertificate(c)}
                              className="p-1.5 rounded-lg border border-[#cbd5e1] bg-white hover:border-[#c59b27] text-[#0a1128] cursor-pointer"
                              title="Preview & Print Certificate"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {certPagination.total > 0 && (
                <div className="mt-5 pt-4 border-t border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <span className="text-[#64748b] font-medium">
                    Showing{" "}
                    <strong className="text-[#0a1128]">
                      {(certPagination.page - 1) * certPagination.limit + 1}
                    </strong>
                    –
                    <strong className="text-[#0a1128]">
                      {Math.min(
                        certPagination.page * certPagination.limit,
                        certPagination.total
                      )}
                    </strong>{" "}
                    of <strong className="text-[#0a1128]">{certPagination.total}</strong>{" "}
                    certificates
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={certPage <= 1 || fetching}
                      onClick={() => {
                        const prev = Math.max(1, certPage - 1);
                        setCertPage(prev);
                        loadAllData(searchQuery, studentSearch, studentFilter, prev);
                      }}
                      className="px-3.5 py-1.5 rounded-xl border border-[#cbd5e1] bg-white font-bold text-[#0a1128] hover:border-[#c59b27] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      ← Prev
                    </button>
                    <span className="px-3 py-1.5 rounded-xl bg-[#faf9f6] border border-[#e2e8f0] font-bold text-[#0a1128]">
                      Page {certPagination.page} / {certPagination.totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={certPage >= certPagination.totalPages || fetching}
                      onClick={() => {
                        const next = Math.min(certPagination.totalPages, certPage + 1);
                        setCertPage(next);
                        loadAllData(searchQuery, studentSearch, studentFilter, next);
                      }}
                      className="px-3.5 py-1.5 rounded-xl border border-[#cbd5e1] bg-white font-bold text-[#0a1128] hover:border-[#c59b27] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: FACULTY / TEACHERS MANAGEMENT */}
        {activeTab === "teachers" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print:hidden">
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#c59b27]/30 shadow-lg space-y-4">
              <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                Create Faculty / Teacher Login
              </h2>
              <p className="text-xs text-[#64748b]">
                Each teacher logs into <strong>/teacher/login</strong> and sees only their assigned students, plus uploads projects & daily notes for their assigned courses.
              </p>

              {teacherFeedback.type !== "idle" && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold ${
                    teacherFeedback.type === "success"
                      ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                      : "bg-red-50 border border-red-200 text-red-700"
                  }`}
                >
                  {teacherFeedback.message}
                </div>
              )}

              {teacherCreds && (
                <div className="p-4 rounded-2xl bg-[#0a1128] text-white text-xs font-mono space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#dfb743] font-sans font-bold uppercase text-[11px]">
                      Faculty Login Credentials (/teacher/login)
                    </span>
                    <a
                      href={buildWhatsAppUrl(
                        teacherCreds.phone,
                        buildTeacherCredentialsMessage({
                          name: teacherCreds.name,
                          phone: teacherCreds.phone,
                          password: teacherCreds.password,
                          coursesText: teacherCreds.coursesText || "Assigned Courses",
                        })
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-sans text-[11px] font-bold bg-[#16a34a] hover:bg-[#15803d] text-white px-2.5 py-1 rounded-lg"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                  <div>Name: {teacherCreds.name}</div>
                  <div>Mobile: {teacherCreds.phone}</div>
                  <div>Password: {teacherCreds.password}</div>
                </div>
              )}

              <form onSubmit={handleAddTeacher} className="space-y-3">
                <input
                  type="text"
                  required
                  value={teacherForm.name}
                  onChange={(e) =>
                    setTeacherForm({ ...teacherForm, name: e.target.value })
                  }
                  placeholder="Faculty Name (e.g. Munesh Jangir)"
                  className="form-input text-xs"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="tel"
                    required
                    value={teacherForm.phone}
                    onChange={(e) =>
                      setTeacherForm({ ...teacherForm, phone: e.target.value })
                    }
                    placeholder="10-digit Mobile *"
                    className="form-input text-xs"
                  />
                  <input
                    type="text"
                    value={teacherForm.password}
                    onChange={(e) =>
                      setTeacherForm({ ...teacherForm, password: e.target.value })
                    }
                    placeholder="Password (Auto if empty)"
                    className="form-input text-xs"
                  />
                </div>
                <input
                  type="text"
                  value={teacherForm.designation}
                  onChange={(e) =>
                    setTeacherForm({ ...teacherForm, designation: e.target.value })
                  }
                  placeholder="Designation (e.g. Data & AI Faculty)"
                  className="form-input text-xs"
                />

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1.5">
                    Assigned Courses (Select 1 or more) *
                  </label>
                  <div className="max-h-44 overflow-y-auto border border-[#e2e8f0] rounded-xl p-2.5 space-y-1.5 bg-[#faf9f6]">
                    {ALL_COURSE_OPTIONS.map((c) => {
                      const checked = teacherForm.assignedCourses.includes(c.slug);
                      return (
                        <label
                          key={c.slug}
                          className="flex items-center gap-2 text-xs text-[#0a1128] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleTeacherCourse(c.slug)}
                          />
                          <span>{c.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingTeacher}
                  className="btn-primary w-full py-3 justify-center text-xs uppercase tracking-wider font-bold"
                >
                  {savingTeacher ? "Creating Faculty..." : "Create Faculty Account →"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#e2e8f0] shadow-sm space-y-4">
              <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                Registered Institute Teachers ({teachers.length})
              </h2>

              {teachers.length === 0 ? (
                <p className="text-xs text-[#64748b] py-10 text-center">
                  No teachers created yet. Add your 2+ faculty members on the left.
                </p>
              ) : (
                <div className="space-y-3">
                  {teachers.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#0a1128]">{t.name}</span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              t.isActive
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {t.isActive ? "ACTIVE" : "PAUSED"}
                          </span>
                        </div>
                        <p className="text-xs text-[#475569]">
                          {t.designation} · Mobile: <strong>{t.phone}</strong>
                        </p>
                        <p className="text-[11px] text-[#64748b]">
                          Assigned Students: <strong>{t._count?.students || 0}</strong> · Courses:{" "}
                          {t.assignedCourses.join(", ")}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <a
                          href={buildWhatsAppUrl(
                            t.phone,
                            `Namaste ${t.name}, please check SRS Faculty Portal updates at https://srscomputerinstitute.in/teacher/login`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                          title="Message Faculty on WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleResetTeacherPassword(t)}
                          className="p-2 rounded-xl bg-white border border-[#cbd5e1] text-[#475569] hover:text-[#0a1128] cursor-pointer"
                          title="Reset Teacher Password"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleTeacherStatus(t)}
                          className="px-3 py-2 rounded-xl bg-white border border-[#cbd5e1] text-xs font-bold text-[#475569] cursor-pointer"
                        >
                          {t.isActive ? "Pause" : "Activate"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: DAILY NOTES & COURSE PROJECTS UPLOAD */}
        {activeTab === "content" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print:hidden">
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#c59b27]/30 shadow-lg space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading font-extrabold text-base text-[#0a1128]">
                  Upload Study Material
                </h2>
                <div className="flex bg-[#f1f5f9] p-1 rounded-xl text-[11px] font-bold">
                  {(["note", "project", "announcement"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setContentMode(m)}
                      className={`px-2.5 py-1 rounded-lg capitalize cursor-pointer ${
                        contentMode === m
                          ? "bg-white text-[#0a1128] shadow-sm"
                          : "text-[#64748b]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {contentFeedback.type !== "idle" && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold ${
                    contentFeedback.type === "success"
                      ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                      : "bg-red-50 border border-red-200 text-red-700"
                  }`}
                >
                  {contentFeedback.message}
                </div>
              )}

              <form onSubmit={handlePublishAdminContent} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                    Target Course *
                  </label>
                  <select
                    value={contentForm.courseSlug}
                    onChange={(e) =>
                      setContentForm({
                        ...contentForm,
                        courseSlug: e.target.value,
                        category: "",
                        customCategory: "",
                      })
                    }
                    className="form-input text-xs"
                  >
                    {ALL_COURSE_OPTIONS.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {contentMode === "announcement" ? (
                  <textarea
                    rows={3}
                    required
                    value={contentForm.message}
                    onChange={(e) =>
                      setContentForm({ ...contentForm, message: e.target.value })
                    }
                    placeholder="Class notice for enrolled students..."
                    className="form-input text-xs"
                  />
                ) : (
                  <>
                    {contentMode === "note" && (
                      <div>
                        <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                          Category (Python / NumPy / Photoshop...)
                        </label>
                        <select
                          value={contentForm.category}
                          onChange={(e) =>
                            setContentForm({ ...contentForm, category: e.target.value })
                          }
                          className="form-input text-xs"
                        >
                          <option value="">-- Select Category --</option>
                          <option value={CUSTOM_NOTE_CATEGORY}>
                            + Custom Category (Type Manually...)
                          </option>
                          {getNoteCategoryPresets(contentForm.courseSlug).map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        {contentForm.category === CUSTOM_NOTE_CATEGORY && (
                          <input
                            type="text"
                            required
                            value={contentForm.customCategory}
                            onChange={(e) =>
                              setContentForm({ ...contentForm, customCategory: e.target.value })
                            }
                            placeholder="Type custom category..."
                            className="form-input text-xs mt-2"
                          />
                        )}
                      </div>
                    )}
                    <input
                      type="text"
                      required
                      value={contentForm.title}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, title: e.target.value })
                      }
                      placeholder={
                        contentMode === "note"
                          ? "Note Title (e.g. NumPy Arrays Notes)"
                          : "Project Title (e.g. E-Commerce UI in Figma)"
                      }
                      className="form-input text-xs"
                    />
                    <textarea
                      rows={3}
                      required={contentMode === "project"}
                      value={contentForm.description}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, description: e.target.value })
                      }
                      placeholder="Details, homework topics, or instructions..."
                      className="form-input text-xs"
                    />
                    <div className="space-y-2">
                      {contentMode === "note" ? (
                        <input
                          type="date"
                          value={contentForm.noteDate}
                          onChange={(e) =>
                            setContentForm({ ...contentForm, noteDate: e.target.value })
                          }
                          className="form-input text-xs"
                        />
                      ) : (
                        <input
                          type="date"
                          value={contentForm.dueDate}
                          onChange={(e) =>
                            setContentForm({ ...contentForm, dueDate: e.target.value })
                          }
                          className="form-input text-xs"
                        />
                      )}
                      <input
                        type="file"
                        multiple={contentMode === "note"}
                        accept={NOTE_FILE_ACCEPT}
                        onChange={(e) => {
                          const list = e.target.files;
                          if (!list || list.length === 0) return;
                          const picked = Array.from(list);
                          e.target.value = "";
                          if (contentMode === "note") {
                            setContentFiles((prev) => {
                              const keys = new Set(prev.map((f) => `${f.name}-${f.size}`));
                              const merged = [...prev];
                              for (const f of picked) {
                                const k = `${f.name}-${f.size}`;
                                if (!keys.has(k) && merged.length < 20) {
                                  keys.add(k);
                                  merged.push(f);
                                }
                              }
                              return merged;
                            });
                          } else {
                            setContentFiles([picked[0]]);
                          }
                        }}
                        className="form-input text-[11px] py-1.5"
                      />
                      {contentMode === "note" && (
                        <p className="text-[10px] text-[#64748b]">
                          Tip: Windows/Mac par <strong>Ctrl/Cmd + Click</strong> se multiple files (.md, .txt, .pdf, .py, etc.) select kar sakte hain, ya ek-ek karke dobara choose karke add kar sakte hain.
                        </p>
                      )}
                      {contentFiles.length > 0 && (
                        <div className="space-y-1">
                          {contentFiles.map((file, idx) => {
                            const badge = getFileBadge(file.name);
                            return (
                              <div
                                key={`${file.name}-${idx}`}
                                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#faf9f6] border border-[#e2e8f0]"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold font-mono ${badge.className}`}
                                  >
                                    {badge.ext}
                                  </span>
                                  <span className="text-[11px] truncate text-[#0a1128]">
                                    {file.name}
                                  </span>
                                  <span className="text-[10px] text-[#64748b] flex-shrink-0">
                                    {formatFileSize(file.size)}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setContentFiles((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  className="text-[#94a3b8] hover:text-red-600 cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <input
                      type="url"
                      value={contentForm.externalUrl}
                      onChange={(e) =>
                        setContentForm({ ...contentForm, externalUrl: e.target.value })
                      }
                      placeholder="Or Google Drive / GitHub link (optional)"
                      className="form-input text-xs"
                    />
                  </>
                )}

                <button
                  type="submit"
                  disabled={savingContent}
                  className="btn-primary w-full py-3 justify-center text-xs uppercase tracking-wider font-bold"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {savingContent ? "Uploading..." : `Publish ${contentMode}`}
                  </span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-[#e2e8f0] shadow-sm space-y-3">
                <h3 className="font-heading font-extrabold text-base text-[#0a1128] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#c59b27]" />
                  <span>Published Daily Notes ({adminNotes.length})</span>
                </h3>
                {adminNotes.length === 0 ? (
                  <p className="text-xs text-[#64748b]">No daily notes uploaded yet.</p>
                ) : (
                  pagedAdminNotes.map((n) => {
                    const files = normalizeNoteAttachments(n);
                    const cat = (n.category || n.topic || "").trim();
                    return (
                      <div
                        key={n.id}
                        className="p-3.5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="text-xs">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono font-bold text-[#8c6a0f]">{n.noteDate}</span>
                              <span>·</span>
                              <strong>{n.courseName}</strong>
                              {cat && (
                                <span className="px-2 py-0.5 rounded-full bg-[#0a1128]/5 border border-[#0a1128]/15 text-[10px] font-bold text-[#0a1128]">
                                  {cat}
                                </span>
                              )}
                            </div>
                            <p className="font-bold text-[#0a1128] mt-0.5">{n.title}</p>
                            <span className="text-[11px] text-[#64748b]">By {n.uploaderName}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteAdminContent("note", n.id)}
                            className="p-2 text-[#94a3b8] hover:text-red-600 cursor-pointer flex-shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {files.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {files.map((f) => {
                              const badge = getFileBadge(f.fileName);
                              return (
                                <a
                                  key={f.fileId}
                                  href={`/api/files/${f.fileId}`}
                                  download={f.fileName}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-[#cbd5e1] text-[11px] font-semibold text-[#0a1128]"
                                >
                                  <span
                                    className={`px-1 rounded border text-[9px] font-extrabold font-mono ${badge.className}`}
                                  >
                                    {badge.ext}
                                  </span>
                                  <span className="max-w-[160px] truncate">{f.fileName}</span>
                                  <Download className="w-3 h-3 text-[#c59b27]" />
                                </a>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
                <AdminPaginationBar
                  currentPage={safeNotesPage}
                  totalItems={adminNotes.length}
                  pageSize={ADMIN_PAGE_SIZE}
                  onPageChange={setNotesPage}
                  label="notes"
                />
              </div>

              <div className="bg-white rounded-3xl p-6 border border-[#e2e8f0] shadow-sm space-y-3">
                <h3 className="font-heading font-extrabold text-base text-[#0a1128] flex items-center gap-2">
                  <FolderGit2 className="w-4 h-4 text-[#c59b27]" />
                  <span>Published Course Projects ({adminProjects.length})</span>
                </h3>
                {adminProjects.length === 0 ? (
                  <p className="text-xs text-[#64748b]">No projects published yet.</p>
                ) : (
                  pagedAdminProjects.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] flex items-center justify-between gap-3"
                    >
                      <div className="text-xs">
                        <strong>{p.courseName}</strong> · By {p.teacherName}
                        <p className="font-bold text-[#0a1128] mt-0.5">{p.title}</p>
                        <span className="text-[11px] text-[#64748b]">
                          Submissions: {p._count?.submissions || 0}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAdminContent("project", p.id)}
                        className="p-2 text-[#94a3b8] hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
                <AdminPaginationBar
                  currentPage={safeProjectsPage}
                  totalItems={adminProjects.length}
                  pageSize={ADMIN_PAGE_SIZE}
                  onPageChange={setProjectsPage}
                  label="projects"
                />
              </div>

              {adminNotices.length > 0 && (
                <div className="bg-white rounded-3xl p-6 border border-[#e2e8f0] shadow-sm space-y-2.5">
                  <h3 className="font-heading font-extrabold text-base text-[#0a1128]">
                    Active Notices ({adminNotices.length})
                  </h3>
                  {adminNotices.map((a) => (
                    <div
                      key={a.id}
                      className="p-3 rounded-xl bg-[#faf9f6] border border-[#e2e8f0] flex items-center justify-between gap-2 text-xs"
                    >
                      <span>
                        <strong className="text-[#8c6a0f]">{a.courseName}:</strong> {a.message}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteAdminContent("announcement", a.id)}
                        className="p-1.5 text-[#94a3b8] hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: ENQUIRIES CRM & FOLLOW-UP */}
        {activeTab === "enquiries" && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm print:hidden space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-heading font-extrabold text-lg text-[#0a1128] mb-1">
                  Admission Enquiry CRM & Follow-Up Tracker
                </h2>
                <p className="text-xs text-[#64748b]">
                  Track leads from New → Called → Demo Scheduled → Admitted with 1-click free WhatsApp follow-up
                </p>
              </div>

              <select
                aria-label="Filter enquiries by lead status"
                value={enquiryStatusFilter}
                onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#cbd5e1] text-xs font-bold bg-white"
              >
                <option value="ALL">All Leads ({enquiries.length})</option>
                <option value="NEW">New</option>
                <option value="CALLED">Called</option>
                <option value="DEMO_SCHEDULED">Demo Scheduled</option>
                <option value="ADMITTED">Admitted</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>

            {enquiryFeedback.type !== "idle" && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold ${
                  enquiryFeedback.type === "success"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                    : "bg-red-50 border border-red-200 text-red-700"
                }`}
              >
                {enquiryFeedback.message}
              </div>
            )}

            {filteredEnquiries.length === 0 ? (
              <p className="text-xs text-[#64748b] py-10 text-center">
                No admission enquiries found for this filter.
              </p>
            ) : (
              <div className="space-y-4">
                {pagedEnquiries.map((enq) => {
                  const draft = getEnquiryDraft(enq);
                  return (
                    <div
                      key={enq.id}
                      className="p-4 sm:p-5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-[#0a1128]">
                              {enq.fullName}
                            </span>
                            <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#fcf9f0] text-[#8c6a0f] border border-[#c59b27]/30">
                              {enq.course}
                            </span>
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                              {draft.leadStatus}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748b]">
                            <a
                              href={`tel:${enq.phone}`}
                              className="inline-flex items-center gap-1 font-mono font-bold text-[#0a1128] hover:underline"
                            >
                              <Phone className="w-3 h-3 text-[#c59b27]" />
                              {enq.phone}
                            </a>
                            <span>•</span>
                            <span>Received: {new Date(enq.createdAt).toLocaleDateString("en-IN")}</span>
                            {enq.email && (
                              <>
                                <span>•</span>
                                <span>{enq.email}</span>
                              </>
                            )}
                          </div>
                          {enq.message && (
                            <p className="text-xs text-[#475569] italic">
                              &ldquo;{enq.message}&rdquo;
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                          <a
                            href={buildWhatsAppUrl(
                              enq.phone,
                              buildEnquiryFollowUpMessage(enq.fullName, enq.course)
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs font-bold"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                          <a
                            href={`tel:${enq.phone}`}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#cbd5e1] text-[#0a1128] text-xs font-bold hover:border-[#c59b27]"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Call</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteEnquiry(enq)}
                            className="p-2 rounded-xl bg-white border border-[#cbd5e1] text-[#64748b] hover:text-red-600 cursor-pointer"
                            title="Delete Enquiry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-[#e2e8f0]">
                        <select
                          aria-label={`Lead status for ${enq.fullName}`}
                          value={draft.leadStatus}
                          onChange={(e) =>
                            setEnquiryDrafts((prev) => ({
                              ...prev,
                              [enq.id]: { ...draft, leadStatus: e.target.value },
                            }))
                          }
                          className="sm:col-span-3 px-3 py-2 rounded-xl border border-[#cbd5e1] bg-white text-xs font-bold"
                        >
                          <option value="NEW">NEW</option>
                          <option value="CALLED">CALLED</option>
                          <option value="DEMO_SCHEDULED">DEMO SCHEDULED</option>
                          <option value="ADMITTED">ADMITTED</option>
                          <option value="CLOSED">CLOSED</option>
                        </select>

                        <input
                          type="date"
                          aria-label={`Follow-up date for ${enq.fullName}`}
                          value={draft.followUpDate}
                          onChange={(e) =>
                            setEnquiryDrafts((prev) => ({
                              ...prev,
                              [enq.id]: { ...draft, followUpDate: e.target.value },
                            }))
                          }
                          className="sm:col-span-3 px-3 py-2 rounded-xl border border-[#cbd5e1] bg-white text-xs"
                        />

                        <input
                          type="text"
                          value={draft.counselorNote}
                          onChange={(e) =>
                            setEnquiryDrafts((prev) => ({
                              ...prev,
                              [enq.id]: { ...draft, counselorNote: e.target.value },
                            }))
                          }
                          placeholder="Counselor follow-up notes..."
                          className="sm:col-span-4 px-3 py-2 rounded-xl border border-[#cbd5e1] bg-white text-xs"
                        />

                        <button
                          type="button"
                          onClick={() => handleUpdateEnquiry(enq)}
                          className="sm:col-span-2 btn-primary py-2 px-3 text-xs justify-center"
                        >
                          Save CRM
                        </button>
                      </div>
                    </div>
                  );
                })}
                <AdminPaginationBar
                  currentPage={safeEnquiriesPage}
                  totalItems={filteredEnquiries.length}
                  pageSize={ADMIN_PAGE_SIZE}
                  onPageChange={setEnquiriesPage}
                  label="enquiries"
                />
              </div>
            )}
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
  );
}
