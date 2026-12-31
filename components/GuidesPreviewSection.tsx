import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { careerGuides } from "@/data/guides";

export default function GuidesPreviewSection() {
  const preview = careerGuides.slice(0, 3);

  return (
    <section className="py-11 lg:py-14 bg-white border-t border-[#e2e8f0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#0a1128] tracking-tight">
              Career Guides for Students
            </h2>
            <p className="text-sm text-[#475569] mt-2 leading-relaxed">
              Practical, honest guides to help you pick the right skill path after 10th, 12th, or college in Sikar.
            </p>
          </div>
          <Link
            href="/guides"
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold text-[#8c6a0f] hover:underline"
          >
            <span>View all guides</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {preview.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] hover:border-[#c59b27]/60 flex flex-col justify-between gap-4 transition"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="font-bold px-2.5 py-0.5 rounded-full bg-white text-[#8c6a0f] border border-[#c59b27]/30">
                    {guide.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#64748b]">
                    <Clock className="w-3 h-3" />
                    {guide.readTime}
                  </span>
                </div>
                <h3 className="font-heading font-extrabold text-base text-[#0a1128] group-hover:text-[#8c6a0f] transition-colors leading-snug">
                  {guide.title}
                </h3>
                <p className="text-xs text-[#475569] leading-relaxed line-clamp-3">
                  {guide.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0a1128] group-hover:text-[#c59b27]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Read guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
