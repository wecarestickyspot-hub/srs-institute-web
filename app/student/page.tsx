"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Bell,
  CalendarCheck,
  CalendarOff,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Home,
  KeyRound,
  LogOut,
  MapPin,
  MessageCircle,
  Paperclip,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Star,
  Tag,
  User,
  X,
  XCircle,
} from "lucide-react";
import { PwaInstallPrompt } from "@/components/PwaManager";
import PushAlertsCard from "@/components/PushAlertsCard";
import StudentAttendanceCalendar, {
  StudentHolidayRecord,
} from "@/components/StudentAttendanceCalendar";
import PrintableCertificate, {
  CertificateDetails,
} from "@/components/PrintableCertificate";
import StudentIdCard from "@/components/StudentIdCard";
import {
  formatFileSize,
  getFileBadge,
  normalizeNoteAttachments,
  NoteAttachmentItem,
} from "@/lib/note-categories";

interface CourseInfo {
  duration: string;
  level: string;
  tools: string[];
  syllabus: { module: string; topics: string[] }[];
}

interface AttendanceEntry {
  id: string;
  date: string;
  status: string;
  markedBy: string;
  markedAt: string;
}

interface StudentProfile {
  rollNo: string;
  fullName: string;
  phone: string;
  email: string | null;
  mustChangePassword: boolean;
  courseSlug: string;
  courseName: string;
  batchTiming: string;
  admissionDate: string;
  trackingStartDate?: string;
  totalClasses: number;
  status: string;
  assignedTeacher?: {
    id: string;
    name: string;
    designation: string;
  } | null;
}

interface DailyNoteItem {
  id: string;
  title: string;
  topic: string | null;
  category: string | null;
  description: string | null;
  noteDate: string;
  courseName: string;
  attachmentId: string | null;
  attachmentName: string | null;
  attachments?: NoteAttachmentItem[];
  externalUrl: string | null;
  uploaderName: string;
}

interface ProjectSubmissionItem {
  id: string;
  submissionLink: string | null;
  attachmentId: string | null;
  attachmentName: string | null;
  studentNote: string | null;
  status: string;
  teacherFeedback: string | null;
  submittedAt: string;
}

interface CourseProjectItem {
  id: string;
  title: string;
  description: string;
  courseName: string;
  dueDate: string | null;
  attachmentId: string | null;
  attachmentName: string | null;
  externalUrl: string | null;
  teacherName: string;
  mySubmission: ProjectSubmissionItem | null;
}

interface AnnouncementItem {
  id: string;
  courseName: string;
  message: string;
  authorName: string;
  createdAt: string;
}

interface StudentDashboardData {
  todayIST: string;
  campusAttendance?: {
    isEnabled: boolean;
    scheduleOpen: boolean;
    scheduleReason: string;
    radiusMeters: number;
    openHourIST: number;
    closeHourIST: number;
    allowSunday: boolean;
  };
  student: StudentProfile;
  courseDetails: CourseInfo | null;
  attendanceStats: {
    presentDays: number;
    absentDays: number;
    totalMarked: number;
    attendancePercent: number;
    todayMarked: boolean;
    todayRecord: AttendanceEntry | null;
  };
  attendances: AttendanceEntry[];
  holidays?: StudentHolidayRecord[];
  todayHoliday?: StudentHolidayRecord | null;
  dailyNotes?: DailyNoteItem[];
  projects?: CourseProjectItem[];
  announcements?: AnnouncementItem[];
  moduleProgress?: { moduleIndex: number; moduleTitle: string; completed: boolean }[];
  certificate: CertificateDetails | null;
}

function getInitials(name: string): string {
  const parts = (name || "S").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getFirstName(name: string): string {
  return (name || "Student").trim().split(/\s+/)[0] || "Student";
}

function getGreetingIST(): string {
  try {
    const hour = Number(
      new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        hour12: false,
      }).format(new Date())
    );
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  } catch {
    return "Welcome back";
  }
}

export default function StudentPortalPage() {
  const router = useRouter();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "home" | "notes" | "projects" | "attendance" | "certificate"
  >("home");

  // Notes Category Filter, Search & Bookmarks (localStorage)
  const [selectedNoteCategory, setSelectedNoteCategory] = useState<string>("ALL");
  const [noteSearch, setNoteSearch] = useState<string>("");
  const [savedNoteIds, setSavedNoteIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem("srs_saved_notes");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
    } catch {
      return [];
    }
  });

  const toggleSaveNote = (noteId: string) => {
    setSavedNoteIds((prev) => {
      const next = prev.includes(noteId)
        ? prev.filter((id) => id !== noteId)
        : [...prev, noteId];
      try {
        window.localStorage.setItem("srs_saved_notes", JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  // Project submission state keyed by projectId
  const [subLinks, setSubLinks] = useState<Record<string, string>>({});
  const [subNotes, setSubNotes] = useState<Record<string, string>>({});
  const [subFiles, setSubFiles] = useState<Record<string, File | null>>({});
  const [submittingProjId, setSubmittingProjId] = useState<string | null>(null);
  const [projFeedback, setProjFeedback] = useState<{
    type: "idle" | "success" | "error";
    text: string;
  }>({ type: "idle", text: "" });

  // Campus GPS Attendance state
  const [markingAttendance, setMarkingAttendance] = useState(false);
  const [attendanceMsg, setAttendanceMsg] = useState<{
    type: "idle" | "success" | "error";
    text: string;
  }>({ type: "idle", text: "" });

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPass, setChangingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{
    type: "idle" | "success" | "error";
    text: string;
  }>({ type: "idle", text: "" });

  const loadStudentData = async () => {
    try {
      const res = await fetch("/api/student/me", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/student/login");
        return;
      }
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch {
      // handled cleanly by UI
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function init() {
      try {
        const res = await fetch("/api/student/me", { cache: "no-store" });
        if (res.status === 401) {
          router.push("/student/login");
          return;
        }
        const json = await res.json();
        if (!ignore && json.success) {
          setData(json);
        }
      } catch {
        // handled cleanly
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    init();
    return () => {
      ignore = true;
    };
  }, [router]);

  const handleMarkAttendance = async () => {
    setMarkingAttendance(true);
    setAttendanceMsg({ type: "idle", text: "" });

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setAttendanceMsg({
        type: "error",
        text: "GPS location is not supported on this browser. Please open the Student App in Chrome or Safari with location enabled.",
      });
      setMarkingAttendance(false);
      return;
    }

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        });
      });

      const res = await fetch("/api/student/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setAttendanceMsg({ type: "success", text: json.message });
        await loadStudentData();
      } else {
        setAttendanceMsg({
          type: "error",
          text: json.message || "Could not verify campus location.",
        });
      }
    } catch (err: unknown) {
      const geoErr = err as { code?: number } | null;
      if (geoErr?.code === 1) {
        setAttendanceMsg({
          type: "error",
          text: "Location permission denied. Please allow GPS access for this site in your browser settings and try again.",
        });
      } else if (geoErr?.code === 2) {
        setAttendanceMsg({
          type: "error",
          text: "Could not detect your location. Turn on phone GPS / Location services and step near a window if needed.",
        });
      } else if (geoErr?.code === 3) {
        setAttendanceMsg({
          type: "error",
          text: "Location check timed out. Please turn on High Accuracy GPS and tap again.",
        });
      } else {
        setAttendanceMsg({
          type: "error",
          text: "Network error. Please try again.",
        });
      }
    } finally {
      setMarkingAttendance(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPass(true);
    setPassMsg({ type: "idle", text: "" });
    try {
      const res = await fetch("/api/student/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = await res.json();
      if (json.success) {
        setPassMsg({ type: "success", text: json.message });
        setCurrentPassword("");
        setNewPassword("");
        await loadStudentData();
      } else {
        setPassMsg({
          type: "error",
          text: json.message || "Password update failed.",
        });
      }
    } catch {
      setPassMsg({
        type: "error",
        text: "Network error while updating password.",
      });
    } finally {
      setChangingPass(false);
    }
  };

  const handleSubmitProject = async (e: React.FormEvent, projectId: string) => {
    e.preventDefault();
    setSubmittingProjId(projectId);
    setProjFeedback({ type: "idle", text: "" });
    try {
      let attachmentId: string | undefined;
      let attachmentName: string | undefined;
      const pickedFile = subFiles[projectId];
      if (pickedFile) {
        const fd = new FormData();
        fd.append("file", pickedFile);
        const upRes = await fetch("/api/files/upload", {
          method: "POST",
          body: fd,
        });
        const upJson = await upRes.json();
        if (!upJson.success) {
          throw new Error(upJson.message || "File upload failed.");
        }
        attachmentId = upJson.file.id;
        attachmentName = upJson.file.fileName;
      }

      const res = await fetch(`/api/student/projects/${projectId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionLink: subLinks[projectId] || "",
          studentNote: subNotes[projectId] || "",
          attachmentId,
          attachmentName,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setProjFeedback({ type: "success", text: json.message });
        setSubFiles((prev) => ({ ...prev, [projectId]: null }));
        await loadStudentData();
      } else {
        setProjFeedback({
          type: "error",
          text: json.message || "Submission failed.",
        });
      }
    } catch (err: unknown) {
      setProjFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Could not submit project.",
      });
    } finally {
      setSubmittingProjId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/student/logout", { method: "POST" });
    } finally {
      router.push("/student/login");
      router.refresh();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4f6f9] flex flex-col items-center justify-center gap-3 px-4">
        <div className="w-9 h-9 rounded-full border-[3px] border-[#2563eb] border-t-transparent animate-spin" />
        <p className="text-xs font-semibold text-[#475569]">
          Opening your student workspace...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#f4f6f9] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-sm bg-white rounded-2xl border border-[#e5e9f0] p-6 shadow-sm space-y-4">
          <p className="text-sm font-bold text-[#0f172a]">
            Unable to load your student profile
          </p>
          <p className="text-xs text-[#64748b]">
            Please sign in again to continue to your learning workspace.
          </p>
          <button
            type="button"
            onClick={() => router.push("/student/login")}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold transition cursor-pointer"
          >
            Go to Student Login
          </button>
        </div>
      </div>
    );
  }

  const {
    student,
    courseDetails,
    attendanceStats,
    attendances,
    certificate,
    todayIST,
    dailyNotes = [],
    projects = [],
    announcements = [],
  } = data;

  const firstName = getFirstName(student.fullName);
  const initials = getInitials(student.fullName);
  const greeting = getGreetingIST();
  const pendingProjects = projects.filter((p) => !p.mySubmission).length;

  const navItems = [
    { id: "home" as const, label: "Today", shortLabel: "Home", icon: Home, count: null as number | null },
    { id: "notes" as const, label: "Class Notes", shortLabel: "Notes", icon: FileText, count: dailyNotes.length },
    { id: "projects" as const, label: "Projects", shortLabel: "Tasks", icon: FolderGit2, count: pendingProjects > 0 ? pendingProjects : projects.length },
    { id: "attendance" as const, label: "Attendance", shortLabel: "Attend.", icon: CalendarCheck, count: null as number | null },
    { id: "certificate" as const, label: "Certificate & Account", shortLabel: "ID", icon: Award, count: null as number | null },
  ];

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-[#0f172a] selection:bg-[#2563eb]/15 selection:text-[#1d4ed8]">
      <div className="flex min-h-screen">
        {/* Desktop App Sidebar (Distinct Learning Workspace Shell) */}
        <aside className="hidden md:flex md:flex-col md:w-64 lg:w-68 bg-white border-r border-[#e5e9f0] fixed inset-y-0 left-0 z-40 print:hidden">
          {/* App Brand */}
          <div className="px-5 h-16 flex items-center gap-3 border-b border-[#f1f5f9]">
            <div className="relative w-8 h-8 rounded-lg overflow-hidden ring-1 ring-[#e5e9f0] flex-shrink-0">
              <Image
                src="/logo.jpg"
                alt="SRS Student App"
                fill
                sizes="32px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-bold text-sm text-[#0f172a] leading-tight truncate">
                SRS Student
              </p>
              <p className="text-[11px] text-[#64748b] truncate">
                Learning App
              </p>
            </div>
          </div>

          {/* Primary App Navigation */}
          <nav
            aria-label="Student App Navigation"
            className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#eff6ff] text-[#1d4ed8]"
                      : "text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a]"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-[18px] h-[18px] flex-shrink-0 ${
                        isActive ? "text-[#2563eb]" : "text-[#64748b]"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== null && item.count > 0 && (
                    <span
                      className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full ${
                        isActive
                          ? "bg-[#2563eb] text-white"
                          : "bg-[#f1f5f9] text-[#475569]"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Profile & Logout */}
          <div className="p-3 border-t border-[#f1f5f9] space-y-2">
            <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[#f8fafc] border border-[#e5e9f0]">
              <div className="w-9 h-9 rounded-full bg-[#0f172a] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#0f172a] truncate">
                  {student.fullName}
                </p>
                <p className="text-[11px] text-[#64748b] tabular-nums truncate">
                  {student.rollNo}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:text-[#dc2626] hover:bg-red-50 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Main App Column */}
        <div className="flex-1 flex flex-col min-w-0 md:pl-64 lg:pl-68">
          {/* Mobile Compact Native-Style App Header */}
          <header className="md:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#e5e9f0] px-4 h-14 flex items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0f172a] leading-tight truncate">
                  {firstName}
                </p>
                <p className="text-[11px] text-[#64748b] leading-tight truncate">
                  {student.courseName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="w-9 h-9 rounded-xl bg-[#f1f5f9] hover:bg-red-50 text-[#475569] hover:text-[#dc2626] flex items-center justify-center transition cursor-pointer flex-shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </header>

          {/* Main Workspace Content */}
          <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:py-8 space-y-5 print:p-0 print:max-w-none">
            <div className="print:hidden space-y-3">
              <PwaInstallPrompt />
              <PushAlertsCard />
            </div>

            {student.mustChangePassword && activeTab !== "certificate" && (
              <div className="px-4 py-3 rounded-2xl bg-[#eff6ff] border border-[#bfdbfe] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 print:hidden">
                <div className="flex items-center gap-2.5 text-xs text-[#1e3a8a]">
                  <KeyRound className="w-4 h-4 text-[#2563eb] flex-shrink-0" />
                  <span>
                    You&apos;re using an admin-assigned password. Update it anytime for privacy.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("certificate")}
                  className="text-xs font-bold text-[#1d4ed8] hover:underline text-left sm:text-right cursor-pointer flex-shrink-0"
                >
                  Change password →
                </button>
              </div>
            )}

            {/* TAB 1: TODAY / HOME */}
            {activeTab === "home" && (
              <div className="space-y-5">
                {/* Clean Greeting Header (No Kicker Eyebrow) */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h1 className="font-heading font-bold text-2xl sm:text-[28px] tracking-tight text-[#0f172a] leading-tight">
                      {greeting}, {firstName}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#64748b] mt-1">
                      {student.courseName} · {student.batchTiming}
                    </p>
                  </div>
                  <span
                    className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      student.status === "COMPLETED"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-white text-[#475569] border-[#e5e9f0]"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        student.status === "COMPLETED" ? "bg-emerald-500" : "bg-[#2563eb]"
                      }`}
                    />
                    {student.status === "ACTIVE" ? "Enrolled" : student.status}
                  </span>
                </div>

                {/* Primary Daily Check-In Surface */}
                <section className="bg-white rounded-2xl border border-[#e5e9f0] shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden">
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div>
                        <h2 className="font-heading font-bold text-base sm:text-lg text-[#0f172a]">
                          Today&apos;s Attendance
                        </h2>
                        <p className="text-xs text-[#64748b] mt-0.5 tabular-nums">
                          {todayIST} · Campus GPS Check-In
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className="text-lg sm:text-xl font-bold tabular-nums text-[#0f172a]">
                          {attendanceStats.attendancePercent}%
                        </span>
                        <span className="block text-[11px] text-[#64748b]">
                          Rate
                        </span>
                      </div>
                    </div>

                    {attendanceStats.todayMarked && attendanceStats.todayRecord ? (
                      <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                            <CheckCircle2 className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-sm text-emerald-950">
                              Checked in — {attendanceStats.todayRecord.status}
                            </p>
                            <p className="text-xs text-emerald-800 mt-0.5">
                              Via{" "}
                              {attendanceStats.todayRecord.markedBy === "ADMIN"
                                ? "Institute Admin"
                                : attendanceStats.todayRecord.markedBy === "TEACHER"
                                ? "Faculty Teacher"
                                : attendanceStats.todayRecord.markedBy === "STUDENT_GPS"
                                ? "Campus GPS"
                                : "Classroom Check-In"}{" "}
                              at{" "}
                              {new Date(attendanceStats.todayRecord.markedAt).toLocaleTimeString(
                                "en-IN",
                                {
                                  timeZone: "Asia/Kolkata",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab("attendance")}
                          className="text-xs font-bold text-emerald-800 hover:underline self-start sm:self-center cursor-pointer"
                        >
                          View calendar →
                        </button>
                      </div>
                    ) : data.todayHoliday ? (
                      <div
                        className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          data.todayHoliday.scope === "ALL"
                            ? "bg-sky-50 border-sky-200"
                            : "bg-amber-50 border-amber-200"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                              data.todayHoliday.scope === "ALL"
                                ? "bg-sky-600 text-white"
                                : "bg-amber-500 text-white"
                            }`}
                          >
                            <CalendarOff className="w-5 h-5" />
                          </div>
                          <div>
                            <p
                              className={`font-bold text-sm ${
                                data.todayHoliday.scope === "ALL"
                                  ? "text-sky-950"
                                  : "text-amber-950"
                              }`}
                            >
                              {data.todayHoliday.scope === "ALL"
                                ? "Institute Holiday Today"
                                : "Class Off Today"}
                            </p>
                            <p
                              className={`text-xs mt-0.5 ${
                                data.todayHoliday.scope === "ALL"
                                  ? "text-sky-800"
                                  : "text-amber-800"
                              }`}
                            >
                              {data.todayHoliday.reason} · No absent counted for {todayIST}.
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : student.status !== "ACTIVE" ? (
                      <div className="p-4 rounded-xl bg-[#f8fafc] border border-[#e5e9f0] text-xs text-[#475569]">
                        Your course is marked <strong>{student.status}</strong>. Daily check-in is closed. Open the Certificate tab to view your credential.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-start gap-2.5 text-xs text-[#475569]">
                          <MapPin className="w-4 h-4 text-[#2563eb] flex-shrink-0 mt-0.5" />
                          <p>
                            {data.campusAttendance?.scheduleOpen
                              ? `Inside SRS Sikar Campus (within ${data.campusAttendance.radiusMeters}m)? Tap once to mark today present automatically.`
                              : data.campusAttendance?.scheduleReason ||
                                "Campus check-in opens automatically during coaching hours."}
                          </p>
                        </div>

                        {attendanceMsg.type === "error" && (
                          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
                            <XCircle className="w-4 h-4 flex-shrink-0" />
                            <span>{attendanceMsg.text}</span>
                          </div>
                        )}
                        {attendanceMsg.type === "success" && (
                          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                            <span>{attendanceMsg.text}</span>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={handleMarkAttendance}
                          disabled={
                            markingAttendance ||
                            data.campusAttendance?.scheduleOpen === false
                          }
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] disabled:bg-[#cbd5e1] disabled:text-[#64748b] text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
                        >
                          <MapPin className="w-4 h-4" />
                          <span>
                            {markingAttendance
                              ? "Verifying campus GPS..."
                              : "Mark Present Now"}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Seamless Attendance Summary Footer Strip */}
                  <div className="grid grid-cols-3 divide-x divide-[#e5e9f0] border-t border-[#e5e9f0] bg-[#f8fafc]">
                    <div className="py-3.5 px-3 text-center">
                      <span className="block text-lg sm:text-xl font-bold tabular-nums text-[#059669]">
                        {attendanceStats.presentDays}
                      </span>
                      <span className="text-[11px] font-medium text-[#64748b]">
                        Present
                      </span>
                    </div>
                    <div className="py-3.5 px-3 text-center">
                      <span className="block text-lg sm:text-xl font-bold tabular-nums text-[#dc2626]">
                        {attendanceStats.absentDays}
                      </span>
                      <span className="text-[11px] font-medium text-[#64748b]">
                        Absent
                      </span>
                    </div>
                    <div className="py-3.5 px-3 text-center">
                      <span className="block text-lg sm:text-xl font-bold tabular-nums text-[#0f172a]">
                        {attendanceStats.totalMarked}
                      </span>
                      <span className="text-[11px] font-medium text-[#64748b]">
                        Tracked
                      </span>
                    </div>
                  </div>
                </section>

                {/* Latest Announcement Strip */}
                {announcements.length > 0 && (
                  <div className="p-4 rounded-2xl bg-[#0f172a] text-white flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#2563eb]/20 text-[#93c5fd] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div className="text-xs sm:text-[13px] space-y-0.5 min-w-0">
                      <p className="font-bold text-white">
                        Update from {announcements[0].authorName}
                      </p>
                      <p className="text-[#cbd5e1] leading-relaxed">
                        {announcements[0].message}
                      </p>
                    </div>
                  </div>
                )}

                {/* 2-Column App Workspace Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Left: Quick App Actions */}
                  <div className="lg:col-span-5 bg-white rounded-2xl border border-[#e5e9f0] divide-y divide-[#f1f5f9] overflow-hidden">
                    <div className="px-5 py-3.5">
                      <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                        Quick Access
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("notes")}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#f8fafc] transition cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#eff6ff] text-[#2563eb] flex items-center justify-center flex-shrink-0">
                          <FileText className="w-[18px] h-[18px]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0f172a]">
                            Class Notes
                          </p>
                          <p className="text-xs text-[#64748b] truncate">
                            {dailyNotes.length} {dailyNotes.length === 1 ? "pack" : "packs"} ready to download
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#94a3b8] flex-shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("projects")}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#f8fafc] transition cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                          <FolderGit2 className="w-[18px] h-[18px]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0f172a]">
                            Projects
                          </p>
                          <p className="text-xs text-[#64748b] truncate">
                            {pendingProjects > 0
                              ? `${pendingProjects} pending submission`
                              : `${projects.length} assigned`}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#94a3b8] flex-shrink-0" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("attendance")}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#f8fafc] transition cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                          <CalendarCheck className="w-[18px] h-[18px]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0f172a]">
                            Attendance Calendar
                          </p>
                          <p className="text-xs text-[#64748b] truncate">
                            Present, absent & holiday log
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#94a3b8] flex-shrink-0" />
                    </button>
                  </div>

                  {/* Right: Course Info Details */}
                  <div className="lg:col-span-7 bg-white rounded-2xl border border-[#e5e9f0] p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                        Course Details
                      </h2>
                      {student.courseSlug !== "custom" && (
                        <Link
                          href={`/courses/${student.courseSlug}`}
                          target="_blank"
                          className="text-xs font-semibold text-[#2563eb] hover:underline"
                        >
                          Overview →
                        </Link>
                      )}
                    </div>

                    <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                      <div>
                        <dt className="text-[#64748b]">Faculty Mentor</dt>
                        <dd className="font-semibold text-[#0f172a] mt-0.5">
                          {student.assignedTeacher
                            ? student.assignedTeacher.name
                            : "SRS Faculty Team"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#64748b]">Roll Number</dt>
                        <dd className="font-semibold text-[#0f172a] tabular-nums mt-0.5">
                          {student.rollNo}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#64748b]">Batch Timing</dt>
                        <dd className="font-semibold text-[#0f172a] mt-0.5 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-[#64748b]" />
                          {student.batchTiming}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#64748b]">Admission Date</dt>
                        <dd className="font-semibold text-[#0f172a] tabular-nums mt-0.5">
                          {student.admissionDate}
                        </dd>
                      </div>
                    </dl>

                    {courseDetails && courseDetails.tools.length > 0 && (
                      <div className="pt-3 border-t border-[#f1f5f9]">
                        <p className="text-[11px] font-semibold text-[#64748b] mb-2">
                          Tools covered ({courseDetails.duration} · {courseDetails.level})
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {courseDetails.tools.map((tool) => (
                            <span
                              key={tool}
                              className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-[#f1f5f9] text-[#334155]"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Collapsible Syllabus Modules with Live Progress Tracker */}
                {courseDetails && courseDetails.syllabus.length > 0 && (() => {
                  const completedSet = new Set(
                    (data.moduleProgress || [])
                      .filter((m) => m.completed)
                      .map((m) => m.moduleIndex)
                  );
                  const totalMods = courseDetails.syllabus.length;
                  const doneMods = courseDetails.syllabus.filter((_, i) =>
                    completedSet.has(i)
                  ).length;
                  const pct = totalMods > 0 ? Math.round((doneMods / totalMods) * 100) : 0;

                  return (
                    <section className="bg-white rounded-2xl border border-[#e5e9f0] overflow-hidden">
                      <div className="px-5 py-4 border-b border-[#f1f5f9] space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                            Course Syllabus ({totalMods} modules)
                          </h2>
                          <span className="text-xs font-bold tabular-nums text-[#059669]">
                            {doneMods}/{totalMods} done ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#f1f5f9] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#059669] transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                      <div className="divide-y divide-[#f1f5f9]">
                        {courseDetails.syllabus.map((mod, idx) => {
                          const isDone = completedSet.has(idx);
                          return (
                            <details key={idx} className="group" open={!isDone && idx === 0}>
                              <summary className="px-5 py-3.5 flex items-center justify-between gap-3 cursor-pointer list-none hover:bg-[#f8fafc] transition">
                                <span className="flex items-center gap-2.5 min-w-0">
                                  {isDone ? (
                                    <CheckCircle2 className="w-4 h-4 text-[#059669] flex-shrink-0" />
                                  ) : (
                                    <span className="w-4 h-4 rounded-full border-2 border-[#cbd5e1] flex-shrink-0" />
                                  )}
                                  <span
                                    className={`text-xs sm:text-sm font-semibold truncate ${
                                      isDone ? "text-[#059669]" : "text-[#0f172a]"
                                    }`}
                                  >
                                    {mod.module}
                                  </span>
                                </span>
                                <ChevronDown className="w-4 h-4 text-[#64748b] transition-transform group-open:rotate-180 flex-shrink-0" />
                              </summary>
                              <ul className="px-5 pb-4 pt-1 space-y-1.5 text-xs text-[#475569]">
                                {mod.topics.map((t, tIdx) => (
                                  <li key={tIdx} className="flex items-start gap-2">
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5 ${
                                        isDone ? "bg-[#059669]" : "bg-[#2563eb]"
                                      }`}
                                    />
                                    <span>{t}</span>
                                  </li>
                                ))}
                              </ul>
                            </details>
                          );
                        })}
                      </div>
                    </section>
                  );
                })()}
              </div>
            )}

            {/* TAB 2: CLASS NOTES LIBRARY */}
            {activeTab === "notes" &&
              (() => {
                const categoryCounts = new Map<string, number>();
                for (const note of dailyNotes) {
                  const cat =
                    (note.category || note.topic || "General").trim() || "General";
                  categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
                }
                const categoryList = Array.from(categoryCounts.entries()).sort(
                  (a, b) => a[0].localeCompare(b[0])
                );
                const q = noteSearch.trim().toLowerCase();
                const filteredNotes = dailyNotes.filter((note) => {
                  const cat =
                    (note.category || note.topic || "General").trim() || "General";
                  if (selectedNoteCategory === "SAVED") {
                    if (!savedNoteIds.includes(note.id)) return false;
                  } else if (
                    selectedNoteCategory !== "ALL" &&
                    cat !== selectedNoteCategory
                  ) {
                    return false;
                  }
                  if (!q) return true;
                  const files = normalizeNoteAttachments(note);
                  const hay = [
                    note.title,
                    note.topic || "",
                    cat,
                    note.description || "",
                    note.noteDate,
                    note.uploaderName,
                    ...files.map((f) => f.fileName),
                  ]
                    .join(" ")
                    .toLowerCase();
                  return hay.includes(q);
                });

                const handleDownloadAll = (files: NoteAttachmentItem[]) => {
                  files.forEach((f, idx) => {
                    setTimeout(() => {
                      const a = document.createElement("a");
                      a.href = `/api/files/${f.fileId}`;
                      a.download = f.fileName;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                    }, idx * 300);
                  });
                };

                return (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h1 className="font-heading font-bold text-xl sm:text-2xl tracking-tight text-[#0f172a]">
                          Class Notes
                        </h1>
                        <p className="text-xs text-[#64748b] mt-0.5">
                          {dailyNotes.length} notes uploaded for {student.courseName}
                        </p>
                      </div>
                      {dailyNotes.length > 0 && (
                        <div className="relative w-full sm:w-64">
                          <Search className="w-4 h-4 text-[#94a3b8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={noteSearch}
                            onChange={(e) => setNoteSearch(e.target.value)}
                            placeholder="Search topic or filename..."
                            className="w-full pl-9 pr-8 py-2 rounded-xl bg-white border border-[#e5e9f0] text-xs text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 focus:border-[#2563eb]"
                          />
                          {noteSearch && (
                            <button
                              type="button"
                              onClick={() => setNoteSearch("")}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#0f172a]"
                              aria-label="Clear search"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {categoryList.length > 0 && (
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        <button
                          type="button"
                          onClick={() => setSelectedNoteCategory("ALL")}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition cursor-pointer ${
                            selectedNoteCategory === "ALL"
                              ? "bg-[#0f172a] text-white border-[#0f172a]"
                              : "bg-white text-[#475569] border-[#e5e9f0] hover:border-[#cbd5e1]"
                          }`}
                        >
                          All ({dailyNotes.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedNoteCategory("SAVED")}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition cursor-pointer ${
                            selectedNoteCategory === "SAVED"
                              ? "bg-amber-500 text-white border-amber-500"
                              : "bg-white text-[#334155] border-[#e5e9f0] hover:border-amber-300"
                          }`}
                        >
                          <Star className="w-3 h-3" />
                          <span>Saved ({dailyNotes.filter((n) => savedNoteIds.includes(n.id)).length})</span>
                        </button>
                        {categoryList.map(([cat, count]) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedNoteCategory(cat)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition cursor-pointer ${
                              selectedNoteCategory === cat
                                ? "bg-[#2563eb] text-white border-[#2563eb]"
                                : "bg-white text-[#334155] border-[#e5e9f0] hover:border-[#2563eb]/40"
                            }`}
                          >
                            <Tag className="w-3 h-3" />
                            <span>{cat}</span>
                            <span className="opacity-75 tabular-nums">({count})</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {dailyNotes.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-dashed border-[#cbd5e1] py-14 px-6 text-center">
                        <FileText className="w-9 h-9 text-[#94a3b8] mx-auto mb-2.5" />
                        <p className="text-sm font-bold text-[#0f172a]">
                          No notes uploaded yet
                        </p>
                        <p className="text-xs text-[#64748b] mt-1">
                          Your teacher will share daily .md, .txt, PDF & practice files here.
                        </p>
                      </div>
                    ) : filteredNotes.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-dashed border-[#cbd5e1] py-12 px-6 text-center">
                        <p className="text-sm font-bold text-[#0f172a]">
                          No notes match this filter
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedNoteCategory("ALL");
                            setNoteSearch("");
                          }}
                          className="mt-2 text-xs font-bold text-[#2563eb] hover:underline cursor-pointer"
                        >
                          Reset filters
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredNotes.map((note) => {
                          const cat =
                            (note.category || note.topic || "General").trim() ||
                            "General";
                          const files = normalizeNoteAttachments(note);
                          return (
                            <article
                              key={note.id}
                              className="bg-white rounded-2xl border border-[#e5e9f0] p-4 sm:p-5 space-y-3"
                            >
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                    <span className="font-semibold tabular-nums text-[#64748b]">
                                      {note.noteDate}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#eff6ff] text-[#1d4ed8] font-semibold">
                                      <Tag className="w-2.5 h-2.5" />
                                      {cat}
                                    </span>
                                    <span className="text-[#94a3b8]">
                                      {note.uploaderName}
                                    </span>
                                  </div>
                                  <h2 className="font-heading font-bold text-sm sm:text-base text-[#0f172a]">
                                    {note.title}
                                  </h2>
                                  {note.description && (
                                    <p className="text-xs text-[#475569] leading-relaxed">
                                      {note.description}
                                    </p>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => toggleSaveNote(note.id)}
                                    aria-label={savedNoteIds.includes(note.id) ? "Remove bookmark" : "Bookmark note"}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                                      savedNoteIds.includes(note.id)
                                        ? "bg-amber-50 border-amber-300 text-amber-700"
                                        : "bg-white border-[#e5e9f0] text-[#64748b] hover:text-[#0f172a]"
                                    }`}
                                  >
                                    <Star
                                      className={`w-3.5 h-3.5 ${
                                        savedNoteIds.includes(note.id) ? "fill-amber-400 text-amber-500" : ""
                                      }`}
                                    />
                                    <span className="hidden sm:inline">
                                      {savedNoteIds.includes(note.id) ? "Saved" : "Save"}
                                    </span>
                                  </button>
                                  {files.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadAll(files)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-[11px] font-bold transition cursor-pointer"
                                    >
                                      <Download className="w-3.5 h-3.5" />
                                      <span>All ({files.length})</span>
                                    </button>
                                  )}
                                  {note.externalUrl && (
                                    <a
                                      href={note.externalUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#e5e9f0] hover:border-[#cbd5e1] text-[11px] font-semibold text-[#0f172a]"
                                    >
                                      <ExternalLink className="w-3.5 h-3.5 text-[#2563eb]" />
                                      <span>Link</span>
                                    </a>
                                  )}
                                </div>
                              </div>

                              {files.length > 0 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  {files.map((f) => {
                                    const badge = getFileBadge(f.fileName);
                                    const sizeLabel = formatFileSize(f.fileSize);
                                    return (
                                      <a
                                        key={f.fileId}
                                        href={`/api/files/${f.fileId}`}
                                        download={f.fileName}
                                        className="group flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-[#f8fafc] hover:bg-[#eff6ff] border border-[#e5e9f0] hover:border-[#bfdbfe] transition"
                                      >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                          <span
                                            className={`px-1.5 py-0.5 rounded border text-[10px] font-bold font-mono flex-shrink-0 ${badge.className}`}
                                          >
                                            {badge.ext}
                                          </span>
                                          <div className="min-w-0">
                                            <p className="text-xs font-semibold text-[#0f172a] truncate">
                                              {f.fileName}
                                            </p>
                                            {sizeLabel && (
                                              <p className="text-[10px] text-[#64748b] tabular-nums">
                                                {sizeLabel}
                                              </p>
                                            )}
                                          </div>
                                        </div>
                                        <Download className="w-4 h-4 text-[#64748b] group-hover:text-[#2563eb] flex-shrink-0" />
                                      </a>
                                    );
                                  })}
                                </div>
                              )}

                              {files.length === 0 && note.externalUrl && (
                                <div className="flex items-center gap-1.5 text-[11px] text-[#64748b]">
                                  <Paperclip className="w-3 h-3" />
                                  <span>External resource link attached</span>
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

            {/* TAB 3: PROJECTS & SUBMISSIONS */}
            {activeTab === "projects" && (
              <div className="space-y-4">
                <div>
                  <h1 className="font-heading font-bold text-xl sm:text-2xl tracking-tight text-[#0f172a]">
                    Projects
                  </h1>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Assigned lab work & project submissions for {student.courseName}
                  </p>
                </div>

                {projFeedback.type !== "idle" && (
                  <div
                    className={`p-3.5 rounded-xl text-xs font-semibold border ${
                      projFeedback.type === "success"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-red-50 border-red-200 text-red-700"
                    }`}
                  >
                    {projFeedback.text}
                  </div>
                )}

                {projects.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-dashed border-[#cbd5e1] py-14 px-6 text-center">
                    <FolderGit2 className="w-9 h-9 text-[#94a3b8] mx-auto mb-2.5" />
                    <p className="text-sm font-bold text-[#0f172a]">
                      No projects assigned yet
                    </p>
                    <p className="text-xs text-[#64748b] mt-1">
                      When your teacher assigns a project, it will appear right here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {projects.map((proj) => {
                      const sub = proj.mySubmission;
                      return (
                        <article
                          key={proj.id}
                          className="bg-white rounded-2xl border border-[#e5e9f0] overflow-hidden"
                        >
                          <div className="p-5 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <h2 className="font-heading font-bold text-base text-[#0f172a]">
                                  {proj.title}
                                </h2>
                                <p className="text-xs text-[#64748b] mt-0.5">
                                  By {proj.teacherName}
                                  {proj.dueDate ? ` · Due ${proj.dueDate}` : ""}
                                </p>
                              </div>
                              <span
                                className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                                  sub?.status === "APPROVED"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : sub?.status === "NEEDS_REVISION"
                                    ? "bg-amber-50 text-amber-800 border-amber-200"
                                    : sub
                                    ? "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]"
                                    : "bg-[#f1f5f9] text-[#475569] border-[#e5e9f0]"
                                }`}
                              >
                                {sub ? sub.status.replace("_", " ") : "To Do"}
                              </span>
                            </div>

                            <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed whitespace-pre-line">
                              {proj.description}
                            </p>

                            {(proj.attachmentId || proj.externalUrl) && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {proj.attachmentId && (
                                  <a
                                    href={`/api/files/${proj.attachmentId}`}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f8fafc] border border-[#e5e9f0] hover:border-[#cbd5e1] text-xs font-semibold text-[#0f172a]"
                                  >
                                    <Download className="w-3.5 h-3.5 text-[#2563eb]" />
                                    <span>{proj.attachmentName || "Download brief"}</span>
                                  </a>
                                )}
                                {proj.externalUrl && (
                                  <a
                                    href={proj.externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f8fafc] border border-[#e5e9f0] hover:border-[#cbd5e1] text-xs font-semibold text-[#0f172a]"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5 text-[#2563eb]" />
                                    <span>Open resource</span>
                                  </a>
                                )}
                              </div>
                            )}

                            {sub?.teacherFeedback && (
                              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                                <span className="font-bold block mb-0.5">
                                  Faculty feedback
                                </span>
                                <span>{sub.teacherFeedback}</span>
                              </div>
                            )}
                          </div>

                          {/* Submission Footer Form */}
                          <form
                            onSubmit={(e) => handleSubmitProject(e, proj.id)}
                            className="p-4 sm:p-5 bg-[#f8fafc] border-t border-[#e5e9f0] space-y-3"
                          >
                            <p className="text-xs font-bold text-[#0f172a]">
                              {sub ? "Update submission" : "Submit your work"}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <input
                                type="url"
                                value={subLinks[proj.id] ?? sub?.submissionLink ?? ""}
                                onChange={(e) =>
                                  setSubLinks({
                                    ...subLinks,
                                    [proj.id]: e.target.value,
                                  })
                                }
                                placeholder="GitHub / Google Drive link (optional)"
                                className="w-full px-3 py-2 rounded-xl bg-white border border-[#e5e9f0] text-xs text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 focus:border-[#2563eb]"
                              />
                              <input
                                type="file"
                                onChange={(e) =>
                                  setSubFiles({
                                    ...subFiles,
                                    [proj.id]: e.target.files?.[0] || null,
                                  })
                                }
                                className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#e5e9f0] text-[11px] text-[#475569]"
                              />
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2.5">
                              <input
                                type="text"
                                value={subNotes[proj.id] ?? sub?.studentNote ?? ""}
                                onChange={(e) =>
                                  setSubNotes({
                                    ...subNotes,
                                    [proj.id]: e.target.value,
                                  })
                                }
                                placeholder="Short note about what you built..."
                                className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#e5e9f0] text-xs text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 focus:border-[#2563eb]"
                              />
                              <button
                                type="submit"
                                disabled={submittingProjId === proj.id}
                                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60 flex-shrink-0"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>
                                  {submittingProjId === proj.id
                                    ? "Submitting..."
                                    : sub
                                    ? "Resubmit"
                                    : "Submit"}
                                </span>
                              </button>
                            </div>
                          </form>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: ATTENDANCE CALENDAR */}
            {activeTab === "attendance" && (
              <div className="space-y-4">
                <div>
                  <h1 className="font-heading font-bold text-xl sm:text-2xl tracking-tight text-[#0f172a]">
                    Attendance Calendar
                  </h1>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Monthly record with present days, absent dates, holidays & Sunday offs
                  </p>
                </div>
                <StudentAttendanceCalendar
                  attendances={attendances}
                  holidays={data.holidays || []}
                  admissionDate={student.admissionDate}
                  trackingStartDate={student.trackingStartDate}
                  todayIST={todayIST}
                />
              </div>
            )}

            {/* TAB 5: CERTIFICATE & ACCOUNT */}
            {activeTab === "certificate" && (
              <div className="space-y-5">
                <div className="print:hidden">
                  <h1 className="font-heading font-bold text-xl sm:text-2xl tracking-tight text-[#0f172a]">
                    Certificate & Account
                  </h1>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Your verified course credential and private login settings
                  </p>
                </div>

                {/* Digital Student ID Card (with Local QR) */}
                <section className="bg-white rounded-2xl border border-[#e5e9f0] p-5 sm:p-6">
                  <div className="mb-4 print:hidden">
                    <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                      Digital Student ID Card
                    </h2>
                    <p className="text-xs text-[#64748b] mt-0.5">
                      Show or print your verified SRS student card. Phone number stays private.
                    </p>
                  </div>
                  <StudentIdCard
                    fullName={student.fullName}
                    rollNo={student.rollNo}
                    courseName={student.courseName}
                    batchTiming={student.batchTiming}
                    admissionDate={student.admissionDate}
                    status={student.status}
                    certId={certificate?.certId}
                  />
                </section>

                {/* Official Certificate */}
                <section className="bg-white rounded-2xl border border-[#e5e9f0] p-5 sm:p-6">
                  <h2 className="font-heading font-bold text-sm text-[#0f172a] mb-4 print:hidden">
                    Official Certificate
                  </h2>

                  {certificate ? (
                    <PrintableCertificate
                      certificate={{
                        ...certificate,
                        rollNo: student.rollNo,
                      }}
                    />
                  ) : (
                    <div className="py-10 px-6 text-center bg-[#f8fafc] rounded-xl border border-dashed border-[#cbd5e1]">
                      <Award className="w-10 h-10 text-[#2563eb] mx-auto mb-2.5" />
                      <h3 className="font-heading font-bold text-sm text-[#0f172a]">
                        Certificate not issued yet
                      </h3>
                      <p className="text-xs text-[#64748b] max-w-md mx-auto mt-1 leading-relaxed">
                        Once you complete <strong>{student.courseName}</strong> and the institute issues your certificate, it will unlock here automatically.
                      </p>
                    </div>
                  )}
                </section>

                {/* Compact Profile Summary */}
                <section className="bg-white rounded-2xl border border-[#e5e9f0] p-5 sm:p-6 print:hidden">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-[#eff6ff] text-[#2563eb] flex items-center justify-center flex-shrink-0">
                      <User className="w-[18px] h-[18px]" />
                    </div>
                    <div>
                      <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                        Student Profile
                      </h2>
                      <p className="text-xs text-[#64748b]">
                        Registered phone: <strong className="tabular-nums">{student.phone}</strong>
                      </p>
                    </div>
                  </div>
                  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#f8fafc] border border-[#e5e9f0]">
                      <dt className="text-[#64748b]">Full Name</dt>
                      <dd className="font-semibold text-[#0f172a] mt-0.5 truncate">
                        {student.fullName}
                      </dd>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f8fafc] border border-[#e5e9f0]">
                      <dt className="text-[#64748b]">Roll No</dt>
                      <dd className="font-semibold text-[#0f172a] tabular-nums mt-0.5">
                        {student.rollNo}
                      </dd>
                    </div>
                    <div className="p-3 rounded-xl bg-[#f8fafc] border border-[#e5e9f0] col-span-2 sm:col-span-1">
                      <dt className="text-[#64748b]">Course</dt>
                      <dd className="font-semibold text-[#0f172a] mt-0.5 truncate">
                        {student.courseName}
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* Quick Help & Institute Contact */}
                <section className="bg-white rounded-2xl border border-[#e5e9f0] p-5 sm:p-6 print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                      Need Help or Doubt Support?
                    </h2>
                    <p className="text-xs text-[#64748b] mt-0.5">
                      Reach SRS Computer Institute office directly (Mon–Sat · 8 AM – 7 PM).
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                    <a
                      href="tel:+919057683380"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] text-xs font-bold text-[#0f172a]"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#2563eb]" />
                      <span>Call Office</span>
                    </a>
                    <a
                      href={`https://wa.me/919057683380?text=${encodeURIComponent(
                        `Namaste Sir, main ${student.fullName} (${student.rollNo} - ${student.courseName}) hu.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </section>

                {/* Password Security */}
                <section className="bg-white rounded-2xl border border-[#e5e9f0] p-5 sm:p-6 print:hidden">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-[#f1f5f9] text-[#0f172a] flex items-center justify-center flex-shrink-0">
                      <ShieldCheck className="w-[18px] h-[18px]" />
                    </div>
                    <div>
                      <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                        Security & Password
                      </h2>
                      <p className="text-xs text-[#64748b]">
                        Updating your password signs out other devices.
                      </p>
                    </div>
                  </div>

                  {passMsg.type === "error" && (
                    <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                      {passMsg.text}
                    </div>
                  )}
                  {passMsg.type === "success" && (
                    <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                      {passMsg.text}
                    </div>
                  )}

                  <form
                    onSubmit={handleChangePassword}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
                  >
                    <div>
                      <label
                        htmlFor="currentPass"
                        className="block text-xs font-semibold text-[#334155] mb-1.5"
                      >
                        Current password
                      </label>
                      <input
                        id="currentPass"
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Current password"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-[#e5e9f0] text-xs text-[#0f172a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 focus:border-[#2563eb]"
                        disabled={changingPass}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="newPass"
                        className="block text-xs font-semibold text-[#334155] mb-1.5"
                      >
                        New password (6+ chars)
                      </label>
                      <input
                        id="newPass"
                        type="password"
                        required
                        minLength={6}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-[#e5e9f0] text-xs text-[#0f172a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563eb]/30 focus:border-[#2563eb]"
                        disabled={changingPass}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={changingPass}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
                    >
                      {changingPass ? "Updating..." : "Update password"}
                    </button>
                  </form>
                </section>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Native-Style Floating Bottom Dock */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 px-3 pb-3 pt-1 pointer-events-none print:hidden">
        <nav
          aria-label="Student App Bottom Navigation"
          className="pointer-events-auto bg-white/95 backdrop-blur-md border border-[#e5e9f0] rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.12)] grid grid-cols-5 p-1"
        >
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-xl gap-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#eff6ff] text-[#2563eb]"
                    : "text-[#64748b] hover:text-[#0f172a]"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
