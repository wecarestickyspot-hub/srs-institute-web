"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import HolidayManagerCard, {
  ManagedHolidayItem,
} from "@/components/HolidayManagerCard";
import TeacherSyllabusTracker, {
  CourseModuleProgressItem,
} from "@/components/TeacherSyllabusTracker";
import {
  Bell,
  BookOpen,
  CalendarOff,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
  XCircle,
} from "lucide-react";
import {
  CUSTOM_NOTE_CATEGORY,
  formatFileSize,
  getFileBadge,
  getNoteCategoryPresets,
  NOTE_FILE_ACCEPT,
  normalizeNoteAttachments,
  NoteAttachmentItem,
} from "@/lib/note-categories";

interface CourseOption {
  slug: string;
  name: string;
}

interface TeacherStudent {
  id: string;
  rollNo: string;
  fullName: string;
  phone: string;
  courseSlug: string;
  courseName: string;
  batchTiming: string;
  admissionDate: string;
  status: string;
  certId: string | null;
  presentCount: number;
  markedCount: number;
  attendancePercent: number;
  todayStatus: string | null;
}

interface SubmissionItem {
  id: string;
  submissionLink: string | null;
  attachmentId: string | null;
  attachmentName: string | null;
  studentNote: string | null;
  status: string;
  teacherFeedback: string | null;
  submittedAt: string;
  student: {
    id: string;
    rollNo: string;
    fullName: string;
    courseName: string;
    batchTiming: string;
  };
}

interface ProjectItem {
  id: string;
  title: string;
  description: string;
  courseSlug: string;
  courseName: string;
  dueDate: string | null;
  attachmentId: string | null;
  attachmentName: string | null;
  externalUrl: string | null;
  teacherId: string | null;
  teacherName: string;
  createdAt: string;
  submissions: SubmissionItem[];
}

interface NoteItem {
  id: string;
  title: string;
  topic: string | null;
  category: string | null;
  description: string | null;
  noteDate: string;
  courseSlug: string;
  courseName: string;
  attachmentId: string | null;
  attachmentName: string | null;
  attachments?: NoteAttachmentItem[];
  externalUrl: string | null;
  uploadedById: string;
  uploaderName: string;
}

interface AnnouncementItem {
  id: string;
  courseSlug: string;
  courseName: string;
  message: string;
  authorName: string;
  createdAt: string;
}

interface TeacherPortalData {
  todayIST: string;
  teacher: {
    id: string;
    name: string;
    phone: string;
    designation: string;
    assignedCourses: CourseOption[];
  };
  campusAttendance?: {
    isEnabled: boolean;
    scheduleOpen: boolean;
    scheduleReason: string;
    radiusMeters: number;
  };
  students: TeacherStudent[];
  holidays?: ManagedHolidayItem[];
  projects: ProjectItem[];
  notes: NoteItem[];
  announcements: AnnouncementItem[];
  moduleProgress?: CourseModuleProgressItem[];
}

function getInitials(name: string): string {
  const parts = (name || "T").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function toWhatsAppLink(phone: string, studentName: string, courseName: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  const full = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(
    `Namaste ${studentName}, SRS Computer Institute (${courseName}) ki taraf se update:`
  );
  return `https://wa.me/${full}?text=${text}`;
}

export default function TeacherPortalPage() {
  const router = useRouter();
  const [data, setData] = useState<TeacherPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "students" | "projects" | "notes" | "holidays" | "notices"
  >("students");
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: "idle" | "success" | "error";
    text: string;
  }>({ type: "idle", text: "" });

  // Student filters & bulk register controls
  const [studentSearch, setStudentSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [batchFilter, setBatchFilter] = useState("ALL");
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [exportMonth, setExportMonth] = useState(() =>
    new Date().toISOString().slice(0, 7)
  );
  const [bulkMarking, setBulkMarking] = useState(false);

  // Project Form
  const [projForm, setProjForm] = useState({
    courseSlug: "",
    title: "",
    description: "",
    dueDate: "",
    externalUrl: "",
  });
  const [projFile, setProjFile] = useState<File | null>(null);
  const [savingProj, setSavingProj] = useState(false);

  // Submission Review feedback inputs
  const [reviewFeedbackMap, setReviewFeedbackMap] = useState<
    Record<string, string>
  >({});

  // Daily Notes Form
  const [noteForm, setNoteForm] = useState({
    courseSlug: "",
    title: "",
    topic: "",
    category: "",
    customCategory: "",
    description: "",
    noteDate: "",
    externalUrl: "",
  });
  const [noteFiles, setNoteFiles] = useState<File[]>([]);
  const [noteCategoryFilter, setNoteCategoryFilter] = useState<string>("ALL");
  const [noteSearch, setNoteSearch] = useState<string>("");
  const [confirmDeleteNoteId, setConfirmDeleteNoteId] = useState<string | null>(null);
  const [confirmDeleteProjId, setConfirmDeleteProjId] = useState<string | null>(null);
  const [savingNote, setSavingNote] = useState(false);

  // Announcement & Password
  const [noticeForm, setNoticeForm] = useState({ courseSlug: "", message: "" });
  const [savingNotice, setSavingNotice] = useState(false);
  const [passForm, setPassForm] = useState({
    currentPassword: "",
    newPassword: "",
  });

  const refreshData = async () => {
    try {
      const res = await fetch("/api/teacher/me", { cache: "no-store" });
      if (res.status === 401) {
        router.push("/teacher/login");
        return;
      }
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch {
      // handled cleanly
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function init() {
      try {
        const res = await fetch("/api/teacher/me", { cache: "no-store" });
        if (res.status === 401) {
          router.push("/teacher/login");
          return;
        }
        const json = await res.json();
        if (!ignore && json.success) {
          setData(json);
          const firstCourse = json.teacher?.assignedCourses?.[0]?.slug || "";
          setProjForm((p) => ({
            ...p,
            courseSlug: p.courseSlug || firstCourse,
          }));
          setNoteForm((n) => ({
            ...n,
            courseSlug: n.courseSlug || firstCourse,
            noteDate: n.noteDate || json.todayIST,
          }));
          setNoticeForm((a) => ({
            ...a,
            courseSlug: a.courseSlug || "ALL",
          }));
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    init();
    return () => {
      ignore = true;
    };
  }, [router]);

  const uploadAttachment = async (file: File, courseSlug: string) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("courseSlug", courseSlug);
    const res = await fetch("/api/files/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!json.success) {
      throw new Error(json.message || "File upload failed.");
    }
    return json.file as { id: string; fileName: string };
  };

  const handleMarkAttendance = async (
    studentId: string,
    status: "PRESENT" | "ABSENT"
  ) => {
    setFeedbackBanner({ type: "idle", text: "" });
    const res = await fetch("/api/teacher/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, status }),
    });
    const json = await res.json();
    setFeedbackBanner({
      type: json.success ? "success" : "error",
      text: json.message,
    });
    if (json.success) await refreshData();
  };

  const handleBulkMarkAttendance = async (
    targetIds: string[],
    status: "PRESENT" | "ABSENT"
  ) => {
    if (targetIds.length === 0) return;
    setBulkMarking(true);
    setFeedbackBanner({ type: "idle", text: "" });
    try {
      const res = await fetch("/api/teacher/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentIds: targetIds, status }),
      });
      const json = await res.json();
      setFeedbackBanner({
        type: json.success ? "success" : "error",
        text: json.message,
      });
      if (json.success) {
        setSelectedStudentIds([]);
        await refreshData();
      }
    } finally {
      setBulkMarking(false);
    }
  };

  const handlePublishProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProj(true);
    setFeedbackBanner({ type: "idle", text: "" });
    try {
      let attachmentId: string | undefined;
      let attachmentName: string | undefined;
      if (projFile) {
        const uploaded = await uploadAttachment(projFile, projForm.courseSlug);
        attachmentId = uploaded.id;
        attachmentName = uploaded.fileName;
      }

      const res = await fetch("/api/teacher/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...projForm,
          attachmentId,
          attachmentName,
        }),
      });
      const json = await res.json();
      setFeedbackBanner({
        type: json.success ? "success" : "error",
        text: json.message,
      });
      if (json.success) {
        setProjForm((prev) => ({
          ...prev,
          title: "",
          description: "",
          dueDate: "",
          externalUrl: "",
        }));
        setProjFile(null);
        await refreshData();
      }
    } catch (err: unknown) {
      setFeedbackBanner({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to publish project.",
      });
    } finally {
      setSavingProj(false);
    }
  };

  const handleReviewSubmission = async (
    submissionId: string,
    status: "APPROVED" | "NEEDS_REVISION"
  ) => {
    const res = await fetch(`/api/teacher/submissions/${submissionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        teacherFeedback: reviewFeedbackMap[submissionId] || "",
      }),
    });
    const json = await res.json();
    setFeedbackBanner({
      type: json.success ? "success" : "error",
      text: json.message,
    });
    if (json.success) await refreshData();
  };

  const handleUploadNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNote(true);
    setFeedbackBanner({ type: "idle", text: "" });
    try {
      const uploadedAttachments: NoteAttachmentItem[] = [];
      for (const file of noteFiles) {
        const uploaded = await uploadAttachment(file, noteForm.courseSlug);
        uploadedAttachments.push({
          fileId: uploaded.id,
          fileName: uploaded.fileName,
          fileSize: file.size,
          mimeType: file.type || "application/octet-stream",
        });
      }

      const finalCategory =
        noteForm.category === CUSTOM_NOTE_CATEGORY
          ? noteForm.customCategory.trim()
          : noteForm.category.trim();

      const res = await fetch("/api/teacher/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseSlug: noteForm.courseSlug,
          title: noteForm.title,
          topic: finalCategory || noteForm.topic,
          category: finalCategory || undefined,
          description: noteForm.description,
          noteDate: noteForm.noteDate,
          externalUrl: noteForm.externalUrl,
          attachments: uploadedAttachments,
        }),
      });
      const json = await res.json();
      setFeedbackBanner({
        type: json.success ? "success" : "error",
        text: json.message,
      });
      if (json.success) {
        setNoteForm((prev) => ({
          ...prev,
          title: "",
          topic: "",
          description: "",
          externalUrl: "",
          customCategory: "",
        }));
        setNoteFiles([]);
        await refreshData();
      }
    } catch (err: unknown) {
      setFeedbackBanner({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to upload note.",
      });
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (confirmDeleteNoteId !== id) {
      setConfirmDeleteNoteId(id);
      return;
    }
    setConfirmDeleteNoteId(null);
    const res = await fetch(`/api/teacher/notes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) await refreshData();
  };

  const handleDeleteProject = async (id: string) => {
    if (confirmDeleteProjId !== id) {
      setConfirmDeleteProjId(id);
      return;
    }
    setConfirmDeleteProjId(null);
    const res = await fetch(
      `/api/teacher/projects?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) await refreshData();
  };

  const handlePostNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNotice(true);
    const res = await fetch("/api/teacher/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(noticeForm),
    });
    const json = await res.json();
    setFeedbackBanner({
      type: json.success ? "success" : "error",
      text: json.message,
    });
    if (json.success) {
      setNoticeForm((prev) => ({ ...prev, message: "" }));
      await refreshData();
    }
    setSavingNotice(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/teacher/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(passForm),
    });
    const json = await res.json();
    setFeedbackBanner({
      type: json.success ? "success" : "error",
      text: json.message,
    });
    if (json.success) {
      setPassForm({ currentPassword: "", newPassword: "" });
    }
  };

  const handleLogout = async () => {
    await fetch("/api/teacher/logout", { method: "POST" }).catch(() => undefined);
    router.push("/teacher/login");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f3f5f8] flex flex-col items-center justify-center gap-3 px-4">
        <div className="w-9 h-9 rounded-full border-[3px] border-[#0d9488] border-t-transparent animate-spin" />
        <p className="text-xs font-semibold text-[#475569]">
          Opening Faculty Studio...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#f3f5f8] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-sm bg-white rounded-2xl border border-[#e2e8f0] p-6 shadow-sm space-y-4">
          <p className="text-sm font-bold text-[#0f172a]">
            Unable to load faculty portal
          </p>
          <button
            type="button"
            onClick={() => router.push("/teacher/login")}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold cursor-pointer"
          >
            Go to Teacher Login
          </button>
        </div>
      </div>
    );
  }

  const {
    teacher,
    campusAttendance,
    students,
    projects,
    notes,
    announcements,
    todayIST,
  } = data;

  const availableBatches = Array.from(
    new Set(students.map((s) => s.batchTiming))
  ).sort();
  const filteredStudents = students.filter((s) => {
    const matchesCourse =
      courseFilter === "ALL" || s.courseSlug === courseFilter;
    const matchesBatch = batchFilter === "ALL" || s.batchTiming === batchFilter;
    const q = studentSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      s.phone.includes(q);
    return matchesCourse && matchesBatch && matchesSearch;
  });
  const filteredStudentIds = filteredStudents.map((s) => s.id);
  const allFilteredSelected =
    filteredStudentIds.length > 0 &&
    filteredStudentIds.every((id) => selectedStudentIds.includes(id));

  const presentTodayCount = students.filter(
    (s) => s.todayStatus === "PRESENT"
  ).length;
  const absentTodayCount = students.filter(
    (s) => s.todayStatus === "ABSENT"
  ).length;
  const unmarkedTodayCount = Math.max(
    0,
    students.length - presentTodayCount - absentTodayCount
  );

  const pendingReviewsCount = projects.reduce(
    (acc, p) =>
      acc + p.submissions.filter((sub) => sub.status === "SUBMITTED").length,
    0
  );

  const initials = getInitials(teacher.name);

  const navItems = [
    {
      id: "students" as const,
      label: "Students",
      shortLabel: "Students",
      icon: Users,
      badge: students.length,
      badgeTone: "neutral" as const,
    },
    {
      id: "projects" as const,
      label: "Projects",
      shortLabel: "Projects",
      icon: FolderGit2,
      badge: pendingReviewsCount > 0 ? pendingReviewsCount : projects.length,
      badgeTone: (pendingReviewsCount > 0 ? "amber" : "neutral") as
        | "amber"
        | "neutral",
    },
    {
      id: "notes" as const,
      label: "Class Notes",
      shortLabel: "Notes",
      icon: FileText,
      badge: notes.length,
      badgeTone: "neutral" as const,
    },
    {
      id: "holidays" as const,
      label: "Holidays & Off",
      shortLabel: "Holiday",
      icon: CalendarOff,
      badge: null as number | null,
      badgeTone: "neutral" as const,
    },
    {
      id: "notices" as const,
      label: "Notices & Account",
      shortLabel: "More",
      icon: Bell,
      badge: null as number | null,
      badgeTone: "neutral" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f3f5f8] text-[#0f172a] selection:bg-[#0d9488]/15 selection:text-[#0f766e]">
      <div className="flex min-h-screen">
        {/* Desktop Faculty Sidebar (Dedicated Studio Shell) */}
        <aside className="hidden md:flex md:flex-col md:w-64 lg:w-68 bg-white border-r border-[#e2e8f0] fixed inset-y-0 left-0 z-40">
          <div className="px-5 h-16 flex items-center gap-3 border-b border-[#f1f5f9]">
            <div className="relative w-8 h-8 rounded-lg overflow-hidden ring-1 ring-[#e2e8f0] flex-shrink-0">
              <Image
                src="/logo.jpg"
                alt="SRS Faculty App"
                fill
                sizes="32px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-bold text-sm text-[#0f172a] leading-tight truncate">
                SRS Faculty
              </p>
              <p className="text-[11px] text-[#0f766e] font-semibold truncate">
                Teaching Studio
              </p>
            </div>
          </div>

          {/* Live GPS Status Pill */}
          <div className="px-4 pt-4 pb-1">
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-semibold border ${
                campusAttendance?.scheduleOpen
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-[#f8fafc] border-[#e2e8f0] text-[#64748b]"
              }`}
            >
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">
                {campusAttendance?.scheduleOpen
                  ? `GPS Check-In Open (${campusAttendance.radiusMeters}m)`
                  : "GPS Check-In Closed"}
              </span>
            </div>
          </div>

          <nav
            aria-label="Teacher App Navigation"
            className="flex-1 px-3 py-3 space-y-1 overflow-y-auto"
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
                      ? "bg-[#f0fdfa] text-[#0f766e]"
                      : "text-[#475569] hover:bg-[#f8fafc] hover:text-[#0f172a]"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-[18px] h-[18px] flex-shrink-0 ${
                        isActive ? "text-[#0d9488]" : "text-[#64748b]"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== null && item.badge > 0 && (
                    <span
                      className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full ${
                        item.badgeTone === "amber"
                          ? "bg-amber-100 text-amber-800"
                          : isActive
                          ? "bg-[#0d9488] text-white"
                          : "bg-[#f1f5f9] text-[#475569]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Profile Card */}
          <div className="p-3 border-t border-[#f1f5f9] space-y-2">
            <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]">
              <div className="w-9 h-9 rounded-full bg-[#0f766e] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#0f172a] truncate">
                  {teacher.name}
                </p>
                <p className="text-[11px] text-[#64748b] truncate">
                  {teacher.designation}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={refreshData}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:bg-[#f1f5f9] transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:text-[#dc2626] hover:bg-red-50 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0 md:pl-64 lg:pl-68">
          {/* Mobile Compact Header */}
          <header className="md:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#e2e8f0] px-4 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#0f766e] text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#0f172a] leading-tight truncate">
                  {teacher.name}
                </p>
                <p className="text-[11px] text-[#64748b] leading-tight truncate">
                  {campusAttendance?.scheduleOpen
                    ? `GPS Open · ${students.length} students`
                    : `${teacher.designation} · ${students.length}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={refreshData}
                aria-label="Sync data"
                className="w-9 h-9 rounded-xl bg-[#f1f5f9] text-[#475569] flex items-center justify-center cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="w-9 h-9 rounded-xl bg-[#f1f5f9] hover:bg-red-50 text-[#475569] hover:text-[#dc2626] flex items-center justify-center cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:py-8 space-y-5">
            {/* Assigned Courses Strip */}
            <div className="flex flex-wrap items-center gap-2">
              {teacher.assignedCourses.map((c) => (
                <span
                  key={c.slug}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white text-[#334155] border border-[#e2e8f0]"
                >
                  {c.name}
                </span>
              ))}
            </div>

            {feedbackBanner.type !== "idle" && (
              <div
                className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center justify-between gap-2 border ${
                  feedbackBanner.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                <div className="flex items-center gap-2">
                  {feedbackBanner.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 flex-shrink-0" />
                  )}
                  <span>{feedbackBanner.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFeedbackBanner({ type: "idle", text: "" })}
                  className="opacity-70 hover:opacity-100 cursor-pointer"
                  aria-label="Dismiss message"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* TAB 1: STUDENTS & ATTENDANCE REGISTER */}
            {activeTab === "students" && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div>
                    <h1 className="font-heading font-bold text-2xl tracking-tight text-[#0f172a]">
                      My Students
                    </h1>
                    <p className="text-xs sm:text-sm text-[#64748b] mt-0.5 tabular-nums">
                      {todayIST} · Attendance register & student directory
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("holidays")}
                    className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#f0fdfa] border border-[#e2e8f0] hover:border-[#99f6e4] text-xs font-semibold text-[#0f766e] transition cursor-pointer"
                  >
                    <CalendarOff className="w-3.5 h-3.5" />
                    <span>Mark Holiday / Class Off</span>
                  </button>
                </div>

                {/* Today Overview Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 bg-white rounded-2xl border border-[#e2e8f0] divide-x divide-y sm:divide-y-0 divide-[#e2e8f0] overflow-hidden">
                  <div className="p-4">
                    <span className="text-xl font-bold tabular-nums text-[#0f172a]">
                      {students.length}
                    </span>
                    <span className="block text-[11px] font-medium text-[#64748b] mt-0.5">
                      Assigned
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="text-xl font-bold tabular-nums text-[#059669]">
                      {presentTodayCount}
                    </span>
                    <span className="block text-[11px] font-medium text-[#64748b] mt-0.5">
                      Present today
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="text-xl font-bold tabular-nums text-[#dc2626]">
                      {absentTodayCount}
                    </span>
                    <span className="block text-[11px] font-medium text-[#64748b] mt-0.5">
                      Absent today
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="text-xl font-bold tabular-nums text-[#d97706]">
                      {unmarkedTodayCount}
                    </span>
                    <span className="block text-[11px] font-medium text-[#64748b] mt-0.5">
                      Unmarked
                    </span>
                  </div>
                </div>

                {/* Filter & Export Toolbar */}
                <section className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden">
                  <div className="p-4 sm:p-5 border-b border-[#f1f5f9] space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative flex-1 min-w-[180px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94a3b8]" />
                        <input
                          type="text"
                          value={studentSearch}
                          onChange={(e) => setStudentSearch(e.target.value)}
                          placeholder="Search name, roll no, or phone..."
                          className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-[#f8fafc] border border-[#e2e8f0] outline-none focus:bg-white focus:ring-2 focus:ring-[#0d9488]/25 focus:border-[#0d9488]"
                        />
                      </div>

                      <select
                        aria-label="Filter students by course"
                        value={courseFilter}
                        onChange={(e) => {
                          setCourseFilter(e.target.value);
                          setSelectedStudentIds([]);
                        }}
                        className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#e2e8f0] bg-white text-[#334155]"
                      >
                        <option value="ALL">All courses</option>
                        {teacher.assignedCourses.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label="Filter students by batch"
                        value={batchFilter}
                        onChange={(e) => {
                          setBatchFilter(e.target.value);
                          setSelectedStudentIds([]);
                        }}
                        className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#e2e8f0] bg-white text-[#334155]"
                      >
                        <option value="ALL">All batches</option>
                        {availableBatches.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1.5 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl px-2 py-1">
                        <input
                          type="month"
                          aria-label="Attendance export month"
                          value={exportMonth}
                          onChange={(e) => setExportMonth(e.target.value)}
                          className="text-xs bg-transparent outline-none text-[#0f172a]"
                        />
                        <a
                          href={`/api/teacher/attendance/export?month=${encodeURIComponent(
                            exportMonth
                          )}&course=${encodeURIComponent(
                            courseFilter
                          )}&batch=${encodeURIComponent(batchFilter)}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0f172a] hover:bg-[#1e293b] text-white text-[11px] font-bold"
                          title="Download Monthly Attendance Register (Excel/CSV)"
                        >
                          <Download className="w-3 h-3" />
                          <span>CSV</span>
                        </a>
                      </div>
                    </div>

                    {filteredStudents.length > 0 && (
                      <div className="pt-2 border-t border-[#f1f5f9] flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#334155] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={allFilteredSelected}
                            onChange={(e) =>
                              setSelectedStudentIds(
                                e.target.checked ? filteredStudentIds : []
                              )
                            }
                            className="rounded border-[#cbd5e1] accent-[#0d9488]"
                          />
                          <span>
                            Select all ({selectedStudentIds.length}/
                            {filteredStudents.length})
                          </span>
                        </label>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={bulkMarking}
                            onClick={() =>
                              handleBulkMarkAttendance(
                                selectedStudentIds.length > 0
                                  ? selectedStudentIds
                                  : filteredStudentIds,
                                "PRESENT"
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {selectedStudentIds.length > 0
                              ? `Mark ${selectedStudentIds.length} Present`
                              : `Mark all Present`}
                          </button>
                          <button
                            type="button"
                            disabled={bulkMarking}
                            onClick={() =>
                              handleBulkMarkAttendance(
                                selectedStudentIds.length > 0
                                  ? selectedStudentIds
                                  : filteredStudentIds,
                                "ABSENT"
                              )
                            }
                            className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {selectedStudentIds.length > 0
                              ? `Mark ${selectedStudentIds.length} Absent`
                              : `Mark all Absent`}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Student Rows */}
                  {filteredStudents.length === 0 ? (
                    <div className="py-14 px-6 text-center">
                      <Users className="w-9 h-9 text-[#94a3b8] mx-auto mb-2.5" />
                      <p className="text-sm font-bold text-[#0f172a]">
                        No assigned students found
                      </p>
                      <p className="text-xs text-[#64748b] mt-1">
                        Admin can assign students to your faculty profile from the Admin Dashboard.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#f1f5f9]">
                      {filteredStudents.map((stu) => {
                        const isPresent = stu.todayStatus === "PRESENT";
                        const isAbsent = stu.todayStatus === "ABSENT";
                        return (
                          <div
                            key={stu.id}
                            className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#f8fafc] transition"
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <input
                                type="checkbox"
                                aria-label={`Select ${stu.fullName}`}
                                checked={selectedStudentIds.includes(stu.id)}
                                onChange={(e) =>
                                  setSelectedStudentIds((prev) =>
                                    e.target.checked
                                      ? [...prev, stu.id]
                                      : prev.filter((id) => id !== stu.id)
                                  )
                                }
                                className="mt-1 accent-[#0d9488]"
                              />
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-sm text-[#0f172a]">
                                    {stu.fullName}
                                  </span>
                                  <span className="text-[11px] font-medium tabular-nums text-[#64748b]">
                                    {stu.rollNo}
                                  </span>
                                </div>
                                <p className="text-xs text-[#475569] truncate">
                                  {stu.courseName} · {stu.batchTiming}
                                </p>
                                <p className="text-[11px] text-[#64748b] flex flex-wrap items-center gap-2">
                                  <span className="tabular-nums">{stu.phone}</span>
                                  <span>·</span>
                                  <span className="tabular-nums font-semibold text-[#334155]">
                                    {stu.attendancePercent}% ({stu.presentCount}d)
                                  </span>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 flex-shrink-0 pl-6 sm:pl-0">
                              <a
                                href={`tel:${stu.phone}`}
                                aria-label={`Call ${stu.fullName}`}
                                className="p-2 rounded-lg border border-[#e2e8f0] bg-white hover:border-[#cbd5e1] text-[#475569]"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                              <a
                                href={toWhatsAppLink(
                                  stu.phone,
                                  stu.fullName,
                                  stu.courseName
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`WhatsApp ${stu.fullName}`}
                                className="p-2 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() =>
                                  handleMarkAttendance(stu.id, "PRESENT")
                                }
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  isPresent
                                    ? "bg-[#059669] text-white ring-2 ring-[#059669]/25"
                                    : "bg-[#f1f5f9] hover:bg-emerald-600 hover:text-white text-[#334155]"
                                }`}
                              >
                                {isPresent ? "✓ Present" : "Present"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleMarkAttendance(stu.id, "ABSENT")
                                }
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                  isAbsent
                                    ? "bg-[#dc2626] text-white ring-2 ring-[#dc2626]/25"
                                    : "bg-[#f1f5f9] hover:bg-red-600 hover:text-white text-[#334155]"
                                }`}
                              >
                                {isAbsent ? "✗ Absent" : "Absent"}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            )}

            {/* TAB 2: COURSE PROJECTS & SUBMISSIONS */}
            {activeTab === "projects" && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-heading font-bold text-2xl tracking-tight text-[#0f172a]">
                    Projects & Reviews
                  </h1>
                  <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">
                    Assign practical tasks and review submissions from your students
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={handlePublishProject}
                    className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#e2e8f0] space-y-3.5"
                  >
                    <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                      Assign new project
                    </h2>

                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1">
                        Course *
                      </label>
                      <select
                        required
                        value={projForm.courseSlug}
                        onChange={(e) =>
                          setProjForm({ ...projForm, courseSlug: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/25 focus:border-[#0d9488]"
                      >
                        {teacher.assignedCourses.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1">
                        Project title *
                      </label>
                      <input
                        type="text"
                        required
                        value={projForm.title}
                        onChange={(e) =>
                          setProjForm({ ...projForm, title: e.target.value })
                        }
                        placeholder="e.g. Sales Dashboard in Power BI"
                        className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/25 focus:border-[#0d9488]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1">
                        Instructions *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={projForm.description}
                        onChange={(e) =>
                          setProjForm({
                            ...projForm,
                            description: e.target.value,
                          })
                        }
                        placeholder="Describe datasets, deliverables, and expectations..."
                        className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d9488]/25 focus:border-[#0d9488]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-[#334155] mb-1">
                          Due date
                        </label>
                        <input
                          type="date"
                          value={projForm.dueDate}
                          onChange={(e) =>
                            setProjForm({ ...projForm, dueDate: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#334155] mb-1">
                          Attachment (4MB)
                        </label>
                        <input
                          type="file"
                          onChange={(e) =>
                            setProjFile(e.target.files?.[0] || null)
                          }
                          className="w-full px-2 py-1.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-[11px]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1">
                        Dataset / reference link
                      </label>
                      <input
                        type="url"
                        value={projForm.externalUrl}
                        onChange={(e) =>
                          setProjForm({
                            ...projForm,
                            externalUrl: e.target.value,
                          })
                        }
                        placeholder="https://drive.google.com/..."
                        className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingProj}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
                    >
                      <Upload className="w-4 h-4" />
                      <span>
                        {savingProj ? "Publishing..." : "Publish project"}
                      </span>
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-4">
                    {projects.length === 0 ? (
                      <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-[#cbd5e1]">
                        <FolderGit2 className="w-9 h-9 text-[#94a3b8] mx-auto mb-2" />
                        <p className="text-sm font-bold text-[#0f172a]">
                          No course projects yet
                        </p>
                      </div>
                    ) : (
                      projects.map((proj) => (
                        <article
                          key={proj.id}
                          className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden"
                        >
                          <div className="p-5 space-y-2.5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1">
                                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#f0fdfa] text-[#0f766e] border border-[#99f6e4]">
                                  {proj.courseName}
                                </span>
                                <h3 className="font-heading font-bold text-base text-[#0f172a]">
                                  {proj.title}
                                </h3>
                                {proj.dueDate && (
                                  <p className="text-[11px] font-semibold text-[#dc2626] tabular-nums">
                                    Due {proj.dueDate}
                                  </p>
                                )}
                              </div>
                              {proj.teacherId === teacher.id && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProject(proj.id)}
                                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition ${
                                    confirmDeleteProjId === proj.id
                                      ? "bg-red-600 text-white"
                                      : "text-[#94a3b8] hover:text-red-600"
                                  }`}
                                  title="Delete project"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  {confirmDeleteProjId === proj.id && <span>Confirm?</span>}
                                </button>
                              )}
                            </div>

                            <p className="text-xs text-[#475569] whitespace-pre-line leading-relaxed">
                              {proj.description}
                            </p>

                            {(proj.attachmentId || proj.externalUrl) && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {proj.attachmentId && (
                                  <a
                                    href={`/api/files/${proj.attachmentId}`}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] text-xs font-semibold text-[#0f172a]"
                                  >
                                    <Download className="w-3.5 h-3.5 text-[#0d9488]" />
                                    <span>
                                      {proj.attachmentName || "Resource"}
                                    </span>
                                  </a>
                                )}
                                {proj.externalUrl && (
                                  <a
                                    href={proj.externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] text-xs font-semibold text-[#0f172a]"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5 text-[#0d9488]" />
                                    <span>Open link</span>
                                  </a>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="p-4 sm:px-5 bg-[#f8fafc] border-t border-[#e2e8f0] space-y-2.5">
                            <p className="text-xs font-bold text-[#334155]">
                              Submissions ({proj.submissions.length})
                            </p>
                            {proj.submissions.length === 0 ? (
                              <p className="text-xs text-[#64748b]">
                                No student submissions yet.
                              </p>
                            ) : (
                              proj.submissions.map((sub) => (
                                <div
                                  key={sub.id}
                                  className="p-3.5 rounded-xl bg-white border border-[#e2e8f0] space-y-2"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-[#0f172a]">
                                      {sub.student.fullName}{" "}
                                      <span className="font-normal text-[#64748b] tabular-nums">
                                        ({sub.student.rollNo})
                                      </span>
                                    </span>
                                    <span
                                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                        sub.status === "APPROVED"
                                          ? "bg-emerald-100 text-emerald-800"
                                          : sub.status === "NEEDS_REVISION"
                                          ? "bg-amber-100 text-amber-800"
                                          : "bg-sky-100 text-sky-800"
                                      }`}
                                    >
                                      {sub.status.replace("_", " ")}
                                    </span>
                                  </div>

                                  {sub.studentNote && (
                                    <p className="text-xs text-[#475569]">
                                      {sub.studentNote}
                                    </p>
                                  )}

                                  <div className="flex flex-wrap gap-3">
                                    {sub.attachmentId && (
                                      <a
                                        href={`/api/files/${sub.attachmentId}`}
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f766e] hover:underline"
                                      >
                                        <Download className="w-3 h-3" />
                                        {sub.attachmentName || "Download work"}
                                      </a>
                                    )}
                                    {sub.submissionLink && (
                                      <a
                                        href={sub.submissionLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563eb] hover:underline"
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                        Open link
                                      </a>
                                    )}
                                  </div>

                                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                    <input
                                      type="text"
                                      value={
                                        reviewFeedbackMap[sub.id] ??
                                        sub.teacherFeedback ??
                                        ""
                                      }
                                      onChange={(e) =>
                                        setReviewFeedbackMap({
                                          ...reviewFeedbackMap,
                                          [sub.id]: e.target.value,
                                        })
                                      }
                                      placeholder="Feedback for student..."
                                      className="flex-1 px-3 py-1.5 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleReviewSubmission(
                                          sub.id,
                                          "APPROVED"
                                        )
                                      }
                                      className="px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleReviewSubmission(
                                          sub.id,
                                          "NEEDS_REVISION"
                                        )
                                      }
                                      className="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold cursor-pointer"
                                    >
                                      Revise
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: CLASS NOTES (CATEGORIZED & MULTI-FILE) */}
            {activeTab === "notes" &&
              (() => {
                const categoryPresets = getNoteCategoryPresets(
                  noteForm.courseSlug
                );
                const categoryCounts = new Map<string, number>();
                for (const n of notes) {
                  const cat =
                    (n.category || n.topic || "General").trim() || "General";
                  categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
                }
                const categoryList = Array.from(categoryCounts.entries()).sort(
                  (a, b) => a[0].localeCompare(b[0])
                );
                const nq = noteSearch.trim().toLowerCase();
                const filteredNotes = notes.filter((n) => {
                  const cat =
                    (n.category || n.topic || "General").trim() || "General";
                  if (noteCategoryFilter !== "ALL" && cat !== noteCategoryFilter) {
                    return false;
                  }
                  if (!nq) return true;
                  const hay = [
                    n.title,
                    cat,
                    n.courseName,
                    n.description || "",
                    n.noteDate,
                  ]
                    .join(" ")
                    .toLowerCase();
                  return hay.includes(nq);
                });

                const handleAddNoteFiles = (incoming: FileList | null) => {
                  if (!incoming || incoming.length === 0) return;
                  const newFiles = Array.from(incoming);
                  setNoteFiles((prev) => {
                    const existingKeys = new Set(
                      prev.map((f) => `${f.name}-${f.size}`)
                    );
                    const merged = [...prev];
                    for (const f of newFiles) {
                      const key = `${f.name}-${f.size}`;
                      if (!existingKeys.has(key) && merged.length < 20) {
                        existingKeys.add(key);
                        merged.push(f);
                      }
                    }
                    return merged;
                  });
                };

                return (
                  <div className="space-y-5">
                    <div>
                      <h1 className="font-heading font-bold text-2xl tracking-tight text-[#0f172a]">
                        Class Notes
                      </h1>
                      <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">
                        Upload categorized .md, .txt, PDF & code packs for your courses
                      </p>
                    </div>

                    <TeacherSyllabusTracker
                      courses={teacher.assignedCourses}
                      progress={data.moduleProgress || []}
                      onUpdated={refreshData}
                    />

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <form
                        onSubmit={handleUploadNote}
                        className="lg:col-span-5 bg-white rounded-2xl p-5 border border-[#e2e8f0] space-y-3.5"
                      >
                        <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                          Upload notes pack
                        </h2>

                        <div>
                          <label className="block text-xs font-semibold text-[#334155] mb-1">
                            Course *
                          </label>
                          <select
                            required
                            value={noteForm.courseSlug}
                            onChange={(e) =>
                              setNoteForm({
                                ...noteForm,
                                courseSlug: e.target.value,
                                category: "",
                                customCategory: "",
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                          >
                            {teacher.assignedCourses.map((c) => (
                              <option key={c.slug} value={c.slug}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#334155] mb-1">
                            Subject / tool category *
                          </label>
                          <select
                            required
                            value={noteForm.category}
                            onChange={(e) =>
                              setNoteForm({
                                ...noteForm,
                                category: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                          >
                            <option value="">
                              -- Select (Python, Pandas, Photoshop...) --
                            </option>
                            <option value={CUSTOM_NOTE_CATEGORY}>
                              + Custom Category (Type Manually...)
                            </option>
                            {categoryPresets.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                          {noteForm.category === CUSTOM_NOTE_CATEGORY && (
                            <input
                              type="text"
                              required
                              value={noteForm.customCategory}
                              onChange={(e) =>
                                setNoteForm({
                                  ...noteForm,
                                  customCategory: e.target.value,
                                })
                              }
                              placeholder="Type category e.g. Scikit-Learn"
                              className="w-full mt-2 px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                            />
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-xs font-semibold text-[#334155] mb-1">
                              Title *
                            </label>
                            <input
                              type="text"
                              required
                              value={noteForm.title}
                              onChange={(e) =>
                                setNoteForm({
                                  ...noteForm,
                                  title: e.target.value,
                                })
                              }
                              placeholder="e.g. NumPy Arrays"
                              className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#334155] mb-1">
                              Date
                            </label>
                            <input
                              type="date"
                              value={noteForm.noteDate}
                              onChange={(e) =>
                                setNoteForm({
                                  ...noteForm,
                                  noteDate: e.target.value,
                                })
                              }
                              className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#334155] mb-1">
                            Summary / homework note
                          </label>
                          <textarea
                            rows={3}
                            value={noteForm.description}
                            onChange={(e) =>
                              setNoteForm({
                                ...noteForm,
                                description: e.target.value,
                              })
                            }
                            placeholder="Key points or exercises..."
                            className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="flex flex-col items-center justify-center gap-1 p-4 rounded-xl border-2 border-dashed border-[#cbd5e1] hover:border-[#0d9488] bg-[#f8fafc] cursor-pointer transition text-center">
                            <Upload className="w-5 h-5 text-[#0d9488]" />
                            <span className="text-xs font-bold text-[#0f172a]">
                              Select 1 or multiple files
                            </span>
                            <span className="text-[10px] text-[#64748b]">
                              .md, .txt, .pdf, .py, .ipynb, .csv, .xlsx, .zip (4MB each)
                            </span>
                            <input
                              type="file"
                              multiple
                              accept={NOTE_FILE_ACCEPT}
                              onChange={(e) => {
                                handleAddNoteFiles(e.target.files);
                                e.target.value = "";
                              }}
                              className="hidden"
                            />
                          </label>

                          {noteFiles.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-[11px] font-bold text-[#0f172a]">
                                Selected ({noteFiles.length})
                              </p>
                              {noteFiles.map((file, idx) => {
                                const badge = getFileBadge(file.name);
                                return (
                                  <div
                                    key={`${file.name}-${file.size}-${idx}`}
                                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0]"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span
                                        className={`px-1.5 py-0.5 rounded border text-[9px] font-bold font-mono flex-shrink-0 ${badge.className}`}
                                      >
                                        {badge.ext}
                                      </span>
                                      <span className="text-xs font-medium text-[#0f172a] truncate">
                                        {file.name}
                                      </span>
                                      <span className="text-[10px] text-[#64748b] tabular-nums flex-shrink-0">
                                        {formatFileSize(file.size)}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setNoteFiles((prev) =>
                                          prev.filter((_, i) => i !== idx)
                                        )
                                      }
                                      className="p-1 text-[#94a3b8] hover:text-red-600 cursor-pointer"
                                      aria-label="Remove file"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <input
                          type="url"
                          value={noteForm.externalUrl}
                          onChange={(e) =>
                            setNoteForm({
                              ...noteForm,
                              externalUrl: e.target.value,
                            })
                          }
                          placeholder="Or Google Drive link (optional)"
                          className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                        />

                        <button
                          type="submit"
                          disabled={savingNote}
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
                        >
                          <Upload className="w-4 h-4" />
                          <span>
                            {savingNote
                              ? `Uploading${
                                  noteFiles.length > 0
                                    ? ` ${noteFiles.length} file(s)`
                                    : ""
                                }...`
                              : `Publish note${
                                  noteFiles.length > 1
                                    ? ` (${noteFiles.length} files)`
                                    : ""
                                }`}
                          </span>
                        </button>
                      </form>

                      <div className="lg:col-span-7 space-y-3">
                        {notes.length > 0 && (
                          <div className="relative">
                            <Search className="w-4 h-4 text-[#94a3b8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              value={noteSearch}
                              onChange={(e) => setNoteSearch(e.target.value)}
                              placeholder="Search notes by title, category, or date..."
                              className="w-full pl-9 pr-8 py-2 rounded-xl bg-white border border-[#e2e8f0] text-xs outline-none focus:ring-2 focus:ring-[#0d9488]/25 focus:border-[#0d9488]"
                            />
                            {noteSearch && (
                              <button
                                type="button"
                                onClick={() => setNoteSearch("")}
                                aria-label="Clear note search"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#0f172a] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                        {categoryList.length > 0 && (
                          <div className="flex items-center gap-2 overflow-x-auto pb-1">
                            <button
                              type="button"
                              onClick={() => setNoteCategoryFilter("ALL")}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                                noteCategoryFilter === "ALL"
                                  ? "bg-[#0f172a] text-white border-[#0f172a]"
                                  : "bg-white text-[#475569] border-[#e2e8f0]"
                              }`}
                            >
                              All ({notes.length})
                            </button>
                            {categoryList.map(([cat, count]) => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setNoteCategoryFilter(cat)}
                                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                                  noteCategoryFilter === cat
                                    ? "bg-[#0d9488] text-white border-[#0d9488]"
                                    : "bg-white text-[#334155] border-[#e2e8f0]"
                                }`}
                              >
                                <Tag className="w-3 h-3" />
                                <span>{cat}</span>
                                <span className="opacity-75 tabular-nums">
                                  ({count})
                                </span>
                              </button>
                            ))}
                          </div>
                        )}

                        {filteredNotes.length === 0 ? (
                          <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-[#cbd5e1]">
                            <BookOpen className="w-9 h-9 text-[#94a3b8] mx-auto mb-2" />
                            <p className="text-sm font-bold text-[#0f172a]">
                              {notes.length === 0
                                ? "No daily notes uploaded yet"
                                : "No notes in this category"}
                            </p>
                          </div>
                        ) : (
                          filteredNotes.map((n) => {
                            const cat =
                              (n.category || n.topic || "General").trim() ||
                              "General";
                            const files = normalizeNoteAttachments(n);
                            return (
                              <article
                                key={n.id}
                                className="bg-white rounded-2xl p-4 sm:p-5 border border-[#e2e8f0] space-y-3"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                      <span className="font-semibold tabular-nums text-[#64748b]">
                                        {n.noteDate}
                                      </span>
                                      <span className="px-2 py-0.5 rounded bg-[#f1f5f9] text-[#334155] font-semibold">
                                        {n.courseName}
                                      </span>
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f0fdfa] text-[#0f766e] border border-[#99f6e4] font-semibold">
                                        <Tag className="w-2.5 h-2.5" />
                                        {cat}
                                      </span>
                                    </div>
                                    <h3 className="font-heading font-bold text-sm sm:text-base text-[#0f172a]">
                                      {n.title}
                                    </h3>
                                    {n.description && (
                                      <p className="text-xs text-[#475569]">
                                        {n.description}
                                      </p>
                                    )}
                                    <p className="text-[11px] text-[#94a3b8]">
                                      By {n.uploaderName}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1 flex-shrink-0">
                                    {n.externalUrl && (
                                      <a
                                        href={n.externalUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#e2e8f0] text-[11px] font-semibold text-[#0f172a]"
                                      >
                                        <ExternalLink className="w-3 h-3 text-[#0d9488]" />
                                        <span>Link</span>
                                      </a>
                                    )}
                                    {n.uploadedById === teacher.id && (
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteNote(n.id)}
                                        className={`px-2 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition ${
                                          confirmDeleteNoteId === n.id
                                            ? "bg-red-600 text-white"
                                            : "text-[#94a3b8] hover:text-red-600"
                                        }`}
                                        title="Delete note"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        {confirmDeleteNoteId === n.id && <span>Confirm?</span>}
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {files.length > 0 && (
                                  <div className="flex flex-wrap gap-2">
                                    {files.map((f) => {
                                      const badge = getFileBadge(f.fileName);
                                      return (
                                        <a
                                          key={f.fileId}
                                          href={`/api/files/${f.fileId}`}
                                          download={f.fileName}
                                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] hover:border-[#0d9488]/40 text-xs font-semibold text-[#0f172a]"
                                        >
                                          <span
                                            className={`px-1.5 py-0.5 rounded border text-[9px] font-bold font-mono ${badge.className}`}
                                          >
                                            {badge.ext}
                                          </span>
                                          <span className="max-w-[180px] truncate">
                                            {f.fileName}
                                          </span>
                                          <Download className="w-3 h-3 text-[#0d9488]" />
                                        </a>
                                      );
                                    })}
                                  </div>
                                )}
                              </article>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

            {/* TAB 4: HOLIDAYS & CLASS OFF */}
            {activeTab === "holidays" && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-heading font-bold text-2xl tracking-tight text-[#0f172a]">
                    Holidays & Class Off
                  </h1>
                  <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">
                    Mark a whole-institute holiday or cancel only your assigned class
                  </p>
                </div>

                <HolidayManagerCard
                  mode="TEACHER"
                  todayIST={todayIST}
                  holidays={data.holidays || []}
                  courses={teacher.assignedCourses}
                  currentTeacherId={teacher.id}
                  onChanged={refreshData}
                />
              </div>
            )}

            {/* TAB 5: NOTICES & PASSWORD */}
            {activeTab === "notices" && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-heading font-bold text-2xl tracking-tight text-[#0f172a]">
                    Notices & Account
                  </h1>
                  <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">
                    Send batch announcements and manage your faculty login password
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <section className="bg-white rounded-2xl p-5 border border-[#e2e8f0] space-y-4">
                    <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                      Post course announcement
                    </h2>
                    <form onSubmit={handlePostNotice} className="space-y-3">
                      <select
                        value={noticeForm.courseSlug}
                        onChange={(e) =>
                          setNoticeForm({
                            ...noticeForm,
                            courseSlug: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs font-semibold text-[#0f172a]"
                      >
                        <option value="ALL">
                          All My Assigned Students ({teacher.assignedCourses.length} courses)
                        </option>
                        {teacher.assignedCourses.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <textarea
                        rows={3}
                        required
                        value={noticeForm.message}
                        onChange={(e) =>
                          setNoticeForm({
                            ...noticeForm,
                            message: e.target.value,
                          })
                        }
                        placeholder="e.g. Tomorrow morning batch practical at 9:30 AM."
                        className="w-full px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                      />
                      <button
                        type="submit"
                        disabled={savingNotice}
                        className="px-5 py-2.5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                      >
                        {savingNotice ? "Posting..." : "Send announcement"}
                      </button>
                    </form>

                    <div className="pt-4 border-t border-[#f1f5f9] space-y-2">
                      {announcements.length === 0 ? (
                        <p className="text-xs text-[#64748b]">
                          No announcements posted yet.
                        </p>
                      ) : (
                        announcements.map((a) => (
                          <div
                            key={a.id}
                            className="p-3 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                          >
                            <span className="font-bold text-[#0f766e]">
                              {a.courseName}:{" "}
                            </span>
                            <span className="text-[#0f172a]">{a.message}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </section>

                  <section className="bg-white rounded-2xl p-5 border border-[#e2e8f0] space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#f0fdfa] text-[#0d9488] flex items-center justify-center flex-shrink-0">
                        <ShieldCheck className="w-[18px] h-[18px]" />
                      </div>
                      <div>
                        <h2 className="font-heading font-bold text-sm text-[#0f172a]">
                          Password security
                        </h2>
                        <p className="text-xs text-[#64748b]">
                          Registered phone:{" "}
                          <strong className="tabular-nums">
                            {teacher.phone}
                          </strong>
                        </p>
                      </div>
                    </div>
                    <form onSubmit={handleChangePassword} className="space-y-3">
                      <input
                        type="password"
                        required
                        value={passForm.currentPassword}
                        onChange={(e) =>
                          setPassForm({
                            ...passForm,
                            currentPassword: e.target.value,
                          })
                        }
                        placeholder="Current password"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={passForm.newPassword}
                        onChange={(e) =>
                          setPassForm({
                            ...passForm,
                            newPassword: e.target.value,
                          })
                        }
                        placeholder="New password (min 6 characters)"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-[#0f172a] hover:bg-[#1e293b] text-white text-xs font-bold cursor-pointer"
                      >
                        Update password
                      </button>
                    </form>
                  </section>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Native-Style Floating Bottom Dock */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 px-3 pb-3 pt-1 pointer-events-none">
        <nav
          aria-label="Teacher App Bottom Navigation"
          className="pointer-events-auto bg-white/95 backdrop-blur-md border border-[#e2e8f0] rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.12)] grid grid-cols-5 p-1"
        >
          {navItems.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-xl gap-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#f0fdfa] text-[#0d9488]"
                    : "text-[#64748b] hover:text-[#0f172a]"
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
                <span>{tab.shortLabel}</span>
                {tab.id === "projects" && pendingReviewsCount > 0 && (
                  <span className="absolute top-1 right-2.5 w-2 h-2 rounded-full bg-amber-500" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
