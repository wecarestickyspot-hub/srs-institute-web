"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import HolidayManagerCard, { ManagedHolidayItem } from "@/components/HolidayManagerCard";
import {
  Bell,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  XCircle,
} from "lucide-react";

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
  description: string | null;
  noteDate: string;
  courseSlug: string;
  courseName: string;
  attachmentId: string | null;
  attachmentName: string | null;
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
}

export default function TeacherPortalPage() {
  const router = useRouter();
  const [data, setData] = useState<TeacherPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "students" | "projects" | "notes" | "notices"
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
  const [reviewFeedbackMap, setReviewFeedbackMap] = useState<Record<string, string>>({});

  // Daily Notes Form
  const [noteForm, setNoteForm] = useState({
    courseSlug: "",
    title: "",
    topic: "",
    description: "",
    noteDate: "",
    externalUrl: "",
  });
  const [noteFile, setNoteFile] = useState<File | null>(null);
  const [savingNote, setSavingNote] = useState(false);

  // Announcement & Password
  const [noticeForm, setNoticeForm] = useState({ courseSlug: "", message: "" });
  const [savingNotice, setSavingNotice] = useState(false);
  const [passForm, setPassForm] = useState({ currentPassword: "", newPassword: "" });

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
          setProjForm((p) => ({ ...p, courseSlug: p.courseSlug || firstCourse }));
          setNoteForm((n) => ({
            ...n,
            courseSlug: n.courseSlug || firstCourse,
            noteDate: n.noteDate || json.todayIST,
          }));
          setNoticeForm((a) => ({ ...a, courseSlug: a.courseSlug || firstCourse }));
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

  const handleMarkAttendance = async (studentId: string, status: "PRESENT" | "ABSENT") => {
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
        text: err instanceof Error ? err.message : "Failed to publish project.",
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
      let attachmentId: string | undefined;
      let attachmentName: string | undefined;
      if (noteFile) {
        const uploaded = await uploadAttachment(noteFile, noteForm.courseSlug);
        attachmentId = uploaded.id;
        attachmentName = uploaded.fileName;
      }

      const res = await fetch("/api/teacher/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...noteForm,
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
        setNoteForm((prev) => ({
          ...prev,
          title: "",
          topic: "",
          description: "",
          externalUrl: "",
        }));
        setNoteFile(null);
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
    const res = await fetch(`/api/teacher/notes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) await refreshData();
  };

  const handleDeleteProject = async (id: string) => {
    const res = await fetch(`/api/teacher/projects?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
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
      <div className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-[#c59b27] border-t-transparent animate-spin" />
        <p className="text-xs font-bold text-[#64748b] uppercase tracking-wider">
          Loading Faculty Portal...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#faf9f6] flex flex-col items-center justify-center p-4">
        <button
          type="button"
          onClick={() => router.push("/teacher/login")}
          className="btn-primary text-xs"
        >
          Go to Teacher Login
        </button>
      </div>
    );
  }

  const { teacher, campusAttendance, students, projects, notes, announcements, todayIST } = data;
  const availableBatches = Array.from(new Set(students.map((s) => s.batchTiming))).sort();
  const filteredStudents = students.filter((s) => {
    const matchesCourse = courseFilter === "ALL" || s.courseSlug === courseFilter;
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

  const pendingReviewsCount = projects.reduce(
    (acc, p) => acc + p.submissions.filter((sub) => sub.status === "SUBMITTED").length,
    0
  );

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col pb-20 md:pb-10">
      {/* Header */}
      <header className="bg-[#0a1128] text-white sticky top-0 z-40 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#c59b27] flex-shrink-0">
              <Image
                src="/logo.jpg"
                alt="SRS Faculty Portal"
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-extrabold text-sm sm:text-base text-white truncate">
                {teacher.name}
              </p>
              <p className="text-[11px] font-semibold text-[#dfb743] truncate">
                {teacher.designation} · {students.length} Assigned Students
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs ${
                campusAttendance?.scheduleOpen
                  ? "bg-emerald-500/20 border-emerald-400/30 text-emerald-200"
                  : "bg-white/10 border-white/20 text-[#cbd5e1]"
              }`}
            >
              <span className="font-semibold">
                {campusAttendance?.scheduleOpen
                  ? `GPS Check-In Open (${campusAttendance.radiusMeters}m)`
                  : "GPS Check-In Closed"}
              </span>
            </div>

            <button
              type="button"
              onClick={refreshData}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-red-600 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Desktop Sub-Nav Tabs */}
        <div className="hidden md:block bg-[#131d3b] border-t border-white/10">
          <div className="max-w-6xl mx-auto px-6 flex items-center gap-2">
            {[
              { id: "students" as const, label: `My Students (${students.length})`, icon: Users },
              {
                id: "projects" as const,
                label: `Course Projects (${projects.length})${
                  pendingReviewsCount > 0 ? ` · ${pendingReviewsCount} New` : ""
                }`,
                icon: FolderGit2,
              },
              { id: "notes" as const, label: `Daily Notes (${notes.length})`, icon: FileText },
              { id: "notices" as const, label: "Notices & Password", icon: Bell },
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

      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 space-y-6">
        {/* Assigned Courses Strip */}
        <div className="p-4 rounded-2xl bg-white border border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
              Your Assigned Courses:
            </span>
            {teacher.assignedCourses.map((c) => (
              <span
                key={c.slug}
                className="text-xs font-bold px-3 py-1 rounded-full bg-[#fcf9f0] text-[#8c6a0f] border border-[#c59b27]/30"
              >
                {c.name}
              </span>
            ))}
          </div>
          <span
            className={`sm:hidden text-xs font-bold px-3 py-1 rounded-full border ${
              campusAttendance?.scheduleOpen
                ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                : "text-slate-700 bg-slate-100 border-slate-200"
            }`}
          >
            {campusAttendance?.scheduleOpen
              ? `GPS Attendance Open (${campusAttendance.radiusMeters}m)`
              : "GPS Attendance Closed"}
          </span>
        </div>

        {feedbackBanner.type !== "idle" && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 ${
              feedbackBanner.type === "success"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                : "bg-red-50 border border-red-200 text-red-700"
            }`}
          >
            {feedbackBanner.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{feedbackBanner.text}</span>
          </div>
        )}

        {/* TAB 1: MY ASSIGNED STUDENTS ONLY */}
        {activeTab === "students" && (
          <div className="space-y-6">
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="font-heading font-extrabold text-xl text-[#0a1128]">
                  My Faculty Students ({todayIST})
                </h1>
                <p className="text-xs text-[#64748b]">
                  Showing strictly students assigned to {teacher.name}. Mark attendance or track progress.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter students by course"
                  value={courseFilter}
                  onChange={(e) => {
                    setCourseFilter(e.target.value);
                    setSelectedStudentIds([]);
                  }}
                  className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#cbd5e1] bg-white"
                >
                  <option value="ALL">All My Courses</option>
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
                  className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#cbd5e1] bg-white"
                >
                  <option value="ALL">All Batches</option>
                  {availableBatches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#94a3b8]" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search student..."
                    className="pl-8 pr-3 py-2 text-xs rounded-xl border border-[#cbd5e1] w-40 outline-none focus:border-[#c59b27]"
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-[#faf9f6] border border-[#cbd5e1] rounded-xl px-2 py-1">
                  <input
                    type="month"
                    aria-label="Attendance export month"
                    value={exportMonth}
                    onChange={(e) => setExportMonth(e.target.value)}
                    className="text-xs bg-transparent outline-none text-[#0a1128]"
                  />
                  <a
                    href={`/api/teacher/attendance/export?month=${encodeURIComponent(
                      exportMonth
                    )}&course=${encodeURIComponent(courseFilter)}&batch=${encodeURIComponent(
                      batchFilter
                    )}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0a1128] text-white text-[11px] font-bold hover:bg-[#1e293b]"
                    title="Download Monthly Attendance Register (Excel/CSV)"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </a>
                </div>
              </div>
            </div>

            {filteredStudents.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#0a1128] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={(e) =>
                      setSelectedStudentIds(e.target.checked ? filteredStudentIds : [])
                    }
                  />
                  <span>
                    Select All Filtered ({selectedStudentIds.length}/{filteredStudents.length})
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={bulkMarking}
                    onClick={() =>
                      handleBulkMarkAttendance(
                        selectedStudentIds.length > 0 ? selectedStudentIds : filteredStudentIds,
                        "PRESENT"
                      )
                    }
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {selectedStudentIds.length > 0
                      ? `Mark Selected (${selectedStudentIds.length}) Present`
                      : `Mark All Filtered (${filteredStudents.length}) Present`}
                  </button>
                  <button
                    type="button"
                    disabled={bulkMarking}
                    onClick={() =>
                      handleBulkMarkAttendance(
                        selectedStudentIds.length > 0 ? selectedStudentIds : filteredStudentIds,
                        "ABSENT"
                      )
                    }
                    className="px-3.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {selectedStudentIds.length > 0
                      ? `Mark Selected (${selectedStudentIds.length}) Absent`
                      : `Mark All Filtered (${filteredStudents.length}) Absent`}
                  </button>
                </div>
              </div>
            )}

            {filteredStudents.length === 0 ? (
              <div className="py-12 text-center bg-[#faf9f6] rounded-2xl border border-dashed border-[#cbd5e1]">
                <Users className="w-10 h-10 text-[#94a3b8] mx-auto mb-2" />
                <p className="text-sm font-bold text-[#0a1128]">No assigned students found</p>
                <p className="text-xs text-[#64748b] mt-1">
                  Admin can assign students to your faculty profile from the Admin Dashboard.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredStudents.map((stu) => (
                  <div
                    key={stu.id}
                    className="p-4 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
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
                        className="mt-1.5"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-extrabold text-[#8c6a0f] bg-[#fcf9f0] px-2 py-0.5 rounded border border-[#c59b27]/30">
                            {stu.rollNo}
                          </span>
                          <span className="font-bold text-sm text-[#0a1128]">{stu.fullName}</span>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                            {stu.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#475569]">
                          <strong>{stu.courseName}</strong> · {stu.batchTiming}
                        </p>
                        <p className="text-[11px] text-[#64748b] flex flex-wrap items-center gap-3">
                          <span>Mobile: {stu.phone}</span>
                          <span>•</span>
                          <span>Joined: {stu.admissionDate}</span>
                          <span>•</span>
                          <span>
                            Attendance: <strong>{stu.attendancePercent}%</strong> ({stu.presentCount} days)
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {stu.todayStatus && (
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${
                            stu.todayStatus === "PRESENT"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          Today: {stu.todayStatus}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleMarkAttendance(stu.id, "PRESENT")}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMarkAttendance(stu.id, "ABSENT")}
                        className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer"
                      >
                        Absent
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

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

        {/* TAB 2: COURSE PROJECTS & SUBMISSIONS */}
        {activeTab === "projects" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handlePublishProject}
              className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#c59b27]/30 shadow-lg space-y-4"
            >
              <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                Assign Course Project
              </h2>
              <p className="text-xs text-[#64748b]">
                Only students enrolled in the selected course will see and submit this project.
              </p>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                  Course *
                </label>
                <select
                  required
                  value={projForm.courseSlug}
                  onChange={(e) =>
                    setProjForm({ ...projForm, courseSlug: e.target.value })
                  }
                  className="form-input text-xs"
                >
                  {teacher.assignedCourses.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={projForm.title}
                  onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                  placeholder="e.g. Sales Dashboard in Power BI"
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                  Instructions / Tasks *
                </label>
                <textarea
                  rows={4}
                  required
                  value={projForm.description}
                  onChange={(e) =>
                    setProjForm({ ...projForm, description: e.target.value })
                  }
                  placeholder="Describe datasets, deliverables, and design/code expectations..."
                  className="form-input text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                    Due Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={projForm.dueDate}
                    onChange={(e) =>
                      setProjForm({ ...projForm, dueDate: e.target.value })
                    }
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                    Attach File (Max 4MB)
                  </label>
                  <input
                    type="file"
                    onChange={(e) => setProjFile(e.target.files?.[0] || null)}
                    className="form-input text-[11px] py-1.5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                  Or External Dataset / Reference Link
                </label>
                <input
                  type="url"
                  value={projForm.externalUrl}
                  onChange={(e) =>
                    setProjForm({ ...projForm, externalUrl: e.target.value })
                  }
                  placeholder="https://drive.google.com/..."
                  className="form-input text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={savingProj}
                className="btn-primary w-full py-3 justify-center text-xs uppercase tracking-wider font-bold"
              >
                <Upload className="w-4 h-4" />
                <span>{savingProj ? "Publishing..." : "Publish Project to Course"}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {projects.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-[#cbd5e1]">
                  <FolderGit2 className="w-10 h-10 text-[#94a3b8] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#0a1128]">No course projects yet</p>
                </div>
              ) : (
                projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="bg-white rounded-3xl p-6 border border-[#e2e8f0] shadow-sm space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#fcf9f0] text-[#8c6a0f] border border-[#c59b27]/30">
                          {proj.courseName}
                        </span>
                        <h3 className="font-heading font-extrabold text-base text-[#0a1128] mt-1.5">
                          {proj.title}
                        </h3>
                        {proj.dueDate && (
                          <p className="text-[11px] font-semibold text-red-600">
                            Due: {proj.dueDate}
                          </p>
                        )}
                      </div>
                      {proj.teacherId === teacher.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj.id)}
                          className="p-2 text-[#94a3b8] hover:text-red-600 cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-[#475569] whitespace-pre-line">
                      {proj.description}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {proj.attachmentId && (
                        <a
                          href={`/api/files/${proj.attachmentId}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] text-xs font-bold text-[#0a1128]"
                        >
                          <Download className="w-3.5 h-3.5 text-[#c59b27]" />
                          <span>{proj.attachmentName || "Download Resource"}</span>
                        </a>
                      )}
                      {proj.externalUrl && (
                        <a
                          href={proj.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] text-xs font-bold text-[#0a1128]"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-[#c59b27]" />
                          <span>Reference Link</span>
                        </a>
                      )}
                    </div>

                    {/* Submissions from THIS teacher's students */}
                    <div className="pt-4 border-t border-[#f1f5f9] space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                        Student Submissions ({proj.submissions.length})
                      </p>
                      {proj.submissions.length === 0 ? (
                        <p className="text-xs text-[#64748b]">No student submissions yet.</p>
                      ) : (
                        proj.submissions.map((sub) => (
                          <div
                            key={sub.id}
                            className="p-3.5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#0a1128]">
                                {sub.student.fullName} ({sub.student.rollNo})
                              </span>
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                  sub.status === "APPROVED"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : sub.status === "NEEDS_REVISION"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                {sub.status}
                              </span>
                            </div>

                            {sub.studentNote && (
                              <p className="text-xs text-[#475569]">{sub.studentNote}</p>
                            )}

                            <div className="flex flex-wrap gap-2">
                              {sub.attachmentId && (
                                <a
                                  href={`/api/files/${sub.attachmentId}`}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-[#8c6a0f] underline"
                                >
                                  <Download className="w-3 h-3" />
                                  {sub.attachmentName || "Download Work"}
                                </a>
                              )}
                              {sub.submissionLink && (
                                <a
                                  href={sub.submissionLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 underline"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  Open Submission Link
                                </a>
                              )}
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2 pt-1">
                              <input
                                type="text"
                                value={
                                  reviewFeedbackMap[sub.id] ?? sub.teacherFeedback ?? ""
                                }
                                onChange={(e) =>
                                  setReviewFeedbackMap({
                                    ...reviewFeedbackMap,
                                    [sub.id]: e.target.value,
                                  })
                                }
                                placeholder="Write feedback for student..."
                                className="form-input text-xs py-1.5 flex-grow"
                              />
                              <button
                                type="button"
                                onClick={() => handleReviewSubmission(sub.id, "APPROVED")}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleReviewSubmission(sub.id, "NEEDS_REVISION")
                                }
                                className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer"
                              >
                                Revise
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DAILY CLASS NOTES UPLOAD */}
        {activeTab === "notes" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleUploadNote}
              className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#c59b27]/30 shadow-lg space-y-4"
            >
              <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                Upload Daily Class Notes
              </h2>
              <p className="text-xs text-[#64748b]">
                Uploaded notes automatically appear inside the Student App for students enrolled in that course.
              </p>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                  Course *
                </label>
                <select
                  required
                  value={noteForm.courseSlug}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, courseSlug: e.target.value })
                  }
                  className="form-input text-xs"
                >
                  {teacher.assignedCourses.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                    Note Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={noteForm.title}
                    onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                    placeholder="e.g. Day 12: SQL Joins"
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                    Class Date
                  </label>
                  <input
                    type="date"
                    value={noteForm.noteDate}
                    onChange={(e) =>
                      setNoteForm({ ...noteForm, noteDate: e.target.value })
                    }
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                  Topic Summary / Notes Text
                </label>
                <textarea
                  rows={3}
                  value={noteForm.description}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, description: e.target.value })
                  }
                  placeholder="Key points or homework exercises..."
                  className="form-input text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                  Upload File (PDF, DOCX, XLSX, ZIP, Image — Max 4MB)
                </label>
                <input
                  type="file"
                  onChange={(e) => setNoteFile(e.target.files?.[0] || null)}
                  className="form-input text-xs py-2"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#475569] mb-1">
                  Or External Google Drive Link
                </label>
                <input
                  type="url"
                  value={noteForm.externalUrl}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, externalUrl: e.target.value })
                  }
                  placeholder="https://drive.google.com/..."
                  className="form-input text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={savingNote}
                className="btn-primary w-full py-3 justify-center text-xs uppercase tracking-wider font-bold"
              >
                <Upload className="w-4 h-4" />
                <span>{savingNote ? "Uploading..." : "Publish Daily Note"}</span>
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {notes.length === 0 ? (
                <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-[#cbd5e1]">
                  <BookOpen className="w-10 h-10 text-[#94a3b8] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#0a1128]">No daily notes uploaded yet</p>
                </div>
              ) : (
                notes.map((n) => (
                  <div
                    key={n.id}
                    className="bg-white rounded-2xl p-5 border border-[#e2e8f0] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#8c6a0f] bg-[#fcf9f0] px-2 py-0.5 rounded border border-[#c59b27]/30">
                          {n.noteDate}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          {n.courseName}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-[#0a1128]">{n.title}</h3>
                      {n.description && (
                        <p className="text-xs text-[#475569]">{n.description}</p>
                      )}
                      <p className="text-[11px] text-[#64748b]">Uploaded by {n.uploaderName}</p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {n.attachmentId && (
                        <a
                          href={`/api/files/${n.attachmentId}`}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0a1128] text-white text-xs font-bold"
                        >
                          <Download className="w-3.5 h-3.5 text-[#dfb743]" />
                          <span>{n.attachmentName || "Download"}</span>
                        </a>
                      )}
                      {n.externalUrl && (
                        <a
                          href={n.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#cbd5e1] text-xs font-bold text-[#0a1128]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open Link</span>
                        </a>
                      )}
                      {n.uploadedById === teacher.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(n.id)}
                          className="p-2 text-[#94a3b8] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: NOTICES & PASSWORD */}
        {activeTab === "notices" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-3xl p-6 border border-[#e2e8f0] shadow-sm space-y-4">
              <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                Post Course Announcement
              </h2>
              <form onSubmit={handlePostNotice} className="space-y-3">
                <select
                  value={noticeForm.courseSlug}
                  onChange={(e) =>
                    setNoticeForm({ ...noticeForm, courseSlug: e.target.value })
                  }
                  className="form-input text-xs"
                >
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
                    setNoticeForm({ ...noticeForm, message: e.target.value })
                  }
                  placeholder="e.g. Tomorrow morning batch test on Python Functions at 9:30 AM."
                  className="form-input text-xs"
                />
                <button
                  type="submit"
                  disabled={savingNotice}
                  className="btn-primary py-2.5 px-5 text-xs uppercase tracking-wider"
                >
                  {savingNotice ? "Posting..." : "Send Notice to Course Students"}
                </button>
              </form>

              <div className="pt-4 border-t border-[#f1f5f9] space-y-2.5">
                {announcements.map((a) => (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl bg-[#faf9f6] border border-[#e2e8f0] text-xs"
                  >
                    <span className="font-bold text-[#8c6a0f]">{a.courseName}: </span>
                    <span className="text-[#0a1128]">{a.message}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-[#e2e8f0] shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#c59b27]" />
                <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                  Faculty Password Security
                </h2>
              </div>
              <form onSubmit={handleChangePassword} className="space-y-3">
                <input
                  type="password"
                  required
                  value={passForm.currentPassword}
                  onChange={(e) =>
                    setPassForm({ ...passForm, currentPassword: e.target.value })
                  }
                  placeholder="Current Password"
                  className="form-input text-xs"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passForm.newPassword}
                  onChange={(e) =>
                    setPassForm({ ...passForm, newPassword: e.target.value })
                  }
                  placeholder="New Password (min 6 characters)"
                  className="form-input text-xs"
                />
                <button
                  type="submit"
                  className="btn-primary py-2.5 px-5 text-xs uppercase tracking-wider"
                >
                  Update Password
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Teacher App Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-[#e2e8f0] grid grid-cols-4"
      >
        {[
          { id: "students" as const, label: "Students", icon: Users },
          { id: "projects" as const, label: "Projects", icon: FolderGit2 },
          { id: "notes" as const, label: "Notes", icon: FileText },
          { id: "notices" as const, label: "Notices", icon: Bell },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center py-2.5 gap-1 text-[10px] font-bold cursor-pointer ${
                active ? "text-[#c59b27] bg-[#fcf9f0]" : "text-[#64748b]"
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
