import type { Metadata } from "next";
import Link from "next/link";
import ContactSection from "@/components/ContactSection";
import AdmissionSection from "@/components/AdmissionSection";
import { ChevronRight, MapPin, Compass, Navigation } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Us & Campus Location | SRS Computer Institute Sikar",
  description:
    "Get in touch with SRS Computer Institute at Sanjay Restaurant Wali Gali, Piprali Road, Sikar, Rajasthan. Phone: +91 9057683380. Visit our campus for counseling and free demo classes.",
  alternates: {
    canonical: "https://srscomputerinstitute.in/contact",
  },
};

export default function ContactPage() {
  return (
    <main className="flex-grow bg-[#faf9f6]">
      {/* Page Header */}
      <section className="bg-gradient-to-b from-[#ffffff] to-[#faf9f6] py-12 border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748b] mb-4">
            <Link href="/" className="hover:text-[#c59b27] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
            <span className="text-[#0a1128] font-bold">Contact Us</span>
          </nav>

          <div className="max-w-3xl">
            <div className="badge-gold mb-3.5">
              <MapPin className="w-3.5 h-3.5 text-[#c59b27]" />
              <span>Piprali Road Coaching Hub</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0a1128] tracking-tight mb-4">
              Visit or Contact Our Sikar Campus
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              We welcome prospective students and parents to visit our computer labs, speak directly with faculty, and discuss course details in person.
            </p>
          </div>
        </div>
      </section>

      {/* Main Contact Section with Cards and Map */}
      <ContactSection standalone={true} />

      {/* Campus Transit & Direction Guide */}
      <section className="py-14 bg-white border-t border-[#e2e8f0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-[#0a1128] mb-2">
              How to Reach Our Campus
            </h2>
            <p className="text-xs text-[#64748b]">
              Easy transit directions from key transit points in Sikar.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-3">
                <Navigation className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                From Sikar Railway Station
              </h3>
              <p className="text-xs text-[#64748b] leading-relaxed">
                Approx. 3.5 km. Take an auto-rickshaw directly towards Piprali Road. Stop near Sanjay Restaurant or Getwell Hospital (10-12 mins).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-3">
                <Navigation className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                From Kalyan Circle / Bus Stand
              </h3>
              <p className="text-xs text-[#64748b] leading-relaxed">
                Approx. 2.8 km. Frequent city e-rickshaws and shared autos run continuously to Piprali Road educational center (8-10 mins).
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0]">
              <div className="w-10 h-10 rounded-xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center mb-3">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-1">
                Landmarks
              </h3>
              <p className="text-xs text-[#64748b] leading-relaxed">
                Sanjay Restaurant Wali Gali, Piprali Road, Near Getwell Hospital & Sakpura Mohalla Coaching Hub, Sikar 332001.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Query Form */}
      <AdmissionSection standalone={true} />
    </main>
  );
}
