import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ShieldCheck,
  Award,
  ChevronRight,
  Smartphone,
  ExternalLink,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0a1128] text-[#cbd5e1] border-t border-[#1e293b]">
      {/* Compact Highlights Strip */}
      <div className="border-b border-white/10 bg-[#0f172a]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-[#dfb743] flex-shrink-0" />
              <div className="min-w-0">
                <p className="font-bold text-white text-xs sm:text-sm truncate">
                  Govt. Registered
                </p>
                <p className="text-[11px] text-[#94a3b8] truncate">
                  Recognized Certificates
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#dfb743] flex-shrink-0" />
              <div className="min-w-0">
                <p className="font-bold text-white text-xs sm:text-sm truncate">
                  Online Verification
                </p>
                <p className="text-[11px] text-[#94a3b8] truncate">
                  QR & Roll No Lookup
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-[#dfb743] flex-shrink-0" />
              <div className="min-w-0">
                <p className="font-bold text-white text-xs sm:text-sm truncate">
                  100% Practical Lab
                </p>
                <p className="text-[11px] text-[#94a3b8] truncate">
                  1:1 PC & Live Projects
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-[#dfb743] flex-shrink-0" />
              <div className="min-w-0">
                <p className="font-bold text-white text-xs sm:text-sm truncate">
                  Sakpura Mohlla, Sikar
                </p>
                <p className="text-[11px] text-[#94a3b8] truncate">
                  Near Getwell Hospital
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Balanced 4-Column Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-11">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand + Unified App Card */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#c59b27] flex-shrink-0">
                <Image
                  src="/logo.jpg"
                  alt="SRS Computer Institute Sikar"
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div>
                <span className="font-heading font-extrabold text-lg text-white tracking-tight group-hover:text-[#dfb743] transition-colors block leading-tight">
                  SRS Computer Institute
                </span>
                <span className="text-[11px] font-semibold text-[#c59b27] uppercase tracking-wider">
                  Sakpura Mohlla, Sikar (Raj.)
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-[#94a3b8] leading-relaxed max-w-sm">
              Practical computer training in AI, Data Analytics, Python, Web Development, Tally GST, Graphic Design, and Video Editing.
            </p>

            <Link
              href="/student/login"
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-[#c59b27]/40 text-xs font-bold text-white transition"
            >
              <Smartphone className="w-4 h-4 text-[#dfb743]" />
              <span>Student & Teacher App Login</span>
              <ChevronRight className="w-3.5 h-3.5 text-[#dfb743]" />
            </Link>
          </div>

          {/* Popular Courses */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold text-[#c59b27] uppercase tracking-widest mb-3.5">
              Popular Courses
            </h4>
            <ul className="flex flex-col gap-2 text-xs sm:text-sm">
              {[
                { name: "AI Dev & Automation", slug: "ai-powered-development-automation" },
                { name: "Data Analytics", slug: "data-analytics" },
                { name: "Python Programming", slug: "python-programming" },
                { name: "Full Stack Dev", slug: "full-stack-development" },
                { name: "Graphic Design", slug: "graphic-design" },
                { name: "Tally Prime with GST", slug: "tally-erp-gst" },
              ].map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="text-[#94a3b8] hover:text-[#dfb743] transition-colors flex items-center gap-1.5"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#c59b27]/80 flex-shrink-0" />
                    <span>{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold text-[#c59b27] uppercase tracking-widest mb-3.5">
              Explore
            </h4>
            <ul className="flex flex-col gap-2 text-xs sm:text-sm">
              {[
                { name: "All 20 Courses", href: "/courses" },
                { name: "Compare Courses", href: "/courses#compare-courses" },
                { name: "Career Guides", href: "/guides" },
                { name: "About Institute", href: "/about" },
                { name: "Verify Certificate", href: "/verify" },
                { name: "Admissions", href: "/admission" },
                { name: "Privacy & Terms", href: "/privacy-policy" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#94a3b8] hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-[#c59b27] uppercase tracking-widest mb-3.5">
              Visit Campus
            </h4>
            <ul className="flex flex-col gap-3 text-xs text-[#cbd5e1]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#c59b27] flex-shrink-0 mt-0.5" />
                <span>
                  Near Getwell Hospital, Sakpura Mohlla, Sikar, Rajasthan
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#c59b27] flex-shrink-0" />
                <a
                  href="tel:+919057683380"
                  className="hover:text-[#dfb743] transition-colors font-semibold"
                >
                  +91 9057683380
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#c59b27] flex-shrink-0" />
                <a
                  href="mailto:info@srscomputerinstitute.in"
                  className="hover:text-[#dfb743] transition-colors truncate"
                >
                  info@srscomputerinstitute.in
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#c59b27] flex-shrink-0" />
                <span>Mon–Sat · 8:00 AM – 7:00 PM</span>
              </li>
            </ul>

            <a
              href="https://www.google.com/maps/search/?api=1&query=SRS+Computer+Center+Sakpura+Mohlla+Sikar+Rajasthan"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#c59b27] hover:bg-[#b0881f] text-[#0a1128] text-xs font-bold transition mt-1"
            >
              <span>Get Directions</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#060b1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#94a3b8]">
          <p>© {new Date().getFullYear()} SRS Computer Institute, Sikar. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
