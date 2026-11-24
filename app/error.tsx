"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Runtime client error:", error);
  }, [error]);

  return (
    <main className="flex-grow flex items-center justify-center py-20 px-4 bg-[#faf9f6]">
      <div className="max-w-md w-full text-center bg-white rounded-3xl p-8 sm:p-10 border border-red-200 shadow-xl">
        <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-5">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <h1 className="font-heading font-extrabold text-2xl text-[#0a1128] mb-2">
          Something went wrong
        </h1>

        <p className="text-xs sm:text-sm text-[#64748b] leading-relaxed mb-8">
          An unexpected error occurred while loading this page. You can try refreshing or returning to the homepage.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
          <button
            type="button"
            onClick={() => reset()}
            className="btn-primary py-3 px-6 text-xs font-bold uppercase tracking-wider justify-center"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="btn-secondary py-3 px-6 text-xs font-bold justify-center"
          >
            <Home className="w-4 h-4 text-[#c59b27]" />
            <span>Go to Homepage</span>
          </Link>
        </div>

        <div className="pt-5 border-t border-[#f1f5f9] text-xs text-[#64748b] flex items-center justify-center gap-1.5">
          <span>Need help?</span>
          <a href="tel:+919057683380" className="font-bold text-[#c59b27] hover:underline">
            Call +91 9057683380
          </a>
        </div>
      </div>
    </main>
  );
}
