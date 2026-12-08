import Link from "next/link";
import {
  Monitor,
  Users,
  ShieldCheck,
  CreditCard,
  MapPin,
  Briefcase,
  ArrowRight,
} from "lucide-react";

const advantages = [
  {
    icon: Monitor,
    title: "100% Practical Lab Classes",
    desc: "Every student gets an individual computer system in air-conditioned labs. No shared screens, only live hands-on practice from day one.",
  },
  {
    icon: Users,
    title: "Industry-Experienced Faculty",
    desc: "Mentors with 4 to 10+ years of active field experience in software development, data analytics, multimedia, and finance.",
  },
  {
    icon: ShieldCheck,
    title: "Online Verifiable Certificates",
    desc: "Each completion certificate comes with a unique Certificate ID and QR code, easily verifiable online by employers and universities.",
  },
  {
    icon: CreditCard,
    title: "Affordable Fees & Easy Installments",
    desc: "High quality education with flexible monthly installment (EMI) plans. Transparent fee structure with no hidden charges.",
  },
  {
    icon: MapPin,
    title: "Prime Central Location in Sikar",
    desc: "Conveniently situated Near Getwell Hospital, Sakpura Mohlla, Sikar with safe, easy auto and bus transit access.",
  },
  {
    icon: Briefcase,
    title: "Placement & Interview Support",
    desc: "Dedicated guidance on resume crafting, portfolio showcases, mock interviews, and direct referral opportunities in Rajasthan firms.",
  },
];

export default function WhyUs() {
  return (
    <section id="why-us" className="py-16 lg:py-24 bg-[#faf9f6] border-y border-[#e2e8f0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="badge-gold mb-3.5">
            <span>Our Competitive Advantage</span>
          </div>
          <h2 className="section-title mb-4">
            Why Students & Parents Trust SRS Institute
          </h2>
          <p className="section-subtitle mx-auto">
            We bridge the gap between theoretical college education and real industry requirements with personalized mentorship and practical execution.
          </p>
        </div>

        {/* 6 Grid Advantage Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-14">
          {advantages.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-7 border border-[#e2e8f0] shadow-sm hover:border-[#c59b27]/40 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#fcf9f0] border border-[#c59b27]/30 flex items-center justify-center text-[#c59b27] mb-5 shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-extrabold text-lg text-[#0a1128] mb-2.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#64748b] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Practical Methodology Banner */}
        <div className="bg-[#ffffff] rounded-2xl p-8 border border-[#c59b27]/25 shadow-md flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold text-[#c59b27] uppercase tracking-wider block mb-1">
              Personalized Student Care
            </span>
            <h3 className="font-heading font-extrabold text-xl sm:text-2xl text-[#0a1128] mb-3">
              Experience the Classroom Before You Enrol
            </h3>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              We invite every prospective student to attend a 2-day free demo class at our Sikar campus near Getwell Hospital. Interact with our faculty, work in our computer lab, and see our curriculum firsthand.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            <Link
              href="/admission"
              className="btn-primary w-full sm:w-auto text-xs font-bold uppercase tracking-wider py-3.5 px-6"
            >
              Book Free Demo Class
            </Link>
            <Link
              href="/about"
              className="btn-secondary w-full sm:w-auto text-xs font-bold py-3.5 px-5"
            >
              <span>Learn About Our Campus</span>
              <ArrowRight className="w-4 h-4 text-[#c59b27]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
