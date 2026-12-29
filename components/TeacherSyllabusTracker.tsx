"use client";

import { useState } from "react";
import { CheckCircle2, Layers } from "lucide-react";
import { coursesData } from "@/data/courses";

export interface CourseModuleProgressItem {
  courseSlug: string;
  moduleIndex: number;
  moduleTitle: string;
  completed: boolean;
  updatedBy?: string;
}

interface TeacherSyllabusTrackerProps {
  courses: { slug: string; name: string }[];
  progress: CourseModuleProgressItem[];
  onUpdated: () => Promise<void>;
}

export default function TeacherSyllabusTracker({
  courses,
  progress,
  onUpdated,
}: TeacherSyllabusTrackerProps) {
  const [selectedSlug, setSelectedSlug] = useState(courses[0]?.slug || "");
  const [busyIndex, setBusyIndex] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState("");

  const courseData = coursesData.find((c) => c.slug === selectedSlug);
  const modules = courseData?.curriculum || [];

  const doneSet = new Set(
    progress
      .filter((p) => p.courseSlug === selectedSlug && p.completed)
      .map((p) => p.moduleIndex)
  );
  const doneCount = modules.filter((_, i) => doneSet.has(i)).length;
  const pct = modules.length > 0 ? Math.round((doneCount / modules.length) * 100) : 0;

  const toggleModule = async (idx: number, title: string, nextCompleted: boolean) => {
    setBusyIndex(idx);
    setStatusMsg("");
    try {
      const res = await fetch("/api/teacher/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseSlug: selectedSlug,
          moduleIndex: idx,
          moduleTitle: title,
          completed: nextCompleted,
        }),
      });
      const json = await res.json();
      setStatusMsg(json.message || "");
      if (json.success) {
        await onUpdated();
      }
    } finally {
      setBusyIndex(null);
    }
  };

  if (courses.length === 0) return null;

  return (
    <section className="bg-white rounded-2xl border border-[#e2e8f0] p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#f0fdfa] text-[#0d9488] flex items-center justify-center flex-shrink-0">
            <Layers className="w-[18px] h-[18px]" />
          </div>
          <div>
            <h2 className="font-heading font-bold text-sm text-[#0f172a]">
              Syllabus Progress Tracker
            </h2>
            <p className="text-xs text-[#64748b]">
              Tick completed modules — students see live progress in their app.
            </p>
          </div>
        </div>

        <select
          aria-label="Select course for syllabus tracking"
          value={selectedSlug}
          onChange={(e) => {
            setSelectedSlug(e.target.value);
            setStatusMsg("");
          }}
          className="px-3 py-2 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs font-semibold text-[#0f172a]"
        >
          {courses.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {modules.length === 0 ? (
        <p className="text-xs text-[#64748b]">No syllabus modules found for this course.</p>
      ) : (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#475569]">Course completion</span>
              <span className="tabular-nums text-[#0f766e]">
                {doneCount}/{modules.length} modules ({pct}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-[#f1f5f9] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0d9488] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {statusMsg && (
            <p className="text-[11px] font-semibold text-[#0f766e]">{statusMsg}</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {modules.map((mod, idx) => {
              const isDone = doneSet.has(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={busyIndex === idx}
                  onClick={() => toggleModule(idx, mod.module, !isDone)}
                  className={`text-left p-3 rounded-xl border flex items-center gap-2.5 transition cursor-pointer disabled:opacity-60 ${
                    isDone
                      ? "bg-[#f0fdfa] border-[#99f6e4] text-[#0f766e]"
                      : "bg-[#f8fafc] border-[#e2e8f0] hover:border-[#cbd5e1] text-[#334155]"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-[#0d9488] flex-shrink-0" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border-2 border-[#cbd5e1] flex-shrink-0" />
                  )}
                  <span className="text-xs font-semibold truncate">{mod.module}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
