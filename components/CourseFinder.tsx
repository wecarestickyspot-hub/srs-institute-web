"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, RotateCcw, Sparkles } from "lucide-react";
import { coursesData } from "@/data/courses";

type GoalId = "ai-dev" | "data" | "coding" | "design" | "marketing" | "office";
type LevelId = "beginner" | "intermediate";
type TimeId = "short" | "long";

const GOALS: { id: GoalId; label: string; hint: string }[] = [
  { id: "ai-dev", label: "AI Tools & Automation", hint: "Claude, ChatGPT, n8n, AI Apps" },
  { id: "data", label: "Data & Analytics", hint: "Excel, SQL, Power BI, Python" },
  { id: "coding", label: "Coding & Web Apps", hint: "Websites, Full Stack, Python" },
  { id: "design", label: "Design & Video Editing", hint: "Photoshop, Corel, Reels, UI/UX" },
  { id: "marketing", label: "Digital Marketing", hint: "SEO, Google Ads, Meta Ads" },
  { id: "office", label: "Office & Accounting", hint: "Computer Basics, Excel, Tally GST" },
];

function getRecommendations(goal: GoalId, level: LevelId, time: TimeId): string[] {
  if (goal === "ai-dev") {
    return ["ai-powered-development-automation", "artificial-intelligence", "python-programming"];
  }
  if (goal === "data") {
    if (level === "beginner" && time === "short") {
      return ["advanced-excel", "data-analytics", "python-programming"];
    }
    if (time === "long") {
      return ["data-science", "data-analytics", "artificial-intelligence"];
    }
    return ["data-analytics", "python-programming", "data-science"];
  }
  if (goal === "coding") {
    if (time === "short" && level === "beginner") {
      return ["web-design", "python-programming", "web-development"];
    }
    if (time === "long") {
      return ["full-stack-development", "ai-powered-development-automation", "web-development"];
    }
    return ["web-development", "python-programming", "full-stack-development"];
  }
  if (goal === "design") {
    if (time === "short") {
      return ["graphic-design", "video-editing", "ui-ux-design"];
    }
    return ["ui-ux-design", "graphic-design", "3d-designing"];
  }
  if (goal === "marketing") {
    return ["digital-marketing", "graphic-design", "video-editing"];
  }
  return level === "beginner"
    ? ["basic-computer", "tally-erp-gst", "advanced-excel"]
    : ["advanced-excel", "tally-erp-gst", "data-analytics"];
}

export default function CourseFinder() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [goal, setGoal] = useState<GoalId | null>(null);
  const [level, setLevel] = useState<LevelId | null>(null);
  const [time, setTime] = useState<TimeId | null>(null);

  const reset = () => {
    setStep(1);
    setGoal(null);
    setLevel(null);
    setTime(null);
  };

  const recommendedSlugs =
    step === 4 && goal && level && time ? getRecommendations(goal, level, time) : [];
  const recommendedCourses = recommendedSlugs
    .map((slug) => coursesData.find((c) => c.slug === slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <section
      id="course-finder"
      className="bg-white rounded-3xl border border-[#e2e8f0] shadow-[0_6px_28px_rgba(15,23,42,0.05)] p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#fcf9f0] border border-[#c59b27]/30 text-[#8c6a0f] flex items-center justify-center flex-shrink-0">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading font-extrabold text-lg sm:text-xl text-[#0a1128]">
              Which Course Is Right for You?
            </h2>
            <p className="text-xs sm:text-sm text-[#64748b] mt-0.5">
              Answer 3 quick picks to get personalized course recommendations in seconds.
            </p>
          </div>
        </div>
        {step > 1 ? (
          <button
            type="button"
            onClick={reset}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-bold text-[#64748b] hover:text-[#0a1128] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Start over</span>
          </button>
        ) : (
          <Link
            href="/courses#compare-courses"
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#faf9f6] border border-[#cbd5e1] hover:border-[#0a1128] text-xs font-bold text-[#0a1128] transition"
          >
            <span>Compare Courses</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#c59b27]" />
          </Link>
        )}
      </div>

      {/* Progress dots */}
      <div className="flex items-center gap-2 mb-6" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              step > n
                ? "w-10 bg-[#c59b27]"
                : step === n
                ? "w-12 bg-[#0a1128]"
                : "w-6 bg-[#e2e8f0]"
            }`}
          />
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-[#0a1128]">
            1. What interests you the most?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {GOALS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  setGoal(g.id);
                  setStep(2);
                }}
                className="text-left p-4 rounded-2xl border border-[#e2e8f0] hover:border-[#c59b27] hover:bg-[#fcf9f0] transition cursor-pointer group"
              >
                <p className="font-bold text-sm text-[#0a1128] group-hover:text-[#8c6a0f]">
                  {g.label}
                </p>
                <p className="text-xs text-[#64748b] mt-0.5">{g.hint}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-[#0a1128]">
            2. What is your current computer experience?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setLevel("beginner");
                setStep(3);
              }}
              className="text-left p-4 rounded-2xl border border-[#e2e8f0] hover:border-[#c59b27] hover:bg-[#fcf9f0] transition cursor-pointer"
            >
              <p className="font-bold text-sm text-[#0a1128]">Beginner / Student</p>
              <p className="text-xs text-[#64748b] mt-0.5">
                Starting from scratch (10th, 12th, or college fresher).
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setLevel("intermediate");
                setStep(3);
              }}
              className="text-left p-4 rounded-2xl border border-[#e2e8f0] hover:border-[#c59b27] hover:bg-[#fcf9f0] transition cursor-pointer"
            >
              <p className="font-bold text-sm text-[#0a1128]">Know Basics / Working</p>
              <p className="text-xs text-[#64748b] mt-0.5">
                Comfortable with computers and want job-ready or advanced skills.
              </p>
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <p className="text-xs font-bold text-[#0a1128]">
            3. How much time do you want to invest?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setTime("short");
                setStep(4);
              }}
              className="text-left p-4 rounded-2xl border border-[#e2e8f0] hover:border-[#c59b27] hover:bg-[#fcf9f0] transition cursor-pointer"
            >
              <p className="font-bold text-sm text-[#0a1128]">Short-Term (1–3 Months)</p>
              <p className="text-xs text-[#64748b] mt-0.5">
                Quick, focused practical skills you can start using right away.
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setTime("long");
                setStep(4);
              }}
              className="text-left p-4 rounded-2xl border border-[#e2e8f0] hover:border-[#c59b27] hover:bg-[#fcf9f0] transition cursor-pointer"
            >
              <p className="font-bold text-sm text-[#0a1128]">Career Track (4–12 Months)</p>
              <p className="text-xs text-[#64748b] mt-0.5">
                Deep hands-on portfolio training for long-term IT & digital careers.
              </p>
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <p className="text-xs font-bold text-[#8c6a0f] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Recommended for you:</span>
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedCourses.map((course, idx) => (
              <div
                key={course.slug}
                className={`p-5 rounded-2xl border flex flex-col justify-between gap-4 ${
                  idx === 0
                    ? "bg-[#fcf9f0] border-[#c59b27]/50"
                    : "bg-[#faf9f6] border-[#e2e8f0]"
                }`}
              >
                <div className="space-y-1.5">
                  {idx === 0 && (
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#c59b27] text-white">
                      Best Match
                    </span>
                  )}
                  <h3 className="font-heading font-extrabold text-sm text-[#0a1128]">
                    {course.name}
                  </h3>
                  <p className="text-[11px] font-semibold text-[#64748b]">
                    {course.duration} · {course.level}
                  </p>
                  <p className="text-xs text-[#475569] line-clamp-2">
                    {course.shortDesc}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#e2e8f0]/70">
                  <Link
                    href={`/courses/${course.slug}`}
                    className="flex-1 text-center py-2 rounded-xl bg-white border border-[#cbd5e1] text-[11px] font-bold text-[#0a1128] hover:border-[#0a1128]"
                  >
                    Details
                  </Link>
                  <Link
                    href={`/admission?course=${encodeURIComponent(course.slug)}`}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-[#0a1128] text-white text-[11px] font-bold hover:bg-[#1e293b]"
                  >
                    <span>Enquire</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
