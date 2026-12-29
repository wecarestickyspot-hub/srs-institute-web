"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Phone,
  GraduationCap,
  ChevronRight,
  Smartphone,
} from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "All Courses", href: "/courses" },
  { label: "Career Guides", href: "/guides" },
  { label: "About Institute", href: "/about" },
  { label: "Verify Certificate", href: "/verify" },
  { label: "Admissions", href: "/admission" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-[#ffffff]/95 backdrop-blur-md shadow-[0_4px_20px_rgba(15,23,42,0.08)] border-b border-[#e2e8f0]"
          : "bg-[#ffffff] border-b border-[#f1f5f9]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Institute Branding */}
          <Link
            href="/"
            className="flex items-center gap-3.5 group text-decoration-none"
            aria-label="SRS Computer Institute"
          >
            <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#c59b27] shadow-[0_2px_10px_rgba(197,155,39,0.25)] flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/logo.jpg"
                alt="SRS Computer Institute Logo"
                fill
                sizes="48px"
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-extrabold text-lg sm:text-xl text-[#0a1128] tracking-tight group-hover:text-[#c59b27] transition-colors leading-tight">
                SRS Computer Institute
              </span>
              <span className="text-[11px] font-semibold text-[#8c6a0f] tracking-widest uppercase flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] inline-block"></span>
                Sakpura Mohlla, Sikar
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Main Navigation">
            {navLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "text-[#c59b27] bg-[#fcf9f0]"
                      : "text-[#334155] hover:text-[#c59b27] hover:bg-[#f8fafc]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              href="/student/login"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[#0a1128] hover:text-[#c59b27] transition-colors bg-[#fcf9f0] border border-[#c59b27]/35 rounded-xl"
              title="Student Portal & PWA App Login"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#c59b27]" />
              <span>Student App</span>
            </Link>

            <a
              href="tel:+919057683380"
              className="hidden xl:flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-[#0a1128] hover:text-[#c59b27] transition-colors bg-[#f8fafc] border border-[#e2e8f0] rounded-xl hover:border-[#c59b27]/40"
              title="Call Helpline"
            >
              <Phone className="w-3.5 h-3.5 text-[#c59b27]" />
              <span>+91 9057683380</span>
            </a>

            <Link
              href="/admission"
              className="btn-primary text-xs font-bold tracking-wide uppercase px-4 py-2.5 rounded-xl flex items-center gap-1.5"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Enroll Now</span>
            </Link>
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href="tel:+919057683380"
              className="p-2 text-[#0a1128] hover:text-[#c59b27] rounded-lg border border-[#e2e8f0] sm:hidden"
              aria-label="Call Institute Helpline"
            >
              <Phone className="w-5 h-5 text-[#c59b27]" />
            </a>

            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2.5 rounded-xl border border-[#cbd5e1] text-[#0f172a] hover:bg-[#f1f5f9] focus:outline-none focus:ring-2 focus:ring-[#c59b27]"
              aria-expanded={isMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {isMenuOpen ? <X className="w-6 h-6 text-[#0f172a]" /> : <Menu className="w-6 h-6 text-[#0f172a]" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown Drawer */}
      {isMenuOpen && (
        <div className="lg:hidden border-t border-[#e2e8f0] bg-[#ffffff] px-4 pt-3 pb-6 shadow-xl animate-drawer">
          <div className="flex flex-col gap-1 mb-4">
            {navLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                    isActive
                      ? "text-[#c59b27] bg-[#fcf9f0] border-l-4 border-[#c59b27]"
                      : "text-[#1e293b] hover:bg-[#f8fafc] hover:text-[#c59b27]"
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#94a3b8]" />
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#f1f5f9] flex flex-col gap-2.5">
            <Link
              href="/student/login"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#c59b27]/40 font-bold text-sm text-[#0a1128] bg-[#fcf9f0]"
            >
              <Smartphone className="w-4 h-4 text-[#c59b27]" />
              Student App Login (Attendance)
            </Link>

            <Link
              href="/admission"
              onClick={() => setIsMenuOpen(false)}
              className="btn-primary w-full py-3.5 text-center justify-center font-bold text-sm tracking-wide"
            >
              <GraduationCap className="w-4 h-4" />
              Apply for Admission / Free Demo
            </Link>

            <a
              href="tel:+919057683380"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-[#cbd5e1] font-bold text-sm text-[#0f172a] bg-[#f8fafc]"
            >
              <Phone className="w-4 h-4 text-[#c59b27]" />
              Call Helpline: +91 9057683380
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
