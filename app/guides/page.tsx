import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, Clock } from "lucide-react";
import { careerGuides } from "@/data/guides";

export const metadata: Metadata = {
  title: "Career Guides & Computer Course Tips in Sikar | SRS Computer Institute",
  description:
    "Practical, beginner-friendly guides on computer courses after 12th, Data Analytics vs Web Development, AI tools & automation, and Graphic Design careers in Sikar.",
  alternates: {
    canonical: "https://srscomputerinstitute.in/guides",
  },
};

export default function GuidesPage() {
  return (
    <main className="flex-grow bg-[#faf9f6]">
      <section className="bg-gradient-to-b from-white to-[#faf9f6] py-12 border-b border-[#e2e8f0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-[#64748b] mb-4"
          >
            <Link href="/" className="hover:text-[#c59b27] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
            <span className="text-[#0a1128] font-bold">Career Guides</span>
          </nav>

          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0a1128] tracking-tight mb-3">
              Career Guides for Students
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Clear, honest guides to help students and parents in Sikar choose the right computer skills and career direction.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {careerGuides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group bg-white rounded-3xl border border-[#e2e8f0] hover:border-[#c59b27]/60 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-sm hover:shadow-md transition"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-bold px-2.5 py-0.5 rounded-full bg-[#fcf9f0] text-[#8c6a0f] border border-[#c59b27]/30">
                    {guide.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#64748b]">
                    <Clock className="w-3 h-3" />
                    {guide.readTime}
                  </span>
                </div>
                <h2 className="font-heading font-extrabold text-lg sm:text-xl text-[#0a1128] group-hover:text-[#8c6a0f] transition-colors leading-snug">
                  {guide.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  {guide.summary}
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0a1128] group-hover:text-[#c59b27] transition-colors">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Read guide</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
