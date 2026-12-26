"use client";

import { useState } from "react";
import {
  Building2,
  CalendarOff,
  CheckCircle2,
  GraduationCap,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";

export interface ManagedHolidayItem {
  id: string;
  date: string;
  reason: string;
  scope: string; // "ALL" | "COURSE" | "TEACHER"
  courseSlug: string | null;
  courseName: string | null;
  teacherId: string | null;
  teacherName: string | null;
  createdByRole: string;
}

interface CourseOption {
  slug: string;
  name: string;
}

interface TeacherOption {
  id: string;
  name: string;
}

interface HolidayManagerCardProps {
  mode: "ADMIN" | "TEACHER";
  todayIST: string;
  holidays: ManagedHolidayItem[];
  courses: CourseOption[];
  teachers?: TeacherOption[];
  currentTeacherId?: string;
  onChanged: () => Promise<void>;
}

const ADMIN_REASON_PRESETS = [
  "Diwali",
  "Holi",
  "Institute Closed",
  "Maintenance Day",
  "Faculty on Leave",
];

const TEACHER_REASON_PRESETS = [
  "Institute Closed",
  "Faculty on Leave",
  "Class Rescheduled",
  "Diwali",
  "Holi",
];

function formatBadgeDate(dateStr: string): { day: string; monthYear: string } {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return {
    day: String(d).padStart(2, "0"),
    monthYear: new Intl.DateTimeFormat("en-IN", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(dt),
  };
}

export default function HolidayManagerCard({
  mode,
  todayIST,
  holidays,
  courses,
  teachers = [],
  currentTeacherId,
  onChanged,
}: HolidayManagerCardProps) {
  const [scope, setScope] = useState<"ALL" | "COURSE" | "TEACHER">(
    mode === "ADMIN" ? "ALL" : "TEACHER"
  );
  const [date, setDate] = useState(todayIST);
  const [courseSlug, setCourseSlug] = useState(courses[0]?.slug || "");
  const [teacherId, setTeacherId] = useState(teachers[0]?.id || "");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "idle" | "success" | "error";
    text: string;
  }>({ type: "idle", text: "" });

  const endpoint = mode === "ADMIN" ? "/api/admin/holidays" : "/api/teacher/holidays";
  const presets = mode === "ADMIN" ? ADMIN_REASON_PRESETS : TEACHER_REASON_PRESETS;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      setFeedback({ type: "error", text: "Please select a date." });
      return;
    }
    if (!reason.trim()) {
      setFeedback({ type: "error", text: "Please enter or tap a reason." });
      return;
    }

    setSaving(true);
    setFeedback({ type: "idle", text: "" });
    try {
      const payload =
        mode === "ADMIN"
          ? {
              date,
              reason: reason.trim(),
              scope,
              courseSlug: scope === "COURSE" ? courseSlug : undefined,
              teacherId: scope === "TEACHER" ? teacherId : undefined,
            }
          : {
              date,
              reason: reason.trim(),
              scope: scope === "ALL" ? "ALL" : "TEACHER",
              courseSlug: scope === "ALL" ? undefined : courseSlug || "ALL",
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setFeedback({
        type: json.success ? "success" : "error",
        text: json.message || (json.success ? "Saved!" : "Could not save."),
      });
      if (json.success) {
        setReason("");
        await onChanged();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setFeedback({ type: "idle", text: "" });
    try {
      const res = await fetch(`${endpoint}?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      setFeedback({
        type: json.success ? "success" : "error",
        text: json.message || "Updated.",
      });
      if (json.success) await onChanged();
    } catch {
      setFeedback({ type: "error", text: "Could not remove entry." });
    }
  };

  return (
    <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#c59b27]/30 shadow-[0_12px_36px_-12px_rgba(10,17,40,0.12)] space-y-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0284c7] via-[#c59b27] to-[#dfb743]" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0a1128] to-[#1e293b] text-[#dfb743] flex items-center justify-center flex-shrink-0 shadow-md">
            <CalendarOff className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#8c6a0f]">
              {mode === "ADMIN"
                ? "Institute Holiday & Class-Off Control"
                : "My Batch Class-Off Manager"}
            </span>
            <h3 className="font-heading font-extrabold text-lg sm:text-xl text-[#0a1128] leading-tight">
              {mode === "ADMIN"
                ? "Mark Holiday or Cancelled Class"
                : "Cancel a Class / Mark Leave"}
            </h3>
            <p className="text-xs text-[#64748b] mt-0.5">
              Works for today, future festivals, and forgotten past dates — auto-removes false{" "}
              <strong>ABSENT</strong> from student calendars &amp; %.
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200 self-start sm:self-center">
          {holidays.length} Saved
        </span>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSave}
        className="p-4 sm:p-5 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] space-y-4"
      >
        {/* Scope Pills (Admin & Teacher) */}
        <div className="flex flex-wrap gap-2">
          {(mode === "ADMIN"
            ? [
                { id: "ALL" as const, label: "Whole Institute Holiday", icon: Building2 },
                { id: "COURSE" as const, label: "Specific Course Off", icon: GraduationCap },
                { id: "TEACHER" as const, label: "Faculty / Teacher Off", icon: Users },
              ]
            : [
                { id: "TEACHER" as const, label: "Only My Class / Course Off", icon: Users },
                { id: "ALL" as const, label: "Whole Institute Holiday", icon: Building2 },
              ]
          ).map((opt) => {
            const Icon = opt.icon;
            const active = scope === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScope(opt.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  active
                    ? opt.id === "ALL"
                      ? "bg-sky-600 text-white border-sky-600 shadow-sm"
                      : "bg-[#0a1128] text-[#dfb743] border-[#0a1128] shadow-sm"
                    : "bg-white text-[#475569] border-[#cbd5e1] hover:border-[#c59b27]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-3">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#475569] mb-1">
              Date (Past / Today / Future)
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-[#cbd5e1] bg-white text-xs font-bold text-[#0a1128] outline-none focus:border-[#c59b27]"
            />
          </div>

          {((mode === "TEACHER" && scope === "TEACHER") || scope === "COURSE") && (
            <div className="sm:col-span-4">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                {mode === "TEACHER" ? "Apply To Course" : "Select Course"}
              </label>
              <select
                value={courseSlug}
                onChange={(e) => setCourseSlug(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#cbd5e1] bg-white text-xs font-semibold text-[#0a1128] outline-none focus:border-[#c59b27]"
              >
                {mode === "TEACHER" && (
                  <option value="ALL">All My Assigned Students</option>
                )}
                {courses.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {mode === "ADMIN" && scope === "TEACHER" && (
            <div className="sm:col-span-4">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                Select Faculty Teacher
              </label>
              <select
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#cbd5e1] bg-white text-xs font-semibold text-[#0a1128] outline-none focus:border-[#c59b27]"
              >
                {teachers.length === 0 ? (
                  <option value="">No teachers registered</option>
                ) : (
                  teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          <div
            className={scope === "ALL" ? "sm:col-span-6" : "sm:col-span-5"}
          >
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#475569] mb-1">
              Reason (Shown to Students)
            </label>
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Diwali, Institute Closed, Faculty on Leave"
              className="w-full px-3 py-2.5 rounded-xl border border-[#cbd5e1] bg-white text-xs text-[#0a1128] outline-none focus:border-[#c59b27]"
            />
          </div>

          <div className="sm:col-span-3 flex items-end">
            <button
              type="submit"
              disabled={saving || (mode === "ADMIN" && scope === "TEACHER" && !teacherId)}
              className="btn-primary w-full py-2.5 px-4 text-xs justify-center disabled:opacity-50"
            >
              <CalendarOff className="w-3.5 h-3.5" />
              <span>
                {saving
                  ? "Saving..."
                  : scope === "ALL"
                  ? "Mark Holiday"
                  : "Mark Class Off"}
              </span>
            </button>
          </div>
        </div>

        {/* Quick Reason Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748b] mr-1">
            Quick Fill:
          </span>
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setReason(p)}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-[#cbd5e1] text-[#475569] hover:border-[#c59b27] hover:text-[#8c6a0f] transition-colors cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {feedback.type !== "idle" && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                : "bg-red-50 border border-red-200 text-red-700"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </form>

      {/* Saved Holidays & Class-Off List */}
      {holidays.length === 0 ? (
        <div className="py-8 text-center rounded-2xl border border-dashed border-[#cbd5e1] bg-[#faf9f6] text-xs text-[#64748b]">
          No Institute Holidays or Class-Off dates added yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
          {holidays.map((h) => {
            const { day, monthYear } = formatBadgeDate(h.date);
            const isInstitute = h.scope === "ALL";
            const canDelete =
              mode === "ADMIN" ||
              h.scope === "ALL" ||
              h.teacherId === currentTeacherId;

            return (
              <div
                key={h.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${
                  isInstitute
                    ? "bg-sky-50/60 border-sky-200"
                    : "bg-amber-50/50 border-amber-200"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0 border ${
                      isInstitute
                        ? "bg-white border-sky-200 text-sky-900"
                        : "bg-white border-amber-200 text-amber-900"
                    }`}
                  >
                    <span className="text-base font-black leading-none">{day}</span>
                    <span className="text-[9px] font-bold uppercase mt-0.5 opacity-80">
                      {monthYear}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          isInstitute
                            ? "bg-sky-600 text-white"
                            : "bg-amber-500 text-white"
                        }`}
                      >
                        {isInstitute ? "HOLIDAY" : "CLASS OFF"}
                      </span>
                      <span className="text-[11px] font-semibold text-[#64748b] truncate">
                        {isInstitute
                          ? `Whole Institute${
                              h.createdByRole === "TEACHER" && h.teacherName
                                ? ` · by ${h.teacherName}`
                                : ""
                            }`
                          : h.scope === "COURSE"
                          ? h.courseName || h.courseSlug
                          : `${h.teacherName || "Faculty"}${
                              h.courseName ? ` · ${h.courseName}` : ""
                            }`}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-[#0a1128] mt-1 truncate">
                      {h.reason}
                    </p>
                  </div>
                </div>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(h.id)}
                    className="p-2 rounded-xl bg-white border border-[#cbd5e1] text-[#64748b] hover:text-red-600 hover:border-red-200 flex-shrink-0 cursor-pointer"
                    title="Remove Holiday / Class Off"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
