import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import TrainersSection from "@/components/TrainersSection";
import {
  ChevronRight,
  Monitor,
  Users,
  Target,
  Sparkles,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About SRS Computer Institute | Premier IT Academy in Sikar, Rajasthan",
  description:
    "Learn about SRS Computer Institute Near Getwell Hospital, Sakpura Mohlla, Sikar. Our mission, expert faculty, state-of-the-art computer labs, and dedication to practical career-focused computer education.",
  alternates: {
    canonical: "https://srscomputerinstitute.in/about",
  },
};

export default function AboutPage() {
  return (
    <main className="flex-grow bg-[#faf9f6]">
      {/* Page Header & Breadcrumbs */}
      <section className="bg-gradient-to-b from-[#ffffff] to-[#faf9f6] py-12 border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748b] mb-4">
            <Link href="/" className="hover:text-[#c59b27] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
            <span className="text-[#0a1128] font-bold">About Us</span>
          </nav>

          <div className="max-w-3xl">
            <div className="badge-gold mb-3.5">
              <span>Established 2024 · Sikar, Rajasthan</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0a1128] tracking-tight mb-4">
              Empowering Students with Real-World Computer Skills
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              SRS Computer Institute was founded with a clear objective: provide accessible, 100% practical, and career-oriented computer education to the ambitious youth of Sikar and the Shekhawati region.
            </p>
          </div>
        </div>
      </section>

      {/* Institute Story & Mission */}
      <section className="py-16 bg-white border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Mission Description */}
            <div className="lg:col-span-7">
              <span className="text-xs font-bold text-[#c59b27] uppercase tracking-widest block mb-2">
                Our Educational Vision
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0a1128] mb-6">
                Bridging Theory and Industry Demand Through Practical Execution
              </h2>
              <div className="space-y-4 text-xs sm:text-sm text-[#475569] leading-relaxed">
                <p>
                  While conventional college degrees often focus heavily on theoretical knowledge, modern IT companies, design agencies, accounting firms, and businesses demand hands-on software proficiency.
                </p>
                <p>
                  At <strong>SRS Computer Institute</strong>, we designed our teaching model around the principle of <em>&ldquo;Learn by Doing.&rdquo;</em> From day one, students sit in front of their own dedicated workstation, write code, build financial spreadsheets, design marketing creatives, or train machine learning models.
                </p>
                <p>
                  Located <strong>Near Getwell Hospital, Sakpura Mohlla, Sikar</strong>, we have trained over 1,000+ students across data science, web development, accounting, and multimedia.
                </p>
              </div>

              {/* Pillars Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#e2e8f0]">
                  <div className="flex items-center gap-2 font-bold text-xs text-[#0a1128] mb-1">
                    <Target className="w-4 h-4 text-[#c59b27]" />
                    <span>Our Mission</span>
                  </div>
                  <p className="text-xs text-[#64748b]">
                    To equip every learner with in-demand, verifiable technical skills that unlock real employment and freelancing opportunities.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#e2e8f0]">
                  <div className="flex items-center gap-2 font-bold text-xs text-[#0a1128] mb-1">
                    <Sparkles className="w-4 h-4 text-[#c59b27]" />
                    <span>Our Quality Standard</span>
                  </div>
                  <p className="text-xs text-[#64748b]">
                    Every course is updated with modern tools, small batch sizes for individual mentor attention, and online verification.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Key Stats & Campus Card */}
            <div className="lg:col-span-5">
              <div className="bg-[#faf9f6] rounded-3xl p-8 border border-[#c59b27]/30 shadow-lg relative overflow-hidden">
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#c59b27] shadow-sm flex-shrink-0">
                    <Image
                      src="/logo.jpg"
                      alt="SRS Computer Institute Sikar"
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-heading font-extrabold text-lg text-[#0a1128]">
                      SRS Computer Institute
                    </h3>
                    <p className="text-xs text-[#8c6a0f] font-semibold">
                      Sikar, Rajasthan · Est. 2024
                    </p>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-[#e2e8f0]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748b]">Learning Format:</span>
                    <span className="font-bold text-[#0a1128]">100% Practical In-Lab</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748b]">Computer Ratio:</span>
                    <span className="font-bold text-[#16a34a]">1:1 (Individual PC per student)</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748b]">Total Courses:</span>
                    <span className="font-bold text-[#0a1128]">18+ Specialized Tracks</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748b]">Total Students Mentored:</span>
                    <span className="font-bold text-[#c59b27]">1,000+ Enrolled & Certified</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748b]">Google Rating:</span>
                    <span className="font-bold text-[#0a1128]">4.9 ★ (120+ Reviews)</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748b]">Campus Location:</span>
                    <span className="font-bold text-[#0a1128]">Sakpura Mohlla, Sikar</span>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-[#e2e8f0]">
                  <Link
                    href="/admission"
                    className="btn-primary w-full py-3 text-center justify-center font-bold text-xs uppercase tracking-wider"
                  >
                    Apply for Free Demo Session
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Campus Infrastructure Highlights */}
      <section className="py-16 bg-[#faf9f6] border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="section-title mb-3">
              Modern Lab Infrastructure
            </h2>
            <p className="section-subtitle mx-auto">
              Our campus is designed to provide an optimal learning environment with all essential amenities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-4">
                <Monitor className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Individual High-Spec PCs
              </h3>
              <p className="text-xs text-[#64748b]">
                Dedicated computer for every student loaded with Python, Power BI, Tally, Adobe Creative Cloud, and AutoCAD.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Air-Conditioned Labs
              </h3>
              <p className="text-xs text-[#64748b]">
                Comfortable, distraction-free environment with high-speed fiber internet and power generator backup.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-4">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Small Batch Sizes
              </h3>
              <p className="text-xs text-[#64748b]">
                Limited seats per batch ensure mentors can review each student’s practical code and clear doubts immediately.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Verifiable Certification
              </h3>
              <p className="text-xs text-[#64748b]">
                Official course completion certificate with online ID verification recognized by employers across Rajasthan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trainers Section Component */}
      <TrainersSection />

      {/* Campus Visit Call to Action */}
      <section className="py-14 bg-white border-t border-[#e2e8f0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="badge-gold mb-3.5">
            <MapPin className="w-3.5 h-3.5 text-[#c59b27]" />
            <span>Near Getwell Hospital, Sikar</span>
          </div>
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#0a1128] mb-3">
            Visit Our Institute in Sakpura Mohlla, Sikar
          </h2>
          <p className="text-xs sm:text-sm text-[#64748b] max-w-xl mx-auto mb-6">
            We are open Monday to Saturday from 9:00 AM to 7:00 PM. Meet our faculty, explore our computer labs, and take a free counseling session.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              className="btn-primary text-xs font-bold py-3 px-6 uppercase tracking-wider"
            >
              Get Campus Directions
            </Link>
            <a
              href="tel:+919057683380"
              className="btn-secondary text-xs font-bold py-3 px-5"
            >
              <Phone className="w-3.5 h-3.5 text-[#c59b27]" />
              <span>Call Helpline: +91 9057683380</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
