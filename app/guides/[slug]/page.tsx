import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, Clock } from "lucide-react";
import { careerGuides } from "@/data/guides";
import { coursesData } from "@/data/courses";

export function generateStaticParams() {
  return careerGuides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const guide = careerGuides.find((g) => g.slug === slug);
  if (!guide) {
    return { title: "Guide Not Found" };
  }
  return {
    title: `${guide.title} | SRS Computer Institute`,
    description: guide.summary,
    alternates: {
      canonical: `https://srscomputerinstitute.in/guides/${guide.slug}`,
    },
  };
}

export default async function GuideDetailPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const guide = careerGuides.find((g) => g.slug === slug);
  if (!guide) notFound();

  const related = guide.relatedCourses
    .map((s) => coursesData.find((c) => c.slug === s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.summary,
    datePublished: guide.publishedDate,
    publisher: {
      "@type": "EducationalOrganization",
      name: "SRS Computer Institute",
      url: "https://srscomputerinstitute.in",
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://srscomputerinstitute.in" },
      { "@type": "ListItem", position: 2, name: "Career Guides", item: "https://srscomputerinstitute.in/guides" },
      {
        "@type": "ListItem",
        position: 3,
        name: guide.title,
        item: `https://srscomputerinstitute.in/guides/${guide.slug}`,
      },
    ],
  };

  return (
    <main className="flex-grow bg-[#f8fafc] py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <article className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-[#64748b]"
        >
          <Link href="/" className="hover:text-[#0f172a]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
          <Link href="/guides" className="hover:text-[#0f172a]">
            Career Guides
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
          <span className="text-[#0a1128] font-bold truncate max-w-[220px]">
            {guide.category}
          </span>
        </nav>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-bold px-3 py-1 rounded-full bg-[#f1f5f9] text-[#334155] border border-[#e2e8f0]">
              {guide.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[#64748b]">
              <Clock className="w-3.5 h-3.5" />
              {guide.readTime}
            </span>
          </div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-4xl text-[#0a1128] tracking-tight leading-tight">
            {guide.title}
          </h1>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            {guide.summary}
          </p>
        </header>

        <div className="bg-white rounded-3xl border border-[#e2e8f0] p-6 sm:p-8 space-y-8">
          {guide.sections.map((sec, idx) => (
            <section key={idx} className="space-y-3">
              <h2 className="font-heading font-extrabold text-lg sm:text-xl text-[#0a1128]">
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, pIdx) => (
                <p
                  key={pIdx}
                  className="text-sm text-[#334155] leading-relaxed"
                >
                  {p}
                </p>
              ))}
              {sec.bullets && (
                <ul className="space-y-2 pt-1 text-sm text-[#334155]">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0f172a] mt-2 flex-shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
              Related Courses at SRS Sikar
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {related.map((course) => (
                <Link
                  key={course.slug}
                  href={`/courses/${course.slug}`}
                  className="p-5 rounded-2xl bg-white border border-[#e2e8f0] hover:border-[#0f172a] transition flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-sm text-[#0a1128]">
                      {course.name}
                    </p>
                    <p className="text-xs text-[#64748b] mt-0.5">
                      {course.duration} · {course.level}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#0f172a] flex-shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href="/guides"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#475569] hover:text-[#0a1128]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All career guides</span>
          </Link>
          <Link
            href="/admission"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0a1128] hover:bg-[#1e293b] text-white text-xs font-bold"
          >
            <span>Book free counseling</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </article>
    </main>
  );
}
