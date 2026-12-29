"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Printer, ShieldCheck } from "lucide-react";

interface StudentIdCardProps {
  fullName: string;
  rollNo: string;
  courseName: string;
  batchTiming: string;
  admissionDate: string;
  status: string;
  certId?: string | null;
}

function getInitials(name: string): string {
  const parts = (name || "S").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function StudentIdCard({
  fullName,
  rollNo,
  courseName,
  batchTiming,
  admissionDate,
  status,
  certId,
}: StudentIdCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    async function generateQr() {
      try {
        const QRCode = await import("qrcode");
        // Public-safe payload: NEVER include phone number, email, or private credentials
        const verifyUrl = certId
          ? `https://srscomputerinstitute.in/verify?id=${encodeURIComponent(certId)}`
          : `https://srscomputerinstitute.in/verify`;
        const dataUrl = await QRCode.toDataURL(verifyUrl, {
          width: 140,
          margin: 1,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        if (!cancelled) setQrDataUrl(dataUrl);
      } catch {
        // fail gracefully without blocking ID card render
      }
    }
    void generateQr();
    return () => {
      cancelled = true;
    };
  }, [certId]);

  const initials = getInitials(fullName);

  return (
    <div className="space-y-4">
      <div className="w-full max-w-md mx-auto rounded-3xl overflow-hidden border border-[#e2e8f0] shadow-[0_12px_36px_rgba(15,23,42,0.1)] bg-white print:shadow-none print:border-[#cbd5e1]">
        {/* Top Brand Band */}
        <div className="bg-[#0f172a] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-10 h-10 rounded-xl overflow-hidden ring-1 ring-white/25 flex-shrink-0">
              <Image
                src="/logo.jpg"
                alt="SRS Computer Institute"
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-bold text-sm leading-tight truncate">
                SRS Computer Institute
              </p>
              <p className="text-[11px] text-[#94a3b8] truncate">
                Sakpura Mohlla, Sikar
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold uppercase tracking-wider text-emerald-300 border border-white/15 flex-shrink-0">
            <ShieldCheck className="w-3 h-3" />
            ID Card
          </span>
        </div>

        {/* Student Body */}
        <div className="p-5 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#2563eb] text-white font-heading font-extrabold text-xl flex items-center justify-center flex-shrink-0 shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="font-heading font-extrabold text-lg text-[#0f172a] truncate leading-tight">
              {fullName}
            </p>
            <p className="text-xs font-semibold text-[#2563eb] truncate">
              {courseName}
            </p>
            <p className="text-xs text-[#475569] tabular-nums">
              Roll No: <strong className="text-[#0f172a]">{rollNo}</strong>
            </p>
          </div>
        </div>

        {/* Metadata + Local QR */}
        <div className="px-5 pb-5 pt-3 border-t border-[#f1f5f9] flex items-center justify-between gap-4">
          <dl className="space-y-1.5 text-xs min-w-0">
            <div>
              <dt className="text-[#64748b] text-[10px] uppercase font-bold tracking-wider">
                Batch Timing
              </dt>
              <dd className="font-semibold text-[#0f172a] truncate">
                {batchTiming}
              </dd>
            </div>
            <div className="flex items-center gap-4">
              <div>
                <dt className="text-[#64748b] text-[10px] uppercase font-bold tracking-wider">
                  Joined
                </dt>
                <dd className="font-semibold text-[#0f172a] tabular-nums">
                  {admissionDate}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748b] text-[10px] uppercase font-bold tracking-wider">
                  Status
                </dt>
                <dd className="font-bold text-emerald-700">{status}</dd>
              </div>
            </div>
          </dl>

          <div className="flex flex-col items-center gap-1 flex-shrink-0">
            <div className="w-[78px] h-[78px] rounded-xl border border-[#e2e8f0] bg-white p-1 flex items-center justify-center">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt="Institute verification QR code"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full bg-[#f1f5f9] rounded-lg animate-pulse" />
              )}
            </div>
            <span className="text-[9px] font-bold text-[#64748b] uppercase tracking-wider">
              Scan Verify
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-center print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] text-xs font-bold text-[#0f172a] transition cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print / Save ID Card</span>
        </button>
      </div>
    </div>
  );
}
