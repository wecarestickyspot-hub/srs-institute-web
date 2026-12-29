"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarCheck,
  CalendarOff,
  Eye,
  EyeOff,
  FileText,
  FolderGit2,
  GraduationCap,
  Lock,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import { PwaInstallPrompt } from "@/components/PwaManager";

type LoginRole = "student" | "teacher";

function UnifiedAppLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole: LoginRole =
    searchParams.get("role") === "teacher" ? "teacher" : "student";

  const [role, setRole] = useState<LoginRole>(initialRole);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isTeacher = role === "teacher";

  const handleRoleSwitch = (next: LoginRole) => {
    if (next === role || loading) return;
    setRole(next);
    setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || !password) {
      setError(
        "Please enter your registered 10-digit mobile number and password."
      );
      return;
    }

    setError("");
    setLoading(true);

    try {
      const endpoint = isTeacher ? "/api/teacher/login" : "/api/student/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim(), password }),
      });

      const data = await res.json();
      if (data.success) {
        router.push(isTeacher ? "/teacher" : "/student");
        router.refresh();
      } else {
        setError(data.message || "Invalid mobile number or password.");
      }
    } catch {
      setError("Network error. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const studentFeatures = [
    {
      icon: CalendarCheck,
      title: "Automatic GPS Attendance",
      desc: "Mark presence inside campus with monthly absent & holiday calendar.",
    },
    {
      icon: FileText,
      title: "Categorized Class Notes",
      desc: "Download .md, .txt, PDF & code packs sorted by subject.",
    },
    {
      icon: FolderGit2,
      title: "Projects & Feedback",
      desc: "Submit lab projects and read reviews from your faculty.",
    },
    {
      icon: Award,
      title: "Verified Certificate",
      desc: "Unlock and print your official certificate after completion.",
    },
  ];

  const teacherFeatures = [
    {
      icon: Users,
      title: "Assigned Students Only",
      desc: "Mark daily & bulk attendance, export monthly CSV registers.",
    },
    {
      icon: FileText,
      title: "Multi-File Notes Upload",
      desc: "Share categorized .md, .txt, PDF & practice files in one go.",
    },
    {
      icon: CalendarOff,
      title: "Holidays & Class Off",
      desc: "Mark whole-institute holidays or cancel your own batch in 1 click.",
    },
    {
      icon: ShieldCheck,
      title: "Isolated Faculty Access",
      desc: "Separate encrypted session — student and teacher data stay private.",
    },
  ];

  const features = isTeacher ? teacherFeatures : studentFeatures;

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-[#0f172a] flex flex-col">
      {/* Minimal Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#0f172a] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Institute website</span>
        </Link>

        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full border transition-colors ${
            isTeacher
              ? "bg-[#f0fdfa] text-[#0f766e] border-[#99f6e4]"
              : "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{isTeacher ? "Faculty Studio" : "Student App"}</span>
        </span>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-10 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Context Panel (Desktop) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col space-y-8 pr-4">
            <div className="flex items-center gap-3.5">
              <div className="relative w-12 h-12 rounded-2xl overflow-hidden ring-1 ring-[#e2e8f0] shadow-sm flex-shrink-0">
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
                <p className="font-heading font-bold text-lg text-[#0f172a] leading-tight">
                  SRS Computer Institute
                </p>
                <p className="text-xs text-[#64748b]">
                  Sikar · Unified Learning PWA
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-heading font-extrabold text-3xl tracking-tight text-[#0f172a] leading-tight">
                {isTeacher
                  ? "Your teaching studio, organized in one place."
                  : "Your classes, notes, and attendance — ready anytime."}
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed max-w-lg">
                {isTeacher
                  ? "Manage your assigned students, upload categorized study material, mark holidays, and broadcast notices from mobile or desktop."
                  : "Switch seamlessly to check in on campus, download daily notes, submit projects, and track your certificate progress."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {features.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-4 rounded-2xl bg-white border border-[#e5e9f0] space-y-1.5"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                        isTeacher
                          ? "bg-[#f0fdfa] text-[#0d9488]"
                          : "bg-[#eff6ff] text-[#2563eb]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-bold text-[#0f172a]">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#64748b] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="w-full max-w-md mx-auto lg:col-span-6 space-y-4">
            <PwaInstallPrompt />

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5e9f0] shadow-[0_12px_40px_rgba(15,23,42,0.06)] space-y-6">
              {/* Brand Mark (Mobile) + Title */}
              <div className="text-center space-y-2">
                <div className="lg:hidden relative w-14 h-14 rounded-2xl overflow-hidden ring-1 ring-[#e2e8f0] shadow-sm mx-auto">
                  <Image
                    src="/logo.jpg"
                    alt="SRS Computer Institute"
                    fill
                    sizes="56px"
                    className="object-cover"
                    priority
                  />
                </div>
                <h1 className="font-heading font-bold text-2xl tracking-tight text-[#0f172a]">
                  {isTeacher ? "Teacher sign in" : "Student sign in"}
                </h1>
                <p className="text-xs text-[#64748b]">
                  {isTeacher
                    ? "Access your assigned batches, notes & reviews"
                    : "Open your private classes, attendance & notes"}
                </p>
              </div>

              {/* Sliding Role Toggle Switch (Student | Teacher) */}
              <div
                role="tablist"
                aria-label="Choose account type"
                className="relative grid grid-cols-2 p-1 rounded-2xl bg-[#f1f5f9] border border-[#e2e8f0]"
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-xl bg-white shadow-sm border border-[#e2e8f0]/80 transition-transform duration-300 ease-out ${
                    isTeacher ? "translate-x-full" : "translate-x-0"
                  }`}
                />
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isTeacher}
                  onClick={() => handleRoleSwitch("student")}
                  className={`relative z-10 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    !isTeacher ? "text-[#1d4ed8]" : "text-[#64748b] hover:text-[#0f172a]"
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Student</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isTeacher}
                  onClick={() => handleRoleSwitch("teacher")}
                  className={`relative z-10 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    isTeacher ? "text-[#0f766e]" : "text-[#64748b] hover:text-[#0f172a]"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>Teacher</span>
                </button>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="appPhoneInput"
                    className="block text-xs font-semibold text-[#334155] mb-1.5"
                  >
                    {isTeacher
                      ? "Faculty mobile number"
                      : "Registered mobile number"}
                  </label>
                  <div className="relative">
                    <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
                    <input
                      id="appPhoneInput"
                      type="tel"
                      inputMode="numeric"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:bg-white focus:outline-none focus:ring-2 transition tabular-nums ${
                        isTeacher
                          ? "focus:ring-[#0d9488]/25 focus:border-[#0d9488]"
                          : "focus:ring-[#2563eb]/25 focus:border-[#2563eb]"
                      }`}
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="appPasswordInput"
                    className="block text-xs font-semibold text-[#334155] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
                    <input
                      id="appPasswordInput"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        isTeacher
                          ? "Enter faculty password"
                          : "Enter student password"
                      }
                      className={`w-full pl-10 pr-11 py-3 rounded-xl bg-[#f8fafc] border border-[#e2e8f0] text-sm text-[#0f172a] placeholder:text-[#94a3b8] focus:bg-white focus:outline-none focus:ring-2 transition ${
                        isTeacher
                          ? "focus:ring-[#0d9488]/25 focus:border-[#0d9488]"
                          : "focus:ring-[#2563eb]/25 focus:border-[#2563eb]"
                      }`}
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#0f172a] cursor-pointer"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3.5 px-5 rounded-xl text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-60 ${
                    isTeacher
                      ? "bg-[#0d9488] hover:bg-[#0f766e]"
                      : "bg-[#2563eb] hover:bg-[#1d4ed8]"
                  }`}
                >
                  <span>
                    {loading
                      ? "Signing in..."
                      : isTeacher
                      ? "Open Teacher Studio"
                      : "Open Student App"}
                  </span>
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>

              <div className="pt-4 border-t border-[#f1f5f9] space-y-2.5 text-center">
                <p className="text-[11px] text-[#64748b] leading-relaxed">
                  {isTeacher
                    ? "Faculty accounts are strictly isolated. Student & teacher sessions use separate encrypted cookies."
                    : "Accounts are created by SRS Institute after enrollment. Each student can view only their own private records."}
                </p>
                <a
                  href="tel:+919057683380"
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold hover:underline ${
                    isTeacher ? "text-[#0f766e]" : "text-[#1d4ed8]"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Forgot password? Call +91 9057683380</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function StudentLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f6f9] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-[3px] border-[#2563eb] border-t-transparent animate-spin" />
        </div>
      }
    >
      <UnifiedAppLoginContent />
    </Suspense>
  );
}
