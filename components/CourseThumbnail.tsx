import Image from "next/image";

interface CourseThumbnailProps {
  slug: string;
  badge?: string;
  isPopular?: boolean;
  batchStart?: string;
  category?: string;
}

function getPillClass(slug: string): string {
  const s = (slug || "").toLowerCase();
  if (s === "ai-powered-development-automation" || s === "artificial-intelligence") {
    return "bg-amber-400 text-[#0B1220]";
  }
  if (s === "data-analytics" || s === "data-science") {
    return "bg-emerald-600 text-white";
  }
  if (s === "python-programming" || s === "basic-computer") {
    return "bg-blue-600 text-white";
  }
  if (s === "graphic-design") {
    return "bg-rose-600 text-white";
  }
  if (s === "video-editing") {
    return "bg-violet-600 text-white";
  }
  if (s === "full-stack-development" || s === "web-development") {
    return "bg-teal-600 text-white";
  }
  return "bg-[#0a1128]/90 text-white";
}

export default function CourseThumbnail({
  slug,
  badge,
  batchStart,
  category,
}: CourseThumbnailProps) {
  const label = batchStart ? "Starts 1st Jan" : badge || category || "Course";
  const pillClass = getPillClass(slug);

  return (
    <div className="relative aspect-video w-full bg-[#0f172a] overflow-hidden rounded-t-2xl">
      <Image
        src={`/courses/${slug}.jpg`}
        alt={`${slug.replace(/-/g, " ")} course at SRS Computer Institute`}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0a1128]/45 via-transparent to-[#0a1128]/20"
      />
      <span
        className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide shadow-md ${pillClass}`}
      >
        {label}
      </span>
    </div>
  );
}
