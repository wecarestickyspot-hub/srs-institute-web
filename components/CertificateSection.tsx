"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  Printer,
  Award,
  Phone,
  Calendar,
  User,
  BookOpen,
} from "lucide-react";

interface VerificationData {
  certId: string;
  studentName: string;
  course: string;
  issueDate: string;
  grade: string;
}

export default function CertificateSection({
  initialId = "",
  standalone = false,
}: {
  initialId?: string;
  standalone?: boolean;
}) {
  const [certId, setCertId] = useState<string>(initialId);
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<{
    searched: boolean;
    found: boolean;
    data?: VerificationData;
    message?: string;
  }>({ searched: false, found: false });

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const trimmed = certId.trim().toUpperCase();
    if (!trimmed) {
      setResult({
        searched: true,
        found: false,
        message: "Please enter a Certificate ID to verify.",
      });
      return;
    }

    setLoading(true);
    setResult({ searched: false, found: false });

    try {
      const res = await fetch(`/api/verify?id=${encodeURIComponent(trimmed)}`);
      const data = await res.json();

      if (data.found && data.data) {
        setResult({
          searched: true,
          found: true,
          data: data.data,
        });
      } else {
        setResult({
          searched: true,
          found: false,
          message: data.message || `No certificate record found for ID: ${trimmed}`,
        });
      }
    } catch {
      setResult({
        searched: true,
        found: false,
        message: "Network error. Please check your connection or contact our helpline.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      id="certificate"
      className={`py-16 lg:py-24 ${standalone ? "bg-[#ffffff]" : "bg-[#faf9f6] border-y border-[#e2e8f0]"}`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="badge-gold mb-3.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#c59b27]" />
            <span>Instant Authenticity Check</span>
          </div>
          <h2 className="section-title mb-4">
            Verify Student Certificate
          </h2>
          <p className="section-subtitle mx-auto">
            Employers, colleges, and students can instantly verify the authenticity of certificates issued by SRS Computer Institute, Sikar.
          </p>
        </div>

        {/* Verification Card Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#c59b27]/30 shadow-xl relative overflow-hidden">
          {/* Top Gold Accent Line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#b8860b] via-[#c59b27] to-[#dfb743]" />

          {/* Form */}
          <form onSubmit={handleVerify} className="max-w-2xl mx-auto">
            <label
              htmlFor="certificateIdInput"
              className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-2.5"
            >
              Enter Certificate ID / Roll Number
            </label>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#94a3b8]" />
                <input
                  id="certificateIdInput"
                  type="text"
                  value={certId}
                  onChange={(e) => setCertId(e.target.value.toUpperCase())}
                  placeholder="e.g. SRS2026001 or SRS20252601"
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border-2 border-[#cbd5e1] focus:border-[#c59b27] focus:ring-4 focus:ring-[#c59b27]/15 outline-none font-mono text-base font-semibold tracking-wider text-[#0f172a] transition-all"
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary py-3.5 px-8 font-bold text-sm tracking-wide uppercase justify-center"
              >
                {loading ? "Verifying..." : "Verify Online →"}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs text-[#64748b] mt-3">
              <span>Certificate ID is printed on the bottom-right of your official certificate.</span>
              <button
                type="button"
                onClick={() => {
                  setCertId("SRS2026001");
                }}
                className="text-[#c59b27] hover:underline font-semibold mt-1 sm:mt-0"
              >
                Sample Verified ID: SRS2026001
              </button>
            </div>
          </form>

          {/* Result Area */}
          {loading && (
            <div className="mt-8 p-8 text-center bg-[#faf9f6] rounded-2xl border border-[#e2e8f0]">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-[#c59b27] border-t-transparent mb-3"></div>
              <p className="text-sm font-semibold text-[#0a1128]">
                Searching institute database records...
              </p>
            </div>
          )}

          {result.searched && result.found && result.data && (
            <div
              id="printable-certificate"
              className="mt-8 p-6 sm:p-8 rounded-2xl bg-[#ffffff] border-2 border-[#c59b27] shadow-lg relative animate-drawer"
            >
              {/* Verified Badge Header */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-[#f1f5f9]">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#16a34a]/15 text-[#16a34a] flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="font-heading font-extrabold text-lg sm:text-xl text-[#0a1128]">
                      Certificate Authenticated & Verified
                    </h3>
                    <p className="text-xs text-[#16a34a] font-semibold">
                      Official SRS Computer Institute Record
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] text-xs font-bold text-[#0f172a] hover:bg-[#f1f5f9] transition-colors"
                >
                  <Printer className="w-4 h-4 text-[#c59b27]" />
                  <span>Print Record</span>
                </button>
              </div>

              {/* Certificate Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 py-6">
                <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#f1f5f9]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#c59b27]" />
                    <span>Student Full Name</span>
                  </div>
                  <div className="text-lg font-extrabold text-[#0a1128]">
                    {result.data.studentName}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#f1f5f9]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-1 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-[#c59b27]" />
                    <span>Certificate ID</span>
                  </div>
                  <div className="text-lg font-mono font-extrabold text-[#c59b27]">
                    {result.data.certId}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#f1f5f9]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-1 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#c59b27]" />
                    <span>Course Completed</span>
                  </div>
                  <div className="text-base font-extrabold text-[#0a1128]">
                    {result.data.course}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#f1f5f9]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#c59b27]" />
                    <span>Issue Date & Grade</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#0a1128]">
                      {result.data.issueDate}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#c59b27] text-white text-xs font-extrabold">
                      Grade: {result.data.grade}
                    </span>
                  </div>
                </div>
              </div>

              {/* Issuing Authority Signature Bar */}
              <div className="pt-4 border-t border-[#f1f5f9] flex flex-col sm:flex-row items-center justify-between text-xs text-[#64748b] gap-2">
                <span>
                  Issued By: <strong>SRS Computer Institute</strong> · Sanjay Restaurant Wali Gali, Piprali Road, Sikar (Raj.)
                </span>
                <span className="text-[#16a34a] font-bold">Valid & Active</span>
              </div>
            </div>
          )}

          {result.searched && !result.found && (
            <div className="mt-8 p-6 sm:p-8 rounded-2xl bg-red-50 border border-red-200 text-center animate-drawer">
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
                <XCircle className="w-7 h-7" />
              </div>
              <h3 className="text-base font-extrabold text-red-800 mb-1">
                Certificate Record Not Found
              </h3>
              <p className="text-xs text-red-600 max-w-md mx-auto mb-4">
                {result.message ||
                  "The certificate ID entered could not be verified in our official student database. Please check for typos."}
              </p>
              <div className="flex items-center justify-center gap-2 text-xs text-[#475569]">
                <span>Need verification assistance?</span>
                <a
                  href="tel:+919057683380"
                  className="font-bold text-[#c59b27] hover:underline flex items-center gap-1"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call +91 9057683380</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
