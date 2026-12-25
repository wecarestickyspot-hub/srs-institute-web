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
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0a1128] text-[#cbd5e1] border-t border-[#1e293b]">
      {/* Upper Footer: Highlights Bar */}
      <div className="border-b border-white/10 bg-[#0f172a]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#c59b27]/15 border border-[#c59b27]/30 flex items-center justify-center flex-shrink-0 text-[#dfb743]">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">Govt. Registered</h4>
                <p className="text-xs text-[#94a3b8] mt-0.5">Industry Recognized Certifications</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#c59b27]/15 border border-[#c59b27]/30 flex items-center justify-center flex-shrink-0 text-[#dfb743]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">Instant Online Verification</h4>
                <p className="text-xs text-[#94a3b8] mt-0.5">Secure QR & Roll Number Check</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#c59b27]/15 border border-[#c59b27]/30 flex items-center justify-center flex-shrink-0 text-[#dfb743]">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">100% Practical Classes</h4>
                <p className="text-xs text-[#94a3b8] mt-0.5">Individual PC & Real Live Projects</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-[#c59b27]/15 border border-[#c59b27]/30 flex items-center justify-center flex-shrink-0 text-[#dfb743]">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">Sakpura Mohlla, Sikar</h4>
                <p className="text-xs text-[#94a3b8] mt-0.5">Near Getwell Hospital Campus</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Institute Brand Info */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-3.5 mb-5 group">
              <div className="relative w-11 h-11 rounded-full overflow-hidden border-2 border-[#c59b27] shadow-md flex-shrink-0">
                <Image
                  src="/logo.jpg"
                  alt="SRS Computer Institute Sikar"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div>
                <span className="font-heading font-extrabold text-xl text-white tracking-tight group-hover:text-[#dfb743] transition-colors">
                  SRS Computer Institute
                </span>
                <span className="block text-[11px] font-semibold text-[#c59b27] uppercase tracking-wider">
                  Sakpura Mohlla, Sikar (Raj.)
                </span>
              </div>
            </Link>

            <p className="text-sm text-[#94a3b8] leading-relaxed mb-6 max-w-sm">
              Empowering students in Sikar with practical computer education, software engineering, data analytics, accounting, and creative multimedia tools for real-world job readiness.
            </p>

            <div className="flex flex-col gap-2.5 text-xs text-[#cbd5e1]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#16a34a]"></span>
                <span>Affiliated to Industry Certified Curriculums</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#c59b27]"></span>
                <span>Established 2024 · 1,000+ Students Trained</span>
              </div>
            </div>
          </div>

          {/* Popular Courses */}
          <div>
            <h4 className="text-xs font-bold text-[#c59b27] uppercase tracking-widest mb-4">
              Featured Courses
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm">
              {[
                { name: "AI Dev & Automation (1st Jan)", slug: "ai-powered-development-automation" },
                { name: "Data Analytics", slug: "data-analytics" },
                { name: "Full Stack Dev", slug: "full-stack-development" },
                { name: "Tally Prime with GST", slug: "tally-erp-gst" },
                { name: "UI / UX Design", slug: "ui-ux-design" },
                { name: "Digital Marketing", slug: "digital-marketing" },
                { name: "Python Programming", slug: "python-programming" },
              ].map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="text-[#94a3b8] hover:text-[#dfb743] transition-colors flex items-center gap-1.5"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-[#c59b27]" />
                    <span>{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-[#c59b27] uppercase tracking-widest mb-4">
              Quick Links
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm">
              {[
                { name: "All 20 Courses", href: "/courses" },
                { name: "About Institute", href: "/about" },
                { name: "Verify Certificate", href: "/verify" },
                { name: "Admission Enquiry", href: "/admission" },
                { name: "Contact & Location", href: "/contact" },
                { name: "Privacy Policy", href: "/privacy-policy" },
                { name: "Terms & Conditions", href: "/terms" },
                { name: "Student App Login", href: "/student/login" },
                { name: "Teacher Portal", href: "/teacher/login" },
                { name: "Admin Portal", href: "/admin" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#94a3b8] hover:text-white transition-colors flex items-center gap-1.5"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-white/30" />
                    <span>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-xs font-bold text-[#c59b27] uppercase tracking-widest mb-4">
              Get in Touch
            </h4>
            <ul className="flex flex-col gap-4 text-xs text-[#cbd5e1]">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#c59b27] flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  Near Getwell Hospital, Sakpura Mohlla, Sikar, Rajasthan 332001
                </span>
              </li>

              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#c59b27] flex-shrink-0" />
                <a
                  href="tel:+919057683380"
                  className="font-bold text-white hover:text-[#dfb743] transition-colors"
                >
                  +91 9057683380
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#c59b27] flex-shrink-0" />
                <a
                  href="mailto:srsdigitalvision3380@gmail.com"
                  className="hover:text-white transition-colors"
                >
                  srsdigitalvision3380@gmail.com
                </a>
              </li>

              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#c59b27] flex-shrink-0 mt-0.5" />
                <span>
                  Monday – Saturday: 9:00 AM – 7:00 PM<br />
                  <span className="text-[#94a3b8]">(Sunday: Prior Appointment)</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/10 bg-[#060b1a] py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748b]">
          <p>© {new Date().getFullYear()} SRS Computer Institute, Sikar. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-[#cbd5e1] transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/terms" className="hover:text-[#cbd5e1] transition-colors">
              Terms of Service
            </Link>
            <span>•</span>
            <Link href="/verify" className="text-[#c59b27] hover:underline font-semibold">
              Verify Certificate
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
