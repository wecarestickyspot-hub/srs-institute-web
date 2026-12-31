import React from "react";

interface CourseThumbnailProps {
  slug: string;
  badge?: string;
  isPopular?: boolean;
  batchStart?: string;
  category?: string;
}

type ArtworkVariant =
  | "ai-workflow"
  | "analytics"
  | "code"
  | "design"
  | "video"
  | "fullstack"
  | "excel"
  | "accounting"
  | "marketing"
  | "security"
  | "cad"
  | "three-d"
  | "uiux"
  | "basics";

function getVariant(slug: string, category?: string): {
  variant: ArtworkVariant;
  accent: string;
  accent2: string;
  pillClass: string;
} {
  const s = (slug || "").toLowerCase();
  if (s === "ai-powered-development-automation" || s === "artificial-intelligence") {
    return { variant: "ai-workflow", accent: "#EAB308", accent2: "#6366F1", pillClass: "bg-amber-400 text-[#0B1220]" };
  }
  if (s === "data-analytics" || s === "data-science") {
    return { variant: "analytics", accent: "#10B981", accent2: "#3B82F6", pillClass: "bg-emerald-500 text-white" };
  }
  if (s === "python-programming") {
    return { variant: "code", accent: "#3B82F6", accent2: "#EAB308", pillClass: "bg-blue-500 text-white" };
  }
  if (s === "full-stack-development" || s === "web-development") {
    return { variant: "fullstack", accent: "#14B8A6", accent2: "#EAB308", pillClass: "bg-teal-500 text-white" };
  }
  if (s === "web-design") {
    return { variant: "uiux", accent: "#6366F1", accent2: "#14B8A6", pillClass: "bg-indigo-500 text-white" };
  }
  if (s === "ui-ux-design") {
    return { variant: "uiux", accent: "#EC4899", accent2: "#6366F1", pillClass: "bg-pink-500 text-white" };
  }
  if (s === "graphic-design") {
    return { variant: "design", accent: "#F43F5E", accent2: "#F59E0B", pillClass: "bg-rose-500 text-white" };
  }
  if (s === "video-editing") {
    return { variant: "video", accent: "#8B5CF6", accent2: "#EC4899", pillClass: "bg-violet-500 text-white" };
  }
  if (s === "3d-designing") {
    return { variant: "three-d", accent: "#F59E0B", accent2: "#8B5CF6", pillClass: "bg-amber-500 text-[#0B1220]" };
  }
  if (s === "digital-marketing") {
    return { variant: "marketing", accent: "#F97316", accent2: "#3B82F6", pillClass: "bg-orange-500 text-white" };
  }
  if (s === "advanced-excel") {
    return { variant: "excel", accent: "#16A34A", accent2: "#EAB308", pillClass: "bg-green-600 text-white" };
  }
  if (s === "tally-erp-gst") {
    return { variant: "accounting", accent: "#0EA5E9", accent2: "#10B981", pillClass: "bg-sky-500 text-white" };
  }
  if (s === "cyber-security") {
    return { variant: "security", accent: "#22C55E", accent2: "#0EA5E9", pillClass: "bg-emerald-600 text-white" };
  }
  if (s === "autocad" || s === "architecture" || s === "cnc-design") {
    return { variant: "cad", accent: "#38BDF8", accent2: "#EAB308", pillClass: "bg-sky-600 text-white" };
  }
  if (s === "basic-computer" || category === "Foundations") {
    return { variant: "basics", accent: "#3B82F6", accent2: "#10B981", pillClass: "bg-blue-600 text-white" };
  }
  return { variant: "code", accent: "#EAB308", accent2: "#3B82F6", pillClass: "bg-amber-500 text-[#0B1220]" };
}

export default function CourseThumbnail({
  slug,
  badge,
  batchStart,
  category,
}: CourseThumbnailProps) {
  const { variant, accent, accent2, pillClass } = getVariant(slug, category);
  const gradId = `cg-${slug.replace(/[^a-z0-9]/gi, "")}`;
  const label = batchStart ? "Starts 1st Jan" : badge || category || "Course";

  return (
    <div className="relative aspect-video w-full bg-[#0B1220] overflow-hidden rounded-t-2xl">
      <svg
        viewBox="0 0 320 180"
        className="w-full h-full block transition-transform duration-500 group-hover:scale-[1.03]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${gradId}-a`} cx="75%" cy="28%" r="62%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0B1220" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${gradId}-b`} cx="22%" cy="78%" r="55%">
            <stop offset="0%" stopColor={accent2} stopOpacity="0.25" />
            <stop offset="100%" stopColor="#0B1220" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="320" height="180" fill="#0B1220" />
        <rect width="320" height="180" fill={`url(#${gradId}-a)`} />
        <rect width="320" height="180" fill={`url(#${gradId}-b)`} />

        {/* Subtle structural grid */}
        <g stroke="#1E293B" strokeWidth="1" opacity="0.45">
          <line x1="0" y1="45" x2="320" y2="45" />
          <line x1="0" y1="90" x2="320" y2="90" />
          <line x1="0" y1="135" x2="320" y2="135" />
          <line x1="64" y1="0" x2="64" y2="180" />
          <line x1="128" y1="0" x2="128" y2="180" />
          <line x1="192" y1="0" x2="192" y2="180" />
          <line x1="256" y1="0" x2="256" y2="180" />
        </g>

        {variant === "ai-workflow" && (
          <g>
            <path d="M84 90 C120 90, 118 54, 152 54" fill="none" stroke={accent2} strokeWidth="2" />
            <path d="M84 90 C120 90, 118 126, 152 126" fill="none" stroke={accent} strokeWidth="2" />
            <path d="M204 54 C228 54, 226 90, 246 90" fill="none" stroke={accent2} strokeWidth="2" />
            <path d="M204 126 C228 126, 226 90, 246 90" fill="none" stroke={accent} strokeWidth="2" />
            <rect x="34" y="68" width="50" height="44" rx="10" fill="#131C31" stroke={accent2} strokeWidth="1.5" />
            <circle cx="59" cy="90" r="8" fill={accent2} />
            <rect x="152" y="34" width="52" height="40" rx="10" fill="#131C31" stroke={accent2} strokeWidth="1.5" />
            <rect x="164" y="48" width="28" height="4" rx="2" fill="#C7D2FE" />
            <rect x="164" y="56" width="18" height="4" rx="2" fill="#64748B" />
            <rect x="152" y="106" width="52" height="40" rx="10" fill="#131C31" stroke={accent} strokeWidth="1.5" />
            <rect x="164" y="120" width="28" height="4" rx="2" fill="#FDE047" />
            <rect x="164" y="128" width="20" height="4" rx="2" fill="#64748B" />
            <rect x="246" y="66" width="46" height="48" rx="12" fill={accent} />
            <path d="M261 90 l5 5 l11 -11" fill="none" stroke="#0B1220" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {variant === "analytics" && (
          <g>
            <rect x="28" y="26" width="264" height="128" rx="14" fill="#131C31" stroke="#243049" strokeWidth="1.5" />
            <rect x="52" y="104" width="18" height="32" rx="4" fill="#334155" />
            <rect x="78" y="84" width="18" height="52" rx="4" fill={accent2} />
            <rect x="104" y="96" width="18" height="40" rx="4" fill={accent} />
            <rect x="130" y="62" width="18" height="74" rx="4" fill="#EAB308" />
            <rect x="156" y="76" width="18" height="60" rx="4" fill={accent2} />
            <polyline points="61,96 87,74 113,86 139,52 165,64" fill="none" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="236" cy="90" r="30" fill="none" stroke="#1E293B" strokeWidth="11" />
            <circle cx="236" cy="90" r="30" fill="none" stroke={accent} strokeWidth="11" strokeDasharray="128 190" strokeLinecap="round" transform="rotate(-90 236 90)" />
            <circle cx="236" cy="90" r="30" fill="none" stroke="#EAB308" strokeWidth="11" strokeDasharray="36 190" strokeDashoffset="-132" strokeLinecap="round" transform="rotate(-90 236 90)" />
            <rect x="52" y="42" width="54" height="6" rx="3" fill="#475569" />
            <rect x="218" y="42" width="46" height="6" rx="3" fill={accent} opacity="0.7" />
          </g>
        )}

        {variant === "code" && (
          <g>
            <rect x="34" y="24" width="252" height="132" rx="12" fill="#111827" stroke="#243049" strokeWidth="1.5" />
            <circle cx="52" cy="40" r="3.5" fill="#F87171" />
            <circle cx="64" cy="40" r="3.5" fill="#FBBF24" />
            <circle cx="76" cy="40" r="3.5" fill="#34D399" />
            <line x1="34" y1="54" x2="286" y2="54" stroke="#1F2937" strokeWidth="1" />
            <rect x="52" y="70" width="34" height="7" rx="3.5" fill={accent} />
            <rect x="94" y="70" width="66" height="7" rx="3.5" fill={accent2} />
            <rect x="68" y="88" width="44" height="7" rx="3.5" fill="#34D399" />
            <rect x="120" y="88" width="88" height="7" rx="3.5" fill="#94A3B8" opacity="0.7" />
            <rect x="68" y="106" width="58" height="7" rx="3.5" fill="#FBBF24" />
            <rect x="134" y="106" width="42" height="7" rx="3.5" fill={accent} />
            <rect x="52" y="124" width="76" height="7" rx="3.5" fill="#818CF8" />
            <rect x="218" y="110" width="52" height="28" rx="8" fill="#EAB308" />
            <path d="M236 124 l5 5 l10 -10" fill="none" stroke="#0B1220" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {variant === "design" && (
          <g>
            <rect x="40" y="34" width="66" height="112" rx="10" fill="#1E293B" stroke="#334155" transform="rotate(-10 73 90)" />
            <rect x="48" y="42" width="50" height="20" rx="5" fill={accent} transform="rotate(-10 73 90)" />
            <rect x="48" y="68" width="50" height="20" rx="5" fill={accent2} transform="rotate(-10 73 90)" />
            <rect x="48" y="94" width="50" height="20" rx="5" fill="#14B8A6" transform="rotate(-10 73 90)" />
            <rect x="128" y="28" width="154" height="124" rx="12" fill="#131C31" stroke="#334155" strokeWidth="1.5" />
            <path d="M150 120 C175 40, 225 140, 260 58" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
            <line x1="150" y1="120" x2="175" y2="54" stroke="#94A3B8" strokeDasharray="3 3" strokeWidth="1.2" />
            <circle cx="150" cy="120" r="5" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
            <circle cx="260" cy="58" r="5" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
            <circle cx="175" cy="54" r="3.5" fill="#EAB308" />
          </g>
        )}

        {variant === "video" && (
          <g>
            <rect x="66" y="20" width="188" height="82" rx="10" fill="#131C31" stroke="#334155" strokeWidth="1.5" />
            <circle cx="160" cy="61" r="18" fill={accent} opacity="0.92" />
            <polygon points="155,52 155,70 171,61" fill="#FFFFFF" />
            <rect x="28" y="114" width="264" height="46" rx="8" fill="#111827" stroke="#243049" strokeWidth="1.2" />
            <rect x="38" y="122" width="76" height="11" rx="3" fill={accent} />
            <rect x="120" y="122" width="96" height="11" rx="3" fill={accent2} />
            <rect x="222" y="122" width="60" height="11" rx="3" fill="#EAB308" />
            <rect x="38" y="139" width="118" height="11" rx="3" fill="#14B8A6" />
            <rect x="162" y="139" width="120" height="11" rx="3" fill="#3B82F6" />
            <line x1="158" y1="110" x2="158" y2="162" stroke="#FACC15" strokeWidth="2" />
            <polygon points="153,110 163,110 158,117" fill="#FACC15" />
          </g>
        )}

        {variant === "fullstack" && (
          <g>
            <rect x="78" y="102" width="164" height="44" rx="10" fill="#131C31" stroke="#3B82F6" strokeWidth="1.5" />
            <rect x="78" y="68" width="164" height="44" rx="10" fill="#162238" stroke={accent} strokeWidth="1.5" />
            <rect x="78" y="34" width="164" height="44" rx="10" fill="#192842" stroke={accent2} strokeWidth="1.5" />
            <circle cx="98" cy="56" r="5" fill={accent2} />
            <rect x="112" y="52" width="84" height="8" rx="4" fill="#FDE047" opacity="0.85" />
            <circle cx="98" cy="90" r="5" fill={accent} />
            <rect x="112" y="86" width="102" height="8" rx="4" fill="#5EEAD4" opacity="0.85" />
            <circle cx="98" cy="124" r="5" fill="#3B82F6" />
            <rect x="112" y="120" width="72" height="8" rx="4" fill="#93C5FD" opacity="0.85" />
          </g>
        )}

        {variant === "excel" && (
          <g>
            <rect x="44" y="28" width="232" height="124" rx="12" fill="#131C31" stroke="#243049" strokeWidth="1.5" />
            <rect x="44" y="28" width="232" height="24" rx="12" fill={accent} opacity="0.88" />
            <line x1="106" y1="52" x2="106" y2="152" stroke="#243049" strokeWidth="1.2" />
            <line x1="168" y1="52" x2="168" y2="152" stroke="#243049" strokeWidth="1.2" />
            <line x1="224" y1="52" x2="224" y2="152" stroke="#243049" strokeWidth="1.2" />
            <line x1="44" y1="84" x2="276" y2="84" stroke="#243049" strokeWidth="1.2" />
            <line x1="44" y1="118" x2="276" y2="118" stroke="#243049" strokeWidth="1.2" />
            <rect x="114" y="92" width="46" height="18" rx="4" fill={accent} opacity="0.35" stroke={accent} strokeWidth="1.2" />
            <rect x="56" y="64" width="38" height="8" rx="4" fill="#64748B" />
            <rect x="180" y="129" width="34" height="10" rx="4" fill={accent2} />
            <rect x="234" y="64" width="28" height="8" rx="4" fill={accent} />
          </g>
        )}

        {variant === "accounting" && (
          <g>
            <rect x="46" y="26" width="136" height="128" rx="12" fill="#131C31" stroke="#243049" strokeWidth="1.5" />
            <rect x="64" y="46" width="60" height="8" rx="4" fill={accent} />
            <rect x="64" y="68" width="100" height="6" rx="3" fill="#334155" />
            <rect x="64" y="84" width="84" height="6" rx="3" fill="#334155" />
            <rect x="64" y="100" width="94" height="6" rx="3" fill="#334155" />
            <rect x="64" y="122" width="48" height="14" rx="5" fill={accent2} />
            <rect x="198" y="48" width="76" height="84" rx="12" fill="#162238" stroke={accent} strokeWidth="1.5" />
            <circle cx="236" cy="80" r="14" fill="none" stroke={accent} strokeWidth="2.5" />
            <path d="M230 80 l4 4 l8 -8" fill="none" stroke={accent2} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="214" y="108" width="44" height="6" rx="3" fill="#64748B" />
          </g>
        )}

        {variant === "marketing" && (
          <g>
            <rect x="38" y="28" width="244" height="124" rx="14" fill="#131C31" stroke="#243049" strokeWidth="1.5" />
            <polyline points="62,126 112,102 152,110 202,68 250,50" fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="112" cy="102" r="5" fill={accent2} />
            <circle cx="202" cy="68" r="5" fill="#EAB308" />
            <circle cx="250" cy="50" r="7" fill={accent} stroke="#FFFFFF" strokeWidth="2" />
            <rect x="62" y="48" width="58" height="22" rx="6" fill="#1E293B" />
            <rect x="72" y="56" width="38" height="6" rx="3" fill={accent2} />
          </g>
        )}

        {variant === "security" && (
          <g>
            <path d="M160 28 L216 50 L216 94 C216 126 188 144 160 156 C132 144 104 126 104 94 L104 50 Z" fill="#131C31" stroke={accent} strokeWidth="2.5" />
            <path d="M160 44 L200 60 L200 92 C200 116 180 130 160 140 C140 130 120 116 120 92 L120 60 Z" fill={accent} opacity="0.18" />
            <rect x="145" y="84" width="30" height="24" rx="6" fill={accent} />
            <path d="M151 84 v-7 a9 9 0 0 1 18 0 v7" fill="none" stroke="#F8FAFC" strokeWidth="3" strokeLinecap="round" />
            <circle cx="160" cy="96" r="3" fill="#0B1220" />
          </g>
        )}

        {variant === "cad" && (
          <g stroke={accent} strokeWidth="1.5" fill="none">
            <rect x="44" y="30" width="232" height="120" rx="8" fill="#0D192B" stroke={accent} strokeOpacity="0.45" />
            <rect x="72" y="52" width="110" height="76" stroke={accent} strokeWidth="1.8" />
            <line x1="128" y1="52" x2="128" y2="128" stroke={accent} strokeDasharray="4 3" />
            <line x1="72" y1="90" x2="182" y2="90" stroke={accent} strokeDasharray="4 3" />
            <circle cx="226" cy="90" r="24" stroke={accent2} strokeWidth="2" />
            <circle cx="226" cy="90" r="10" stroke={accent} strokeWidth="1.5" />
            <line x1="72" y1="42" x2="182" y2="42" stroke={accent2} strokeWidth="1.2" />
          </g>
        )}

        {variant === "three-d" && (
          <g strokeLinejoin="round">
            <polygon points="160,30 220,64 160,98 100,64" fill="#1E293B" stroke={accent} strokeWidth="2" />
            <polygon points="100,64 160,98 160,152 100,118" fill="#131C31" stroke={accent2} strokeWidth="2" />
            <polygon points="220,64 160,98 160,152 220,118" fill="#0F172A" stroke={accent} strokeWidth="2" />
          </g>
        )}

        {variant === "uiux" && (
          <g>
            <rect x="42" y="28" width="112" height="124" rx="12" fill="#131C31" stroke={accent} strokeWidth="1.5" />
            <rect x="56" y="44" width="84" height="28" rx="6" fill={accent} opacity="0.28" />
            <rect x="56" y="82" width="40" height="28" rx="6" fill="#1E293B" />
            <rect x="100" y="82" width="40" height="28" rx="6" fill={accent2} opacity="0.38" />
            <rect x="56" y="120" width="84" height="16" rx="5" fill={accent} />
            <rect x="172" y="42" width="106" height="96" rx="12" fill="#162238" stroke="#334155" strokeWidth="1.5" />
            <circle cx="204" cy="76" r="14" fill={accent2} />
            <circle cx="238" cy="76" r="14" fill={accent} opacity="0.85" />
            <rect x="190" y="106" width="70" height="8" rx="4" fill="#64748B" />
          </g>
        )}

        {variant === "basics" && (
          <g>
            <rect x="58" y="30" width="204" height="106" rx="12" fill="#131C31" stroke={accent} strokeWidth="1.8" />
            <rect x="74" y="46" width="60" height="32" rx="6" fill={accent} opacity="0.3" />
            <rect x="144" y="46" width="102" height="10" rx="4" fill="#334155" />
            <rect x="144" y="64" width="76" height="10" rx="4" fill="#334155" />
            <rect x="74" y="90" width="172" height="28" rx="6" fill="#1E293B" />
            <rect x="86" y="100" width="86" height="8" rx="4" fill={accent2} />
            <rect x="118" y="142" width="84" height="10" rx="5" fill="#334155" />
          </g>
        )}
      </svg>

      <span
        className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide shadow-sm ${pillClass}`}
      >
        {label}
      </span>
    </div>
  );
}
