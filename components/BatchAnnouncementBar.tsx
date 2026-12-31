"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

export default function BatchAnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="bg-[#0f172a] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-9 py-1.5 flex items-center justify-center gap-3 text-xs relative">
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 pr-6 text-center">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Admissions Open
          </span>
          <span className="text-slate-300">
            New AI-Powered Development &amp; Automation Batch
          </span>
          <Link
            href="/admission?course=ai-powered-development-automation"
            className="inline-flex items-center gap-1 font-bold text-[#60a5fa] hover:text-white underline underline-offset-2 transition-colors whitespace-nowrap"
          >
            <span>Book Free Demo</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
