import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { coursesData } from "@/data/courses";
import AdmissionSection from "@/components/AdmissionSection";
import {
  Clock,
  Award,
  CheckCircle2,
  ChevronRight,
  BookOpen,
  Briefcase,
  Users,
  Wrench,
  ShieldCheck,
  Phone,
  MessageCircle,
} from "lucide-react";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return coursesData.map((course) => ({
    slug: course.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const course = coursesData.find((c) => c.slug === slug);

  if (!course) {
    return {
      title: "Course Not Found",
    };
  }

  return {
    title: `${course.name} in Sikar | Duration: ${course.duration} | Practical Training`,
    description: `Learn ${course.name} at SRS Computer Institute Near Getwell Hospital, Sakpura Mohlla, Sikar. ${course.shortDesc} 100% practical lab classes, expert mentors, and verified certificate.`,
    keywords: [
      `${course.name} in Sikar`,
      `${course.name} course Sakpura Mohlla Sikar`,
      `Best ${course.name} coaching Sikar`,
      ...course.tools.map((t) => `${t} training Sikar`),
      "SRS Computer Institute Sikar",
    ],
    alternates: {
      canonical: `https://srscomputerinstitute.in/courses/${course.slug}`,
    },
    openGraph: {
      title: `${course.name} | SRS Computer Institute Sikar`,
      description: course.shortDesc,
      url: `https://srscomputerinstitute.in/courses/${course.slug}`,
      siteName: "SRS Computer Institute",
    },
  };
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const course = coursesData.find((c) => c.slug === slug);

  if (!course) {
    notFound();
  }

  // Related courses in same or similar category
  const relatedCourses = coursesData
    .filter((c) => c.slug !== course.slug)
    .slice(0, 3);

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.name,
    description: course.fullDesc,
    provider: {
      "@type": "EducationalOrganization",
      name: "SRS Computer Institute",
      url: "https://srscomputerinstitute.in",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Near Getwell Hospital, Sakpura Mohlla",
        addressLocality: "Sikar",
        addressRegion: "Rajasthan",
        postalCode: "332001",
        addressCountry: "IN",
      },
    },
    timeRequired: course.duration,
    educationalLevel: course.level,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://srscomputerinstitute.in",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Courses",
        item: "https://srscomputerinstitute.in/courses",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: course.name,
        item: `https://srscomputerinstitute.in/courses/${course.slug}`,
      },
    ],
  };

  return (
    <main className="flex-grow bg-[#f8fafc]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Course Hero & Breadcrumb */}
      <section className="bg-gradient-to-b from-[#ffffff] via-[#fcfbf7] to-[#faf9f6] py-10 lg:py-14 border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748b] mb-6">
            <Link href="/" className="hover:text-[#0f172a] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
            <Link href="/courses" className="hover:text-[#0f172a] transition-colors">
              Courses
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
            <span className="text-[#0a1128] font-bold line-clamp-1">{course.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              {/* Category & Badge */}
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="badge-gold">
                  <span>{course.category}</span>
                </span>
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#f8fafc] text-[#475569] border border-[#cbd5e1]">
                  {course.badge}
                </span>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {course.batchStart || "Admissions Open"}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0a1128] tracking-tight leading-tight mb-4">
                {course.name}
              </h1>

              {/* Short summary */}
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl mb-6">
                {course.fullDesc}
              </p>

              {/* Key Meta Badges */}
              <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-[#e2e8f0] text-xs font-semibold text-[#0f172a]">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0f172a]" />
                  <span>Duration: <strong>{course.duration}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0f172a]" />
                  <span>Level: <strong>{course.level}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#0f172a]" />
                  <span>Verifiable Certificate Included</span>
                </div>
              </div>
            </div>

            {/* Quick Action Card */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-2xl p-6 border border-[#e2e8f0] shadow-lg flex flex-col gap-4">
                <h3 className="font-heading font-extrabold text-base text-[#0a1128]">
                  Enroll in This Course
                </h3>
                <p className="text-xs text-[#64748b]">
                  Attend a 2-day free demo class at our Sakpura Mohlla, Sikar campus before finalizing your enrollment.
                </p>
                <a
                  href="#admission"
                  className="btn-primary w-full py-3.5 text-center justify-center font-bold text-xs uppercase tracking-wider"
                >
                  Apply for Free Demo Class
                </a>
                <a
                  href={`https://wa.me/919057683380?text=${encodeURIComponent(
                    `Hello SRS Institute! I want to enquire about ${course.name}${
                      course.batchStart ? ` (${course.batchStart})` : ""
                    }.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary w-full py-3 text-center justify-center font-bold text-xs border-emerald-300 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#16a34a]" />
                  <span>Enquire on WhatsApp</span>
                </a>
                <a
                  href="tel:+919057683380"
                  className="btn-secondary w-full py-3 text-center justify-center font-bold text-xs"
                >
                  <Phone className="w-3.5 h-3.5 text-[#0f172a]" />
                  <span>Call +91 9057683380</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Course Content Sections */}
      <section className="py-14 bg-white border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left 8 Columns: Curriculum & Tools */}
            <div className="lg:col-span-8 space-y-12">
              {/* Course Highlights */}
              <div>
                <h2 className="font-heading font-extrabold text-xl text-[#0a1128] mb-5 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#0f172a]" />
                  <span>Key Course Highlights</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {course.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] flex items-center gap-3"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#0f172a] flex-shrink-0"></span>
                      <span className="text-xs font-semibold text-[#1e293b]">{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tools & Software Learned */}
              <div>
                <h2 className="font-heading font-extrabold text-xl text-[#0a1128] mb-4 flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-[#0f172a]" />
                  <span>Software & Tools Mastered</span>
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {course.tools.map((tool, idx) => (
                    <span
                      key={idx}
                      className="px-3.5 py-1.5 rounded-xl bg-[#f1f5f9] border border-[#e2e8f0] text-xs font-bold text-[#334155]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              {/* Detailed Curriculum Syllabus */}
              <div>
                <h2 className="font-heading font-extrabold text-xl text-[#0a1128] mb-5 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#0f172a]" />
                  <span>
                    {course.slug === "ai-powered-development-automation"
                      ? "Course Overview & Key Modules"
                      : "Detailed Course Syllabus"}
                  </span>
                </h2>
                <div className="space-y-4">
                  {course.curriculum.map((mod, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-5 sm:p-6"
                    >
                      <h3 className="font-heading font-extrabold text-sm sm:text-base text-[#0a1128] mb-3">
                        {mod.module}
                      </h3>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#475569]">
                        {mod.topics.map((t, tidx) => (
                          <li key={tidx} className="flex items-center gap-2">
                            <span className="text-[#0f172a] font-bold">›</span>
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Who Should Join & Career Opportunities */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-[#f1f5f9]">
                <div>
                  <h3 className="font-heading font-extrabold text-base text-[#0a1128] mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#0f172a]" />
                    <span>Who Should Enroll</span>
                  </h3>
                  <ul className="space-y-2 text-xs text-[#475569]">
                    {course.whoShouldJoin.map((w, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16a34a] flex-shrink-0" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-heading font-extrabold text-base text-[#0a1128] mb-3 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#0f172a]" />
                    <span>Career & Job Opportunities</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {course.careerRoles.map((role, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md bg-white border border-[#cbd5e1] text-[11px] font-bold text-[#1e293b]"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right 4 Columns: Side Info */}
            <div className="lg:col-span-4 space-y-6">
              {/* Certificate Verification Reminder */}
              <div className="p-6 rounded-2xl bg-[#0a1128] text-white">
                <div className="w-10 h-10 rounded-xl bg-white/15 border border-[#cbd5e1] flex items-center justify-center text-[#e2e8f0] mb-4">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="font-heading font-extrabold text-base text-white mb-1.5">
                  Verifiable Certification
                </h4>
                <p className="text-xs text-[#cbd5e1] leading-relaxed mb-4">
                  Every graduate is awarded an official SRS Computer Institute certificate with online QR verification code.
                </p>
                <Link
                  href="/verify"
                  className="text-xs font-bold text-[#e2e8f0] hover:underline flex items-center gap-1"
                >
                  <span>Test Certificate Verification →</span>
                </Link>
              </div>

              {/* Lab Facilities Note */}
              <div className="p-6 rounded-2xl bg-[#f8fafc] border border-[#e2e8f0]">
                <h4 className="font-heading font-extrabold text-sm text-[#0a1128] mb-2">
                  Practical Lab Guarantee
                </h4>
                <ul className="space-y-2 text-xs text-[#64748b]">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]"></span>
                    <span>Individual computer assigned to you</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]"></span>
                    <span>High-speed Wi-Fi & modern software</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]"></span>
                    <span>Backup generator & AC classroom</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]"></span>
                    <span>Morning & Evening flexible batches</span>
                  </li>
                </ul>
              </div>

              {/* Related Courses */}
              <div className="p-6 rounded-2xl bg-white border border-[#e2e8f0]">
                <h4 className="font-heading font-extrabold text-sm text-[#0a1128] mb-4">
                  Other Popular Courses
                </h4>
                <div className="space-y-3">
                  {relatedCourses.map((rc) => (
                    <Link
                      key={rc.slug}
                      href={`/courses/${rc.slug}`}
                      className="block p-3 rounded-xl bg-[#f8fafc] hover:bg-[#f1f5f9] border border-[#f1f5f9] transition-colors"
                    >
                      <div className="font-bold text-xs text-[#0a1128] hover:text-[#0f172a]">
                        {rc.name}
                      </div>
                      <div className="text-[11px] text-[#64748b] mt-0.5 flex items-center justify-between">
                        <span>{rc.duration}</span>
                        <span className="font-semibold text-[#334155]">{rc.badge}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Embedded Pre-filled Admission Form */}
      <AdmissionSection defaultCourse={course.name} standalone={true} />
    </main>
  );
}
