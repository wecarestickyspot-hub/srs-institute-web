import Link from "next/link";
import { Home, BookOpen, ShieldCheck, Phone } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex-grow flex items-center justify-center py-20 px-4 bg-[#f8fafc]">
      <div className="max-w-lg w-full text-center bg-white rounded-3xl p-8 sm:p-12 border border-[#e2e8f0] shadow-xl relative overflow-hidden">
        {/* Top Gold Accent Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#334155]" />

        <div className="w-20 h-20 rounded-full bg-[#f1f5f9] border-2 border-[#cbd5e1] flex items-center justify-center mx-auto mb-6 text-[#0f172a]">
          <span className="text-3xl font-black">404</span>
        </div>

        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#0a1128] mb-3">
          Page Not Found
        </h1>

        <p className="text-xs sm:text-sm text-[#64748b] leading-relaxed mb-8">
          The page you are looking for might have been moved, renamed, or is temporarily unavailable. Let&apos;s get you back on track.
        </p>

        {/* Quick Links Navigation */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs font-bold text-[#0a1128] hover:border-[#0f172a] hover:bg-[#f1f5f9] transition-colors"
          >
            <Home className="w-4 h-4 text-[#0f172a]" />
            <span>Institute Home</span>
          </Link>

          <Link
            href="/courses"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs font-bold text-[#0a1128] hover:border-[#0f172a] hover:bg-[#f1f5f9] transition-colors"
          >
            <BookOpen className="w-4 h-4 text-[#0f172a]" />
            <span>View All Courses</span>
          </Link>

          <Link
            href="/verify"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs font-bold text-[#0a1128] hover:border-[#0f172a] hover:bg-[#f1f5f9] transition-colors"
          >
            <ShieldCheck className="w-4 h-4 text-[#0f172a]" />
            <span>Verify Certificate</span>
          </Link>

          <Link
            href="/admission"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-xs font-bold text-[#0a1128] hover:border-[#0f172a] hover:bg-[#f1f5f9] transition-colors"
          >
            <span className="text-[#0f172a] font-bold">★</span>
            <span>Apply for Admission</span>
          </Link>
        </div>

        <div className="pt-6 border-t border-[#f1f5f9] text-xs text-[#64748b] flex items-center justify-center gap-2">
          <span>Need direct help?</span>
          <a
            href="tel:+919057683380"
            className="font-bold text-[#0f172a] hover:underline flex items-center gap-1"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call +91 9057683380</span>
          </a>
        </div>
      </div>
    </main>
  );
}
