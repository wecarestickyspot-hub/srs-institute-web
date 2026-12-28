"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarOff,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  KeyRound,
  LogOut,
  MapPin,
  Paperclip,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
  XCircle,
} from "lucide-react";
import { PwaInstallPrompt } from "@/components/PwaManager";
import PushAlertsCard from "@/components/PushAlertsCard";
import StudentAttendanceCalendar, {
  StudentHolidayRecord,
} from "@/components/StudentAttendanceCalendar";
import PrintableCertificate, { CertificateDetails } from "@/components/PrintableCertificate";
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
  certificate: CertificateDetails | null;
}

export default function StudentPortalPage() {
  const router = useRouter();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "home" | "notes" | "projects" | "attendance" | "certificate"
  >("home");

  // Notes Category Filter & Search
  const [selectedNoteCategory, setSelectedNoteCategory] = useState<string>("ALL");
  const [noteSearch, setNoteSearch] = useState<string>("");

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
      // handled via null data state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function initialLoad() {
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
        // handled via null data state
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    initialLoad();
    return () => {
      ignore = true;
    };
  }, [router]);

  const handleMarkAttendance = async () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setAttendanceMsg({
        type: "error",
        text: "GPS Location is not supported in this browser. Please ask your faculty to mark attendance.",
      });
      return;
    }

    setMarkingAttendance(true);
    setAttendanceMsg({ type: "idle", text: "" });

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 12000,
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
      const result = await res.json();
      if (result.success) {
        setAttendanceMsg({ type: "success", text: result.message });
        await loadStudentData();
      } else {
        setAttendanceMsg({
          type: "error",
          text: result.message || "Could not verify campus location.",
        });
      }
    } catch (err: unknown) {
      let msg = "Unable to verify location. Please allow GPS Location permission and try again.";
      if (err && typeof err === "object" && "code" in err) {
        const code = Number((err as { code: number }).code);
        if (code === 1) {
          msg =
            "Location permission denied. Please allow Location access in your browser site settings for SRS Student App.";
        } else if (code === 3) {
          msg = "GPS signal timed out. Move near a window or turn on phone Location (High Accuracy) and retry.";
        }
      }
      setAttendanceMsg({ type: "error", text: msg });
    } finally {
      setMarkingAttendance(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim().length < 6) {
      setPassMsg({ type: "error", text: "New password must be at least 6 characters." });
      return;
    }
    setChangingPass(true);
    setPassMsg({ type: "idle", text: "" });

    try {
      const res = await fetch("/api/student/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const result = await res.json();
      if (result.success) {
        setPassMsg({ type: "success", text: result.message });
        setCurrentPassword("");
        setNewPassword("");
        await loadStudentData();
      } else {
        setPassMsg({ type: "error", text: result.message || "Failed to update password." });
      }
    } catch {
      setPassMsg({ type: "error", text: "Network error." });
    } finally {
      setChangingPass(false);
    }
  };

  const handleSubmitProject = async (e: React.FormEvent, projectId: string) => {
    e.preventDefault();
    if (!data) return;
    setSubmittingProjId(projectId);
    setProjFeedback({ type: "idle", text: "" });
    try {
      let attachmentId: string | undefined;
      let attachmentName: string | undefined;
      const chosenFile = subFiles[projectId];
      if (chosenFile) {
        const fd = new FormData();
        fd.append("file", chosenFile);
        fd.append("courseSlug", data.student.courseSlug);
        const upRes = await fetch("/api/files/upload", { method: "POST", body: fd });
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
        setProjFeedback({ type: "error", text: json.message || "Submission failed." });
      }
    } catch (err: unknown) {
      setProjFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not submit project.",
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
      <div className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-[#c59b27] border-t-transparent animate-spin" />
        <p className="text-xs font-bold text-[#64748b] uppercase tracking-wider">
          Loading Private Student App...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center p-4 text-center">
        <p className="text-sm font-bold text-[#0a1128] mb-3">
          Unable to load your student profile.
        </p>
        <button
          type="button"
          onClick={() => router.push("/student/login")}
          className="btn-primary text-xs"
        >
          Go to Student Login
        </button>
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

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col pb-20 md:pb-10">
      {/* Top App Header */}
      <header className="bg-[#0a1128] text-white sticky top-0 z-40 border-b border-white/10 print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#c59b27] flex-shrink-0">
              <Image
                src="/logo.jpg"
                alt="SRS Student App"
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-extrabold text-sm sm:text-base text-white truncate">
                {student.fullName}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-[#dfb743] font-mono font-bold">
                <span>{student.rollNo}</span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-sans uppercase ${
                    student.status === "COMPLETED"
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                      : "bg-[#c59b27]/20 text-[#dfb743] border border-[#c59b27]/30"
                  }`}
                >
                  {student.status}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-red-600 text-xs font-bold text-white transition-colors cursor-pointer flex-shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>

        {/* Desktop Sub-Nav Tabs */}
        <div className="hidden md:block bg-[#131d3b] border-t border-white/10">
          <div className="max-w-5xl mx-auto px-6 flex items-center gap-1 overflow-x-auto">
            {[
              { id: "home" as const, label: "Home & Attendance", icon: BookOpen },
              { id: "notes" as const, label: `Daily Notes (${dailyNotes.length})`, icon: FileText },
              { id: "projects" as const, label: `Projects (${projects.length})`, icon: FolderGit2 },
              { id: "attendance" as const, label: "Attendance Log", icon: CalendarCheck },
              { id: "certificate" as const, label: "Certificate & Account", icon: Award },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#c59b27] text-[#dfb743]"
                      : "border-transparent text-[#cbd5e1] hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6">
        <PwaInstallPrompt />
        <PushAlertsCard />

        {student.mustChangePassword && activeTab !== "certificate" && (
          <div className="p-4 rounded-2xl bg-[#fcf9f0] border border-[#c59b27]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <div className="flex items-center gap-2.5 text-xs text-[#0a1128]">
              <KeyRound className="w-4 h-4 text-[#8c6a0f] flex-shrink-0" />
              <span>
                You are using an admin-assigned password. Update it anytime for extra privacy.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("certificate")}
              className="text-xs font-bold text-[#8c6a0f] underline underline-offset-2 text-left sm:text-right cursor-pointer"
            >
              Change Password →
            </button>
          </div>
        )}

        {/* TAB 1: HOME, DAILY ATTENDANCE & COURSE DETAILS */}
        {activeTab === "home" && (
          <div className="space-y-6">
            {announcements.length > 0 && (
              <div className="p-4 rounded-2xl bg-[#0a1128] text-white border border-[#c59b27]/40 flex items-start gap-3">
                <Bell className="w-4 h-4 text-[#dfb743] flex-shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <span className="font-bold text-[#dfb743] uppercase tracking-wider block">
                    Latest Class Update ({announcements[0].authorName})
                  </span>
                  <p className="text-[#f8fafc]">{announcements[0].message}</p>
                </div>
              </div>
            )}

            {/* Daily Attendance Card */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#c59b27]/30 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#b8860b] via-[#c59b27] to-[#dfb743]" />

              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8c6a0f]">
                    Daily Classroom Check-In · {todayIST}
                  </span>
                  <h1 className="font-heading font-extrabold text-xl sm:text-2xl text-[#0a1128] mt-0.5">
                    Mark Today&apos;s Attendance
                  </h1>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-[#faf9f6] border border-[#e2e8f0] text-xs font-bold text-[#0a1128]">
                  Attendance: <span className="text-[#15803d]">{attendanceStats.attendancePercent}%</span>
                </div>
              </div>

              {attendanceStats.todayMarked && attendanceStats.todayRecord ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-emerald-950">
                        Attendance Marked: {attendanceStats.todayRecord.status}
                      </p>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        Verified via{" "}
                        {attendanceStats.todayRecord.markedBy === "ADMIN"
                          ? "Institute Admin"
                          : attendanceStats.todayRecord.markedBy === "TEACHER"
                          ? "Faculty Teacher"
                          : attendanceStats.todayRecord.markedBy === "STUDENT_GPS"
                          ? "Campus GPS Check-In"
                          : "Classroom Check-In"}{" "}
                        at{" "}
                        {new Date(attendanceStats.todayRecord.markedAt).toLocaleTimeString(
                          "en-IN",
                          { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }
                        )}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white text-emerald-700 border border-emerald-200 self-start sm:self-center">
                    Recorded for {todayIST}
                  </span>
                </div>
              ) : data.todayHoliday ? (
                <div
                  className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    data.todayHoliday.scope === "ALL"
                      ? "bg-gradient-to-r from-sky-50 to-blue-50 border-sky-200"
                      : "bg-gradient-to-r from-amber-50 to-[#fcf9f0] border-amber-200"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                        data.todayHoliday.scope === "ALL"
                          ? "bg-sky-600 text-white"
                          : "bg-amber-500 text-white"
                      }`}
                    >
                      <CalendarOff className="w-5 h-5" />
                    </div>
                    <div>
                      <p
                        className={`font-extrabold text-sm ${
                          data.todayHoliday.scope === "ALL" ? "text-sky-950" : "text-amber-950"
                        }`}
                      >
                        {data.todayHoliday.scope === "ALL"
                          ? "Institute Holiday Today"
                          : "Class Off Today"}
                      </p>
                      <p
                        className={`text-xs mt-0.5 ${
                          data.todayHoliday.scope === "ALL" ? "text-sky-800" : "text-amber-800"
                        }`}
                      >
                        {data.todayHoliday.reason} · No absent will be counted for {todayIST}.
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-white border self-start sm:self-center ${
                      data.todayHoliday.scope === "ALL"
                        ? "text-sky-700 border-sky-200"
                        : "text-amber-700 border-amber-200"
                    }`}
                  >
                    {data.todayHoliday.scope === "ALL" ? "HOLIDAY" : "CLASS OFF"}
                  </span>
                </div>
              ) : student.status !== "ACTIVE" ? (
                <div className="p-5 rounded-2xl bg-[#f8fafc] border border-[#e2e8f0] text-xs text-[#475569]">
                  Your course is marked <strong>{student.status}</strong>. Daily attendance check-in is closed. View your certificate in the Certificate tab!
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#c59b27] flex-shrink-0 mt-0.5" />
                    <div className="text-xs sm:text-sm text-[#475569] space-y-1">
                      <p className="font-bold text-[#0a1128]">
                        {data.campusAttendance?.scheduleOpen
                          ? `Automatic Campus Check-In Open (within ${data.campusAttendance.radiusMeters}m of SRS Sikar Campus)`
                          : data.campusAttendance?.scheduleReason ||
                            "Campus check-in runs automatically during coaching hours."}
                      </p>
                      <p className="text-[11px] text-[#64748b]">
                        No PIN required — tap the button below inside SRS Computer Institute to automatically verify your campus presence via GPS.
                      </p>
                    </div>
                  </div>

                  {attendanceMsg.type === "error" && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                      <XCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{attendanceMsg.text}</span>
                    </div>
                  )}
                  {attendanceMsg.type === "success" && (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                      <span>{attendanceMsg.text}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleMarkAttendance}
                    disabled={markingAttendance || data.campusAttendance?.scheduleOpen === false}
                    className="btn-primary w-full sm:w-auto py-3.5 px-7 font-bold text-xs uppercase tracking-wider justify-center disabled:opacity-50"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>
                      {markingAttendance
                        ? "Checking Campus GPS..."
                        : "Tap to Mark Present (Campus GPS)"}
                    </span>
                  </button>
                </div>
              )}

              {/* Mini Metrics Row */}
              <div className="grid grid-cols-3 gap-3 pt-6 mt-6 border-t border-[#f1f5f9]">
                <div className="p-3 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] text-center">
                  <span className="text-xl sm:text-2xl font-extrabold text-[#15803d]">
                    {attendanceStats.presentDays}
                  </span>
                  <span className="block text-[10px] sm:text-xs font-bold uppercase text-[#64748b] mt-0.5">
                    Days Present
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-center">
                  <span className="text-xl sm:text-2xl font-extrabold text-red-700">
                    {attendanceStats.absentDays}
                  </span>
                  <span className="block text-[10px] sm:text-xs font-bold uppercase text-red-700 mt-0.5">
                    Days Absent
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] text-center">
                  <span className="text-xl sm:text-2xl font-extrabold text-[#8c6a0f]">
                    {attendanceStats.attendancePercent}%
                  </span>
                  <span className="block text-[10px] sm:text-xs font-bold uppercase text-[#64748b] mt-0.5">
                    Attendance
                  </span>
                </div>
              </div>
            </section>

            {/* Enrolled Course Details Card */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#f1f5f9]">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8c6a0f]">
                    Enrolled Training Program
                  </span>
                  <h2 className="font-heading font-extrabold text-xl text-[#0a1128] mt-0.5">
                    {student.courseName}
                  </h2>
                </div>
                {student.courseSlug !== "custom" && (
                  <Link
                    href={`/courses/${student.courseSlug}`}
                    target="_blank"
                    className="text-xs font-bold text-[#8c6a0f] hover:underline"
                  >
                    View Course Overview →
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
                  <span className="text-[#64748b] font-semibold block">Batch Timing</span>
                  <span className="font-bold text-[#0a1128] flex items-center gap-1.5 mt-1">
                    <Clock className="w-3.5 h-3.5 text-[#c59b27]" />
                    {student.batchTiming}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
                  <span className="text-[#64748b] font-semibold block">Faculty Mentor</span>
                  <span className="font-bold text-[#8c6a0f] block mt-1">
                    {student.assignedTeacher ? student.assignedTeacher.name : "SRS Faculty Team"}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
                  <span className="text-[#64748b] font-semibold block">Admission Date</span>
                  <span className="font-bold text-[#0a1128] block mt-1">
                    {student.admissionDate}
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
                  <span className="text-[#64748b] font-semibold block">Duration & Level</span>
                  <span className="font-bold text-[#0a1128] block mt-1">
                    {courseDetails ? `${courseDetails.duration} · ${courseDetails.level}` : "Practical Lab Training"}
                  </span>
                </div>
              </div>

              {courseDetails && (
                <>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569] mb-2.5">
                      Tools & Software Covered
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {courseDetails.tools.map((tool) => (
                        <span
                          key={tool}
                          className="text-xs font-semibold px-3 py-1 rounded-full bg-[#fcf9f0] text-[#8c6a0f] border border-[#c59b27]/30"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#475569] mb-3">
                      Your Course Syllabus Modules
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {courseDetails.syllabus.map((mod, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]"
                        >
                          <p className="font-bold text-xs text-[#0a1128] mb-2">{mod.module}</p>
                          <ul className="space-y-1 text-xs text-[#475569]">
                            {mod.topics.map((t, tIdx) => (
                              <li key={tIdx} className="flex items-start gap-1.5">
                                <Sparkles className="w-3 h-3 text-[#c59b27] flex-shrink-0 mt-0.5" />
                                <span>{t}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: DAILY CLASS NOTES (ONLY STUDENT'S ENROLLED COURSE) */}
        {activeTab === "notes" && (() => {
          const categoryCounts = new Map<string, number>();
          for (const note of dailyNotes) {
            const cat = (note.category || note.topic || "General").trim() || "General";
            categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
          }
          const categoryList = Array.from(categoryCounts.entries()).sort((a, b) =>
            a[0].localeCompare(b[0])
          );
          const q = noteSearch.trim().toLowerCase();
          const filteredNotes = dailyNotes.filter((note) => {
            const cat = (note.category || note.topic || "General").trim() || "General";
            if (selectedNoteCategory !== "ALL" && cat !== selectedNoteCategory) {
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
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8c6a0f]">
                    Study Material · {student.courseName}
                  </span>
                  <h2 className="font-heading font-extrabold text-xl text-[#0a1128] mt-0.5">
                    Daily Class Notes & Downloads
                  </h2>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Category-wise notes (.MD, .TXT, .PDF, code & practice files) for your course ({dailyNotes.length} total).
                  </p>
                </div>
                {dailyNotes.length > 0 && (
                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-[#94a3b8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={noteSearch}
                      onChange={(e) => setNoteSearch(e.target.value)}
                      placeholder="Search Python, NumPy, file..."
                      className="form-input text-xs pl-8 pr-7 py-2"
                    />
                    {noteSearch && (
                      <button
                        type="button"
                        onClick={() => setNoteSearch("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#0a1128]"
                        aria-label="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {categoryList.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedNoteCategory("ALL")}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                      selectedNoteCategory === "ALL"
                        ? "bg-[#0a1128] text-white border-[#0a1128]"
                        : "bg-[#faf9f6] text-[#475569] border-[#e2e8f0] hover:border-[#c59b27]/50"
                    }`}
                  >
                    All ({dailyNotes.length})
                  </button>
                  {categoryList.map(([cat, count]) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedNoteCategory(cat)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                        selectedNoteCategory === cat
                          ? "bg-[#c59b27] text-white border-[#c59b27]"
                          : "bg-white text-[#0a1128] border-[#e2e8f0] hover:border-[#c59b27]/60"
                      }`}
                    >
                      <Tag className="w-3 h-3" />
                      <span>{cat}</span>
                      <span className="opacity-75">({count})</span>
                    </button>
                  ))}
                </div>
              )}

              {dailyNotes.length === 0 ? (
                <div className="py-12 text-center bg-[#faf9f6] rounded-2xl border border-dashed border-[#cbd5e1]">
                  <FileText className="w-10 h-10 text-[#94a3b8] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#0a1128]">No daily notes uploaded yet</p>
                  <p className="text-xs text-[#64748b] mt-1">
                    Your teacher or admin will upload daily .MD, .TXT, PDF & practice sheets here.
                  </p>
                </div>
              ) : filteredNotes.length === 0 ? (
                <div className="py-10 text-center bg-[#faf9f6] rounded-2xl border border-dashed border-[#cbd5e1]">
                  <p className="text-sm font-bold text-[#0a1128]">No notes match this filter</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedNoteCategory("ALL");
                      setNoteSearch("");
                    }}
                    className="mt-2 text-xs font-bold text-[#8c6a0f] underline cursor-pointer"
                  >
                    Show all notes
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredNotes.map((note) => {
                    const cat = (note.category || note.topic || "General").trim() || "General";
                    const files = normalizeNoteAttachments(note);
                    return (
                      <div
                        key={note.id}
                        className="p-4 sm:p-5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-bold text-[#8c6a0f] bg-[#fcf9f0] px-2.5 py-0.5 rounded border border-[#c59b27]/30">
                                {note.noteDate}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#0a1128]/5 text-[#0a1128] border border-[#0a1128]/15">
                                <Tag className="w-3 h-3 text-[#c59b27]" />
                                {cat}
                              </span>
                              <span className="text-[11px] text-[#64748b]">
                                By {note.uploaderName}
                              </span>
                            </div>
                            <h3 className="font-bold text-sm sm:text-base text-[#0a1128]">
                              {note.title}
                            </h3>
                            {note.description && (
                              <p className="text-xs text-[#475569] leading-relaxed">
                                {note.description}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                            {files.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDownloadAll(files)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#c59b27] hover:bg-[#b0881f] text-white text-[11px] font-bold cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download All ({files.length})</span>
                              </button>
                            )}
                            {note.externalUrl && (
                              <a
                                href={note.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#cbd5e1] bg-white text-[11px] font-bold text-[#0a1128]"
                              >
                                <ExternalLink className="w-3.5 h-3.5 text-[#c59b27]" />
                                <span>Open Link</span>
                              </a>
                            )}
                          </div>
                        </div>

                        {files.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                            {files.map((f) => {
                              const badge = getFileBadge(f.fileName);
                              const sizeLabel = formatFileSize(f.fileSize);
                              return (
                                <a
                                  key={f.fileId}
                                  href={`/api/files/${f.fileId}`}
                                  download={f.fileName}
                                  className="group flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-white border border-[#e2e8f0] hover:border-[#0a1128]/40 transition"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span
                                      className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold font-mono flex-shrink-0 ${badge.className}`}
                                    >
                                      {badge.ext}
                                    </span>
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-[#0a1128] truncate">
                                        {f.fileName}
                                      </p>
                                      {sizeLabel && (
                                        <p className="text-[10px] text-[#64748b]">{sizeLabel}</p>
                                      )}
                                    </div>
                                  </div>
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0a1128] group-hover:bg-[#1e293b] text-white text-[10px] font-bold flex-shrink-0">
                                    <Download className="w-3 h-3 text-[#dfb743]" />
                                    <span className="hidden xs:inline">Save</span>
                                  </span>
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
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })()}

        {/* TAB 3: COURSE PROJECTS & SUBMISSIONS */}
        {activeTab === "projects" && (
          <section className="space-y-5">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8c6a0f]">
                Practical Assignments · {student.courseName}
              </span>
              <h2 className="font-heading font-extrabold text-xl text-[#0a1128] mt-0.5">
                My Course Projects
              </h2>
              <p className="text-xs text-[#64748b] mt-0.5">
                Complete your assigned course projects and submit your work for faculty review.
              </p>

              {projFeedback.type !== "idle" && (
                <div
                  className={`mt-4 p-3.5 rounded-xl text-xs font-semibold ${
                    projFeedback.type === "success"
                      ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                      : "bg-red-50 border border-red-200 text-red-700"
                  }`}
                >
                  {projFeedback.text}
                </div>
              )}
            </div>

            {projects.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-[#cbd5e1]">
                <FolderGit2 className="w-10 h-10 text-[#94a3b8] mx-auto mb-2" />
                <p className="text-sm font-bold text-[#0a1128]">No projects assigned yet</p>
                <p className="text-xs text-[#64748b] mt-1">
                  Projects assigned by your faculty for {student.courseName} will appear here.
                </p>
              </div>
            ) : (
              projects.map((proj) => {
                const sub = proj.mySubmission;
                return (
                  <div
                    key={proj.id}
                    className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm space-y-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#fcf9f0] text-[#8c6a0f] border border-[#c59b27]/30">
                            Assigned by {proj.teacherName}
                          </span>
                          {proj.dueDate && (
                            <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                              Due: {proj.dueDate}
                            </span>
                          )}
                        </div>
                        <h3 className="font-heading font-extrabold text-lg text-[#0a1128]">
                          {proj.title}
                        </h3>
                      </div>

                      {sub && (
                        <span
                          className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full ${
                            sub.status === "APPROVED"
                              ? "bg-emerald-100 text-emerald-800"
                              : sub.status === "NEEDS_REVISION"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {sub.status}
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-[#475569] whitespace-pre-line leading-relaxed">
                      {proj.description}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {proj.attachmentId && (
                        <a
                          href={`/api/files/${proj.attachmentId}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0a1128] text-white text-xs font-bold"
                        >
                          <Download className="w-3.5 h-3.5 text-[#dfb743]" />
                          <span>{proj.attachmentName || "Download Project Files"}</span>
                        </a>
                      )}
                      {proj.externalUrl && (
                        <a
                          href={proj.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#cbd5e1] text-xs font-bold text-[#0a1128]"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-[#c59b27]" />
                          <span>Open Project Resource</span>
                        </a>
                      )}
                    </div>

                    {sub?.teacherFeedback && (
                      <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                        <strong className="block text-[11px] uppercase text-emerald-800 mb-0.5">
                          Faculty Feedback:
                        </strong>
                        <span>{sub.teacherFeedback}</span>
                      </div>
                    )}

                    {/* Submit / Update Work Form */}
                    <form
                      onSubmit={(e) => handleSubmitProject(e, proj.id)}
                      className="p-4 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] space-y-3"
                    >
                      <p className="text-xs font-bold text-[#0a1128]">
                        {sub ? "Update My Project Submission" : "Submit Completed Project"}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="url"
                          value={subLinks[proj.id] ?? sub?.submissionLink ?? ""}
                          onChange={(e) =>
                            setSubLinks({ ...subLinks, [proj.id]: e.target.value })
                          }
                          placeholder="Paste GitHub / Google Drive link (optional)"
                          className="form-input text-xs"
                        />
                        <input
                          type="file"
                          onChange={(e) =>
                            setSubFiles({
                              ...subFiles,
                              [proj.id]: e.target.files?.[0] || null,
                            })
                          }
                          className="form-input text-[11px] py-1.5"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          type="text"
                          value={subNotes[proj.id] ?? sub?.studentNote ?? ""}
                          onChange={(e) =>
                            setSubNotes({ ...subNotes, [proj.id]: e.target.value })
                          }
                          placeholder="Add notes about what you built..."
                          className="form-input text-xs flex-grow"
                        />
                        <button
                          type="submit"
                          disabled={submittingProjId === proj.id}
                          className="btn-primary py-2.5 px-5 text-xs uppercase tracking-wider justify-center flex-shrink-0"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {submittingProjId === proj.id
                              ? "Submitting..."
                              : sub
                              ? "Resubmit Work"
                              : "Submit Project"}
                          </span>
                        </button>
                      </div>
                    </form>
                  </div>
                );
              })
            )}
          </section>
        )}

        {/* TAB 4: MONTHLY ATTENDANCE CALENDAR & ABSENT DATES */}
        {activeTab === "attendance" && (
          <StudentAttendanceCalendar
            attendances={attendances}
            holidays={data.holidays || []}
            admissionDate={student.admissionDate}
            trackingStartDate={student.trackingStartDate}
            todayIST={todayIST}
          />
        )}

        {/* TAB 3: CERTIFICATE & SECURITY SETTINGS */}
        {activeTab === "certificate" && (
          <div className="space-y-6">
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm">
              <div className="mb-5 print:hidden">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8c6a0f]">
                  Course Completion Credential
                </span>
                <h2 className="font-heading font-extrabold text-xl text-[#0a1128] mt-0.5">
                  My Official Certificate
                </h2>
              </div>

              {certificate ? (
                <PrintableCertificate
                  certificate={{
                    ...certificate,
                    rollNo: student.rollNo,
                  }}
                />
              ) : (
                <div className="py-10 px-6 text-center bg-[#faf9f6] rounded-2xl border border-dashed border-[#cbd5e1]">
                  <Award className="w-12 h-12 text-[#c59b27] mx-auto mb-3" />
                  <h3 className="font-heading font-bold text-base text-[#0a1128]">
                    Certificate Not Issued Yet
                  </h3>
                  <p className="text-xs text-[#64748b] max-w-md mx-auto mt-1.5 leading-relaxed">
                    Your certificate for <strong>{student.courseName}</strong> is currently in progress. As soon as your course completes and Admin generates your certificate, it will unlock here automatically.
                  </p>
                </div>
              )}
            </section>

            {/* Change Password Card */}
            <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm print:hidden">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#fcf9f0] border border-[#c59b27]/30 text-[#8c6a0f] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                    Account Security & Password
                  </h2>
                  <p className="text-xs text-[#64748b]">
                    Registered Phone: <strong>{student.phone}</strong> · Updating password logs out other devices.
                  </p>
                </div>
              </div>

              {passMsg.type === "error" && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {passMsg.text}
                </div>
              )}
              {passMsg.type === "success" && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  {passMsg.text}
                </div>
              )}

              <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label
                    htmlFor="currentPass"
                    className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    Current Password
                  </label>
                  <input
                    id="currentPass"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="form-input"
                    disabled={changingPass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="newPass"
                    className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5"
                  >
                    New Password (6+ chars)
                  </label>
                  <input
                    id="newPass"
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="form-input"
                    disabled={changingPass}
                  />
                </div>
                <button
                  type="submit"
                  disabled={changingPass}
                  className="btn-primary py-3 justify-center text-xs uppercase tracking-wider"
                >
                  {changingPass ? "Updating..." : "Update Password"}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>

      {/* Mobile PWA Bottom Navigation Bar */}
      <nav
        aria-label="Student App Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-[#e2e8f0] shadow-[0_-4px_20px_rgba(15,23,42,0.08)] grid grid-cols-5 print:hidden"
      >
        {[
          { id: "home" as const, label: "Home", icon: BookOpen },
          { id: "notes" as const, label: "Notes", icon: FileText },
          { id: "projects" as const, label: "Projects", icon: FolderGit2 },
          { id: "attendance" as const, label: "Attendance", icon: CalendarCheck },
          { id: "certificate" as const, label: "Cert & ID", icon: Award },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center py-2.5 gap-1 text-[10px] font-bold transition-colors cursor-pointer ${
                isActive ? "text-[#c59b27] bg-[#fcf9f0]" : "text-[#64748b]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
