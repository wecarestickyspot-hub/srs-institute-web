import type { Metadata } from "next";
import CoursesSection from "@/components/CoursesSection";
import CourseFinder from "@/components/CourseFinder";
import CourseComparison from "@/components/CourseComparison";
import Link from "next/link";
import { ChevronRight, Award, Monitor, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "All Computer & IT Courses in Sikar | Data Analytics, Web Dev, Python, Tally",
  description:
    "Explore all 18+ job-oriented computer training courses at SRS Computer Institute Near Getwell Hospital, Sakpura Mohlla, Sikar. Practical labs, certified faculty, and industry recognized certificates.",
  alternates: {
    canonical: "https://srscomputerinstitute.in/courses",
  },
};

export default function CoursesPage() {
  return (
    <main className="flex-grow bg-[#faf9f6]">
      {/* Page Hero & Breadcrumb */}
      <section className="bg-gradient-to-b from-[#ffffff] to-[#faf9f6] py-12 border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748b] mb-4">
            <Link href="/" className="hover:text-[#c59b27] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
            <span className="text-[#0a1128] font-bold">Courses</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0a1128] tracking-tight mb-4">
                Explore All 20 Computer & IT Courses
              </h1>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                From beginner computer fundamentals to advanced Data Science, Full Stack Web Development, and Cyber Security. Every course includes 100% practical lab practice on modern machines and verifiable certifications.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
              <a
                href="#compare-courses"
                className="px-4 py-2.5 rounded-xl bg-[#0a1128] hover:bg-[#1e293b] text-white text-xs font-bold transition whitespace-nowrap"
              >
                Compare Courses
              </a>
              <a
                href="#course-finder"
                className="px-4 py-2.5 rounded-xl bg-white border border-[#cbd5e1] hover:border-[#c59b27] text-[#0a1128] text-xs font-bold transition whitespace-nowrap"
              >
                Find My Course
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Side-by-Side Comparison Up Front (Easy to Find!) */}
      <section className="py-10 bg-[#faf9f6] border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CourseComparison />
        </div>
      </section>

      {/* Main Filterable Courses Catalog */}
      <CoursesSection isFullPage={true} />

      {/* Interactive Course Finder */}
      <section className="py-12 bg-[#faf9f6] border-t border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CourseFinder />
        </div>
      </section>

      {/* Curriculum Highlights Bar */}
      <section className="py-14 bg-white border-t border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-4">
                <Monitor className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-base text-[#0a1128] mb-2">
                Individual PC for Every Student
              </h3>
              <p className="text-xs text-[#64748b] leading-relaxed">
                We maintain a strict 1:1 computer ratio in our air-conditioned labs in Sakpura Mohlla, Sikar so you spend maximum time coding and designing.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-base text-[#0a1128] mb-2">
                Verifiable Institute Certificate
              </h3>
              <p className="text-xs text-[#64748b] leading-relaxed">
                Receive an authentic certificate with online verification code, recognized by private employers and IT companies across India.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-base text-[#0a1128] mb-2">
                2-Day Free Demo Sessions
              </h3>
              <p className="text-xs text-[#64748b] leading-relaxed">
                Attend 2 days of real classes before paying any fees. Test the faculty teaching style, lab atmosphere, and curriculum depth.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
