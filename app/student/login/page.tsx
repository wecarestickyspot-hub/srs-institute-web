"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { PwaInstallPrompt } from "@/components/PwaManager";

export default function StudentLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || !password) {
      setError("Please enter your registered 10-digit mobile number and password.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/student/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim(), password }),
      });

      const data = await res.json();
      if (data.success) {
        router.push("/student");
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

  return (
    <div className="min-h-screen flex flex-col justify-center items-center py-8 px-4 bg-gradient-to-b from-[#0a1128] via-[#131d3b] to-[#0a1128]">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1] hover:text-[#dfb743] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Institute Website</span>
          </Link>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#dfb743] bg-white/10 px-3 py-1 rounded-full border border-[#c59b27]/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Private Student App</span>
          </span>
        </div>

        <PwaInstallPrompt />

        <div className="bg-white rounded-3xl p-7 sm:p-9 border border-[#c59b27]/30 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#b8860b] via-[#c59b27] to-[#dfb743]" />

          <div className="text-center mb-7">
            <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-[#c59b27] shadow-md mx-auto mb-3.5">
              <Image
                src="/logo.jpg"
                alt="SRS Computer Institute"
                fill
                sizes="64px"
                className="object-cover"
                priority
              />
            </div>
            <h1 className="font-heading font-extrabold text-2xl text-[#0a1128]">
              SRS Student Portal
            </h1>
            <p className="text-xs font-semibold text-[#64748b] mt-1">
              Sign in with your registered mobile number & password
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2.5 animate-drawer">
              <ShieldAlert className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="studentPhoneInput"
                className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5"
              >
                Registered Mobile Number
              </label>
              <div className="relative">
                <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
                <input
                  id="studentPhoneInput"
                  type="tel"
                  inputMode="numeric"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter 10-digit mobile number"
                  className="form-input pl-10"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="studentPasswordInput"
                className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
                <input
                  id="studentPasswordInput"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your student password"
                  className="form-input pl-10 pr-10"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#0f172a]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 justify-center font-bold text-xs uppercase tracking-wider shadow-lg mt-2"
            >
              {loading ? "Signing In..." : "Open My Student App →"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#f1f5f9] text-center space-y-2">
            <p className="text-[11px] text-[#64748b] leading-relaxed">
              Account access is created exclusively by SRS Institute Admin after enrollment. Each student can view only their own private course, attendance & certificate records.
            </p>
            <a
              href="tel:+919057683380"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8c6a0f] hover:underline"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Forgot password? Call Office: +91 9057683380</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
