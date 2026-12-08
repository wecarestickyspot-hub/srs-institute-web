"use client";

import Image from "next/image";
import Link from "next/link";
import { Award, CheckCircle2, ExternalLink, Printer, ShieldCheck } from "lucide-react";

export interface CertificateDetails {
  certId: string;
  studentName: string;
  course: string;
  issueDate: string;
  grade: string;
  rollNo?: string;
}

export default function PrintableCertificate({
  certificate,
}: {
  certificate: CertificateDetails;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2 text-xs font-bold text-[#15803d]">
          <CheckCircle2 className="w-4 h-4" />
          <span>Verified Official Certificate Ready</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/verify?id=${encodeURIComponent(certificate.certId)}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#cbd5e1] bg-white hover:bg-[#f8fafc] text-xs font-bold text-[#0a1128]"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#8c6a0f]" />
            <span>Public Verify Link</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0a1128] hover:bg-[#1e293b] text-white text-xs font-bold shadow cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#dfb743]" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Official Certificate Layout */}
      <div
        id="printable-certificate"
        className="bg-white rounded-2xl p-6 sm:p-10 border-4 border-double border-[#c59b27] shadow-xl relative overflow-hidden"
      >
        {/* Subtle Corner Accents */}
        <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-[#0a1128]/20 rounded-tl-xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-[#0a1128]/20 rounded-br-xl pointer-events-none" />

        {/* Institute Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-[#e2e8f0] text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-[#c59b27] shadow flex-shrink-0">
              <Image
                src="/logo.jpg"
                alt="SRS Computer Institute"
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-xl sm:text-2xl text-[#0a1128]">
                SRS Computer Institute
              </h3>
              <p className="text-xs font-semibold text-[#8c6a0f] uppercase tracking-wider">
                Sanjay Restaurant Wali Gali, Piprali Road, Sikar (Raj.)
              </p>
            </div>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-[#fcf9f0] border border-[#c59b27]/40 text-center">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-[#64748b]">
              Certificate No.
            </span>
            <span className="font-mono font-extrabold text-sm text-[#0a1128]">
              {certificate.certId}
            </span>
          </div>
        </div>

        {/* Certificate Body */}
        <div className="py-8 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fcf9f0] border border-[#c59b27]/30 text-[#8c6a0f] text-[11px] font-bold uppercase tracking-widest mb-4">
            <Award className="w-3.5 h-3.5" />
            <span>Certificate of Completion</span>
          </div>

          <p className="text-xs sm:text-sm text-[#475569] uppercase tracking-wider font-semibold">
            This is to proudly certify that
          </p>

          <h4 className="font-heading font-extrabold text-2xl sm:text-4xl text-[#0a1128] my-3 capitalize">
            {certificate.studentName}
          </h4>

          {certificate.rollNo && (
            <p className="text-xs font-mono text-[#64748b] mb-3">
              Roll No: <strong className="text-[#0a1128]">{certificate.rollNo}</strong>
            </p>
          )}

          <p className="text-xs sm:text-sm text-[#475569] max-w-xl mx-auto leading-relaxed">
            has successfully completed the practical training and evaluation requirements for the professional course in
          </p>

          <div className="mt-4 inline-block px-6 py-3 rounded-2xl bg-[#0a1128] text-white font-heading font-extrabold text-base sm:text-xl shadow-md">
            {certificate.course}
          </div>
        </div>

        {/* Metadata & Signatures */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#e2e8f0] text-center sm:text-left items-end">
          <div>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
              Date of Issue
            </span>
            <span className="text-sm font-bold text-[#0a1128]">{certificate.issueDate}</span>
          </div>

          <div className="sm:text-center">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
              Grade Awarded
            </span>
            <span className="inline-block mt-0.5 px-3 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-extrabold text-sm">
              Grade: {certificate.grade}
            </span>
          </div>

          <div className="sm:text-right">
            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803d] mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Digitally Verified</span>
            </div>
            <p className="text-xs font-bold text-[#0a1128]">Director, SRS Institute</p>
            <p className="text-[10px] text-[#64748b]">
              Verify at srscomputerinstitute.in/verify
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
