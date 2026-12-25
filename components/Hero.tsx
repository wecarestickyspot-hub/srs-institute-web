import Image from "next/image";
import Link from "next/link";
import {
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Star,
} from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-8 pb-16 lg:pt-14 lg:pb-24 bg-gradient-to-b from-[#ffffff] via-[#fcfbf7] to-[#faf9f6]">
      {/* Subtle background glow effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#c59b27]/10 via-transparent to-transparent pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Heading & Value Proposition */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            {/* Admissions Banner Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#fcf9f0] border border-[#c59b27]/30 text-[#8c6a0f] text-xs font-bold tracking-wide uppercase mb-6 shadow-sm">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c59b27] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#c59b27]"></span>
              </span>
              <span>New AI Course Batch Starts 1st January · Sakpura Mohlla, Sikar</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-extrabold text-[#0a1128] tracking-tight leading-[1.14] mb-6">
              Master Practical IT,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#b8860b] via-[#c59b27] to-[#dfb743]">
                Data & Software
              </span>{" "}
              Skills in Sikar
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-2xl mb-8">
              Sikar’s trusted institute for career-oriented computer training. Learn Data Analytics, Full Stack Development, Tally Prime with GST, UI/UX, Python, and Graphic Design with 100% hands-on lab training and verifiable certifications.
            </p>

            {/* Key Value Points */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8 w-full max-w-xl text-left">
              {[
                "1:1 Dedicated PC per Student",
                "100% Practical Lab Training",
                "Online Verifiable Certificates",
                "Flexible Batch Timings",
                "Experienced Faculty Mentors",
                "Placement & Interview Support",
              ].map((point, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-[#1e293b]">
                  <CheckCircle2 className="w-4 h-4 text-[#15803d] flex-shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              <Link
                href="/admission"
                className="btn-primary w-full sm:w-auto text-sm uppercase tracking-wider font-bold py-3.5 px-7 shadow-lg shadow-[#c59b27]/25"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Apply for Admission / Demo</span>
              </Link>

              <Link
                href="/courses"
                className="btn-secondary w-full sm:w-auto text-sm font-bold py-3.5 px-6"
              >
                <span>Explore All 20 Courses</span>
                <ArrowRight className="w-4 h-4 text-[#8c6a0f]" />
              </Link>

              <Link
                href="/verify"
                className="text-xs font-bold text-[#8c6a0f] hover:text-[#0a1128] underline underline-offset-4 py-2"
              >
                Verify Certificate ID →
              </Link>
            </div>

            {/* Quick Stats Counter */}
            <div className="grid grid-cols-3 gap-6 pt-8 mt-8 border-t border-[#e2e8f0] w-full max-w-lg">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#0a1128]">20+</div>
                <div className="text-xs text-[#64748b] font-medium mt-0.5 uppercase tracking-wider">
                  Specialized Courses
                </div>
              </div>
              <div className="border-l border-[#e2e8f0] pl-6">
                <div className="text-2xl sm:text-3xl font-extrabold text-[#0a1128]">1,000+</div>
                <div className="text-xs text-[#64748b] font-medium mt-0.5 uppercase tracking-wider">
                  Students Trained
                </div>
              </div>
              <div className="border-l border-[#e2e8f0] pl-6">
                <div className="text-2xl sm:text-3xl font-extrabold text-[#8c6a0f] flex items-center gap-1">
                  <span>4.9</span>
                  <Star className="w-5 h-5 fill-[#c59b27] text-[#c59b27]" />
                </div>
                <div className="text-xs text-[#64748b] font-medium mt-0.5 uppercase tracking-wider">
                  Google Rating
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-[0_20px_50px_rgba(15,23,42,0.1)] border border-[#c59b27]/25">
              {/* Header inside Card */}
              <div className="flex items-center gap-3.5 pb-5 border-b border-[#f1f5f9]">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#c59b27] shadow-sm flex-shrink-0">
                  <Image
                    src="/logo.jpg"
                    alt="SRS Computer Institute"
                    fill
                    sizes="48px"
                    className="object-cover"
                    priority
                  />
                </div>
                <div>
                  <h2 className="font-heading font-extrabold text-[#0a1128] text-base leading-tight">
                    SRS Computer Institute
                  </h2>
                  <p className="text-xs text-[#8c6a0f] font-semibold flex items-center gap-1 mt-0.5">
                    <span>Sikar, Rajasthan</span>
                    <span>·</span>
                    <span>Est. 2024</span>
                  </p>
                </div>
              </div>

              {/* In-Demand Course Highlights */}
              <div className="py-5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] block mb-3">
                  Trending Industry Courses
                </span>
                <div className="flex flex-col gap-2.5">
                  {[
                    {
                      title: "AI-Powered Dev & Automation",
                      slug: "ai-powered-development-automation",
                      tag: "Starts 1st Jan",
                      duration: "Claude · OpenAI · ChatGPT · Antigravity",
                      badgeBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
                    },
                    {
                      title: "Data Analytics & Power BI",
                      slug: "data-analytics",
                      tag: "Hot Career",
                      duration: "6-12 Months",
                      badgeBg: "bg-amber-50 text-amber-800 border-amber-200",
                    },
                    {
                      title: "Full Stack Web Development",
                      slug: "full-stack-development",
                      tag: "Job Ready",
                      duration: "7-8 Months",
                      badgeBg: "bg-blue-50 text-blue-800 border-blue-200",
                    },
                    {
                      title: "Tally Prime with GST Returns",
                      slug: "tally-erp-gst",
                      tag: "Accounting",
                      duration: "2-3 Months",
                      badgeBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
                    },
                  ].map((item) => (
                    <Link
                      key={item.slug}
                      href={`/courses/${item.slug}`}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#faf9f6] border border-[#f1f5f9] hover:border-[#c59b27]/40 transition-colors"
                    >
                      <div>
                        <div className="font-bold text-xs text-[#0f172a]">{item.title}</div>
                        <div className="text-[11px] text-[#64748b] mt-0.5">{item.duration}</div>
                      </div>
                      <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border flex-shrink-0 ${item.badgeBg}`}>
                        {item.tag}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Certificate Verification Banner inside Card */}
              <div className="mt-2 p-4 rounded-2xl bg-gradient-to-r from-[#0a1128] to-[#1e293b] text-white flex items-center justify-between shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#c59b27]/20 border border-[#c59b27]/40 flex items-center justify-center text-[#dfb743] flex-shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-white">Online Certificate Verification</div>
                    <div className="text-[11px] text-[#cbd5e1]">Instant employer verification</div>
                  </div>
                </div>
                <Link
                  href="/verify"
                  className="text-xs font-bold text-[#dfb743] hover:text-white underline underline-offset-2 flex-shrink-0"
                >
                  Verify →
                </Link>
              </div>

              {/* Free Demo Class Callout */}
              <div className="mt-4 text-center">
                <Link
                  href="/admission"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8c6a0f] hover:underline"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Book 2-Day Free Demo Class · Near Getwell Hospital</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
