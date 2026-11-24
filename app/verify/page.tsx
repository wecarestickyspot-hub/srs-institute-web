import type { Metadata } from "next";
import Link from "next/link";
import CertificateSection from "@/components/CertificateSection";
import {
  ChevronRight,
  ShieldCheck,
  Award,
  FileCheck,
  Building2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Verify Student Certificate Online | SRS Computer Institute Sikar",
  description:
    "Instantly check and verify official student certificates issued by SRS Computer Institute, Sikar. Enter Certificate ID or student roll number for verified authentication.",
  alternates: {
    canonical: "https://srscomputerinstitute.in/verify",
  },
};

export default function VerifyPage() {
  return (
    <main className="flex-grow bg-[#faf9f6]">
      {/* Page Header */}
      <section className="bg-gradient-to-b from-[#ffffff] to-[#faf9f6] py-12 border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748b] mb-4">
            <Link href="/" className="hover:text-[#c59b27] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
            <span className="text-[#0a1128] font-bold">Certificate Verification</span>
          </nav>

          <div className="max-w-3xl">
            <div className="badge-gold mb-3.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#c59b27]" />
              <span>Official Verification Portal</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0a1128] tracking-tight mb-4">
              Online Certificate Verification
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Verify the authenticity of credentials earned by students at SRS Computer Institute. Enter the unique Certificate ID printed on the certificate for real-time authentication.
            </p>
          </div>
        </div>
      </section>

      {/* Main Interactive Verification Component */}
      <CertificateSection standalone={true} />

      {/* Verification Trust & Employer Information */}
      <section className="py-14 bg-white border-t border-[#e2e8f0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-[#0a1128] mb-2">
              For Employers, Universities & Recruiters
            </h2>
            <p className="text-xs text-[#64748b]">
              Every certificate issued by SRS Computer Institute undergoes rigorous evaluation and practical lab assessments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-3">
                <FileCheck className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Tamper-Proof Records
              </h3>
              <p className="text-xs text-[#64748b] leading-relaxed">
                Certificate IDs are uniquely tied to student database records including final grade, completion date, and course syllabus.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-3">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Practical Capstone Tested
              </h3>
              <p className="text-xs text-[#64748b] leading-relaxed">
                Certificates are only awarded after the student successfully completes all practical lab assignments and a final project.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-3">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Institutional Verification
              </h3>
              <p className="text-xs text-[#64748b] leading-relaxed">
                Corporate HR teams needing formal verification letters can email us directly at srsdigitalvision3380@gmail.com.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
