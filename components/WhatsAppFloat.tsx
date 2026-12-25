"use client";

import { useState } from "react";
import { MessageCircle, Phone, X } from "lucide-react";

export default function WhatsAppFloat() {
  const [showTooltip, setShowTooltip] = useState(true);

  const whatsappMessage = encodeURIComponent(
    "Hello SRS Computer Institute! I would like to enquire about courses & admissions (including the new AI-Powered Development & Automation batch starting 1st January — Claude, OpenAI, ChatGPT, Antigravity)."
  );

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2.5">
      {/* Tooltip prompt bubble */}
      {showTooltip && (
        <div className="hidden sm:flex items-center gap-2 bg-white text-[#0f172a] text-xs font-semibold py-2 px-3.5 rounded-2xl shadow-xl border border-[#c59b27]/30 animate-drawer">
          <span>New AI Batch Starts 1st Jan! Chat with us</span>
          <button
            type="button"
            onClick={() => setShowTooltip(false)}
            className="text-[#94a3b8] hover:text-[#0f172a] p-0.5"
            aria-label="Close message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Buttons Group */}
      <div className="flex items-center gap-2.5">
        {/* Quick Phone Call Button */}
        <a
          href="tel:+919057683380"
          className="flex items-center justify-center w-12 h-12 rounded-full bg-[#0a1128] text-white shadow-lg border border-white/20 hover:scale-105 hover:bg-[#131d3b] transition-all duration-300"
          title="Call Institute Counselor"
          aria-label="Call +91 9057683380"
        >
          <Phone className="w-5 h-5 text-[#dfb743]" />
        </a>

        {/* WhatsApp Official Button */}
        <a
          href={`https://wa.me/919057683380?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="relative flex items-center justify-center w-14 h-14 rounded-full bg-[#25d366] text-white shadow-[0_6px_24px_rgba(37,211,102,0.45)] hover:scale-105 hover:shadow-[0_8px_30px_rgba(37,211,102,0.6)] transition-all duration-300"
          title="Chat on WhatsApp"
          aria-label="Chat on WhatsApp with SRS Computer Institute"
        >
          <MessageCircle className="w-7 h-7" />
          {/* Active online indicator dot */}
          <span className="absolute top-1 right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[#16a34a] border-2 border-white"></span>
          </span>
        </a>
      </div>
    </div>
  );
}
