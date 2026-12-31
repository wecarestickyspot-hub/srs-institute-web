"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { coursesData, courseCategories } from "@/data/courses";
import CourseThumbnail from "@/components/CourseThumbnail";
import {
  Globe,
  Code,
  BarChart3,
  Receipt,
  Layers,
  Palette,
  Cpu,
  Box,
  Image as ImageIcon,
  Video,
  TrendingUp,
  Compass,
  Building,
  Table,
  Monitor,
  Database,
  ShieldCheck,
  Wrench,
  Clock,
  Search,
} from "lucide-react";

// Icon mapping helper with strong component typing
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe,
  Code,
  BarChart3,
  Receipt,
  Layers,
  Palette,
  Cpu,
  Box,
  Image: ImageIcon,
  Video,
  TrendingUp,
  Compass,
  Building,
  Table,
  Monitor,
  Database,
  ShieldCheck,
  Wrench,
};

export default function CoursesSection({ isFullPage = false }: { isFullPage?: boolean }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredCourses = useMemo(() => {
    return coursesData.filter((c) => {
      const matchesCategory =
        selectedCategory === "All" ||
        (selectedCategory === "Popular"
          ? Boolean(c.isPopular || c.badge.toLowerCase().includes("popular"))
          : c.category === selectedCategory);
      const matchesSearch =
        searchQuery.trim() === "" ||
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.tools.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <section id="courses" className="py-12 lg:py-16 bg-[#ffffff]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-9">
          <div className="badge-gold mb-3.5">
            <span>Industry-Recognized Curriculum</span>
          </div>
          <h2 className="section-title mb-4">
            Explore Job-Oriented Computer Courses
          </h2>
          <p className="section-subtitle mx-auto">
            Practical, career-focused courses engineered to prepare you for real-world software, data analytics, accounting, and creative design careers in Rajasthan and beyond.
          </p>
        </div>

        {/* Controls: Category Pills & Live Search */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
            {courseCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-[#c59b27] text-white shadow-md shadow-[#c59b27]/30"
                      : "bg-[#f8fafc] text-[#475569] hover:bg-[#f1f5f9] border border-[#e2e8f0]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses or tools (e.g. Python, Excel)..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-full border border-[#cbd5e1] focus:border-[#c59b27] focus:ring-2 focus:ring-[#c59b27]/20 outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#94a3b8] hover:text-[#0f172a]"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Courses Count Bar */}
        <div className="flex items-center justify-between text-xs text-[#64748b] mb-6 pb-3 border-b border-[#f1f5f9]">
          <span>
            Showing <strong className="text-[#0a1128] font-bold">{filteredCourses.length}</strong> of{" "}
            {coursesData.length} courses
          </span>
          {selectedCategory !== "All" && (
            <span className="font-semibold text-[#8c6a0f]">Category: {selectedCategory}</span>
          )}
        </div>

        {/* Course Cards Grid */}
        {filteredCourses.length === 0 ? (
          <div className="text-center py-16 bg-[#faf9f6] rounded-2xl border border-dashed border-[#cbd5e1]">
            <p className="text-base font-bold text-[#0f172a] mb-2">No matching courses found</p>
            <p className="text-xs text-[#64748b] mb-4">Try clearing your search query or choosing another category.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="btn-secondary text-xs font-bold py-2 px-4"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((c) => {
              const IconComponent = iconMap[c.icon] || Globe;
              return (
                <div
                  key={c.slug}
                  className="card-hover-gold rounded-2xl overflow-hidden flex flex-col justify-between relative group bg-white"
                >
                  {/* Crisp 16:9 Vector Course Banner */}
                  <Link href={`/courses/${c.slug}`} className="block">
                    <CourseThumbnail
                      slug={c.slug}
                      badge={c.badge}
                      isPopular={c.isPopular}
                      batchStart={c.batchStart}
                      category={c.category}
                    />
                  </Link>

                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                    {/* Card Content */}
                    <div>
                      <div className="flex items-center gap-2.5 mb-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#fcf9f0] border border-[#c59b27]/30 flex items-center justify-center text-[#c59b27] flex-shrink-0">
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <h3 className="font-heading font-extrabold text-base sm:text-lg text-[#0a1128] group-hover:text-[#c59b27] transition-colors leading-snug">
                          <Link href={`/courses/${c.slug}`}>{c.name}</Link>
                        </h3>
                      </div>

                      {/* Short Description */}
                      <p className="text-xs text-[#64748b] leading-relaxed mb-3.5 line-clamp-2">
                        {c.shortDesc}
                      </p>

                      {/* Tools Chips */}
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {c.tools.slice(0, 4).map((tool, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#f1f5f9] text-[#334155]"
                          >
                            {tool}
                          </span>
                        ))}
                        {c.tools.length > 4 && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-[#f1f5f9] text-[#64748b]">
                            +{c.tools.length - 4}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Bottom: Duration, Level & CTA Links */}
                    <div className="pt-3.5 border-t border-[#f1f5f9]">
                      <div className="flex items-center justify-between text-xs text-[#64748b] mb-3.5">
                        <span className="flex items-center gap-1.5 font-semibold text-[#0f172a]">
                          <Clock className="w-3.5 h-3.5 text-[#c59b27]" />
                          {c.duration}
                        </span>
                        <span className="font-medium px-2 py-0.5 rounded bg-[#f8fafc] border border-[#e2e8f0]">
                          {c.level}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href={`/courses/${c.slug}`}
                          className="btn-secondary text-xs font-bold py-2 px-3 text-center justify-center"
                        >
                          Details
                        </Link>
                        <Link
                          href={`/admission?course=${encodeURIComponent(c.name)}`}
                          className="btn-primary text-xs font-bold py-2 px-3 text-center justify-center"
                        >
                          Enquire
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Banner if on Homepage */}
        {!isFullPage && (
          <div className="mt-14 p-6 sm:p-8 rounded-2xl bg-[#0a1128] text-white flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-heading font-extrabold text-xl text-white mb-1">
                Not sure which course fits your career goals?
              </h3>
              <p className="text-xs text-[#cbd5e1] max-w-xl">
                Get free 1-on-1 counseling from our senior faculty members. We evaluate your background and recommend the optimal learning path.
              </p>
            </div>
            <Link
              href="/admission"
              className="btn-primary whitespace-nowrap text-xs font-bold uppercase tracking-wider py-3 px-6 shadow-md"
            >
              Get Free Career Guidance
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
