"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, GitCompare, X } from "lucide-react";
import { coursesData } from "@/data/courses";

export default function CourseComparison() {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    "data-analytics",
    "python-programming",
  ]);

  const addCourse = (slug: string) => {
    if (!slug || selectedSlugs.includes(slug) || selectedSlugs.length >= 3) return;
    setSelectedSlugs((prev) => [...prev, slug]);
  };

  const removeCourse = (slug: string) => {
    setSelectedSlugs((prev) => prev.filter((s) => s !== slug));
  };

  const selectedCourses = selectedSlugs
    .map((slug) => coursesData.find((c) => c.slug === slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const remainingOptions = coursesData.filter(
    (c) => !selectedSlugs.includes(c.slug)
  );

  return (
    <section
      id="compare-courses"
      className="bg-white rounded-3xl border border-[#e2e8f0] p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#f1f5f9] text-[#0a1128] flex items-center justify-center flex-shrink-0">
            <GitCompare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading font-extrabold text-lg sm:text-xl text-[#0a1128]">
              Compare Courses Side-by-Side
            </h2>
            <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">
              Select up to 3 courses to compare duration, level, tools, and career paths.
            </p>
          </div>
        </div>

        {selectedSlugs.length < 3 && (
          <select
            aria-label="Add course to comparison"
            value=""
            onChange={(e) => addCourse(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#cbd5e1] bg-[#faf9f6] text-xs font-bold text-[#0a1128] cursor-pointer"
          >
            <option value="">+ Add course ({selectedSlugs.length}/3)</option>
            {remainingOptions.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {selectedCourses.length === 0 ? (
        <div className="py-10 text-center rounded-2xl bg-[#faf9f6] border border-dashed border-[#cbd5e1] text-xs text-[#64748b]">
          Choose at least one course from the dropdown above to start comparing.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e2e8f0]">
                <th className="py-3 pr-4 w-36 font-bold text-[#64748b] uppercase tracking-wider text-[11px]">
                  Feature
                </th>
                {selectedCourses.map((course) => (
                  <th key={course.slug} className="py-3 px-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-heading font-extrabold text-sm text-[#0a1128]">
                        {course.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCourse(course.slug)}
                        aria-label={`Remove ${course.name}`}
                        className="p-1 text-[#94a3b8] hover:text-red-600 cursor-pointer flex-shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f5f9]">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-[#475569]">Category</td>
                {selectedCourses.map((c) => (
                  <td key={c.slug} className="py-3.5 px-4 font-semibold text-[#8c6a0f]">
                    {c.category}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-[#475569]">Duration</td>
                {selectedCourses.map((c) => (
                  <td key={c.slug} className="py-3.5 px-4 font-bold text-[#0a1128]">
                    {c.duration}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-[#475569]">Level</td>
                {selectedCourses.map((c) => (
                  <td key={c.slug} className="py-3.5 px-4 text-[#334155]">
                    {c.level}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-[#475569]">Key Tools</td>
                {selectedCourses.map((c) => (
                  <td key={c.slug} className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      {c.tools.slice(0, 6).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded bg-[#f1f5f9] text-[#334155] text-[11px] font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-[#475569]">Career Roles</td>
                {selectedCourses.map((c) => (
                  <td key={c.slug} className="py-3.5 px-4 text-[#475569] leading-relaxed">
                    {c.careerRoles.slice(0, 4).join(" · ")}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-[#475569]">Action</td>
                {selectedCourses.map((c) => (
                  <td key={c.slug} className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/courses/${c.slug}`}
                        className="px-3 py-1.5 rounded-lg border border-[#cbd5e1] text-[11px] font-bold text-[#0a1128] hover:border-[#0a1128]"
                      >
                        View Course
                      </Link>
                      <Link
                        href={`/admission?course=${encodeURIComponent(c.slug)}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0a1128] text-white text-[11px] font-bold hover:bg-[#1e293b]"
                      >
                        <span>Enquire</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
