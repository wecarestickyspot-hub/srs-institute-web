import type { Metadata } from "next";
import Link from "next/link";
import AdmissionSection from "@/components/AdmissionSection";
import {
  ChevronRight,
  Phone,
  MessageCircle,
  Sparkles,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Apply for Admission & Free Demo Class | SRS Computer Institute Sikar",
  description:
    "Register for computer courses and book a 2-day free demo class at SRS Computer Institute Near Getwell Hospital, Sakpura Mohlla, Sikar. Easy installments, practical lab training, and expert counseling.",
  alternates: {
    canonical: "https://srscomputerinstitute.in/admission",
  },
};

export default async function AdmissionPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const params = await searchParams;
  const defaultCourse = typeof params?.course === "string" ? params.course : "";
  return (
    <main className="flex-grow bg-[#f8fafc]">
      {/* Page Header */}
      <section className="bg-gradient-to-b from-[#ffffff] to-[#faf9f6] py-12 border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748b] mb-4">
            <Link href="/" className="hover:text-[#0f172a] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
            <span className="text-[#0a1128] font-bold">Admissions</span>
          </nav>

          <div className="max-w-3xl">
            <div className="badge-gold mb-3.5">
              <Sparkles className="w-3.5 h-3.5 text-[#0f172a]" />
              <span>Admissions Open for Morning & Evening Batches</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0a1128] tracking-tight mb-4">
              Apply for Course Admission & Free Demo
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Join Sikar’s premier computer training institute. Start with a 2-day free demo class to experience our practical labs, meet your instructor, and choose flexible batch timings.
            </p>
          </div>
        </div>
      </section>

      {/* 4 Step Admission Flow */}
      <section className="py-12 bg-white border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-[#0a1128] mb-2">
              Simple 4-Step Enrollment Process
            </h2>
            <p className="text-xs text-[#64748b]">
              Transparent, hassle-free admission with zero registration pressure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-[#f8fafc] border border-[#e2e8f0] relative">
              <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white font-extrabold text-sm flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Submit Online Enquiry
              </h3>
              <p className="text-xs text-[#64748b]">
                Fill out the form below with your course interest or call our helpline directly at +91 9057683380.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#f8fafc] border border-[#e2e8f0] relative">
              <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white font-extrabold text-sm flex items-center justify-center mb-4">
                2
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Attend 2-Day Free Demo
              </h3>
              <p className="text-xs text-[#64748b]">
                Visit our Sakpura Mohlla campus near Getwell Hospital and attend two full days of live classroom instruction at zero cost.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#f8fafc] border border-[#e2e8f0] relative">
              <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white font-extrabold text-sm flex items-center justify-center mb-4">
                3
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Batch & Slot Selection
              </h3>
              <p className="text-xs text-[#64748b]">
                Select your preferred morning or evening timing and receive your dedicated workstation assignment.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#f8fafc] border border-[#e2e8f0] relative">
              <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white font-extrabold text-sm flex items-center justify-center mb-4">
                4
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Start Hands-On Learning
              </h3>
              <p className="text-xs text-[#64748b]">
                Begin practical classes, build live projects, and earn your verified institute certificate.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Form Component */}
      <AdmissionSection standalone={true} defaultCourse={defaultCourse} />

      {/* Helpline Support Footer */}
      <section className="py-12 bg-white border-t border-[#e2e8f0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="font-heading font-extrabold text-lg text-[#0a1128] mb-2">
            Prefer to speak directly with an admissions counselor?
          </h3>
          <p className="text-xs text-[#64748b] mb-6">
            Call or message us anytime between 9:00 AM and 7:00 PM for instant guidance.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="tel:+919057683380"
              className="btn-primary text-xs font-bold py-3 px-6 uppercase tracking-wider"
            >
              <Phone className="w-4 h-4" />
              <span>Call Helpline: +91 9057683380</span>
            </a>
            <a
              href="https://wa.me/919057683380?text=Hello%20SRS%20Institute!%20I%20want%20to%20enquire%20about%20courses%20including%20the%20new%20AI-Powered%20Development%20%26%20Automation%20batch%20(Claude%2C%20OpenAI%2C%20ChatGPT%2C%20Antigravity)%20starting%201st%20January."
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-xs font-bold py-3 px-6"
            >
              <MessageCircle className="w-4 h-4 text-[#25d366]" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
