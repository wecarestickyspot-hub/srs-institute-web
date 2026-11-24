import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms and Conditions | SRS Computer Institute Sikar",
  description:
    "Terms of service, admission guidelines, lab code of conduct, and certificate issuance policies at SRS Computer Institute, Sikar.",
  alternates: {
    canonical: "https://srscomputerinstitute.in/terms",
  },
};

export default function TermsPage() {
  return (
    <main className="flex-grow bg-[#faf9f6]">
      {/* Page Header */}
      <section className="bg-gradient-to-b from-[#ffffff] to-[#faf9f6] py-12 border-b border-[#e2e8f0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748b] mb-4">
            <Link href="/" className="hover:text-[#c59b27] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94a3b8]" />
            <span className="text-[#0a1128] font-bold">Terms & Conditions</span>
          </nav>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0a1128] tracking-tight mb-2">
            Terms and Conditions
          </h1>
          <p className="text-xs text-[#64748b]">
            Effective Date: November 2026 · SRS Computer Institute, Piprali Road, Sikar
          </p>
        </div>
      </section>

      {/* Terms Content */}
      <section className="py-14 bg-white border-b border-[#e2e8f0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-slate max-w-none text-xs sm:text-sm text-[#475569] leading-relaxed space-y-8">
            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3">
                1. Acceptance of Terms
              </h2>
              <p>
                By enrolling in any training course, attending demo classes, or using the online certificate verification services of SRS Computer Institute (&ldquo;Institute&rdquo;), you agree to comply with the terms and guidelines outlined herein.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3">
                2. Admissions & Free Demo Classes
              </h2>
              <p>
                SRS Computer Institute offers up to 2 days of free demo classes for prospective students to evaluate curriculum depth, lab facilities, and teaching quality. Admission is confirmed only upon submission of the registration form and agreed course fee installment.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3">
                3. Course Fees & Installment Schedules
              </h2>
              <p>
                Course fees are clearly communicated prior to enrollment without hidden surcharges. For multi-month courses, installment (EMI) payments must be cleared as per the agreed due dates. Course fees cover practical lab computer usage, mentorship, and final certificate issuance.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3">
                4. Certificate Issuance & Evaluation Standards
              </h2>
              <p>
                Official institute completion certificates are awarded only to students who:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1">
                <li>Maintain a minimum of 75% practical lab attendance.</li>
                <li>Successfully complete the required modules and assignments.</li>
                <li>Submit and defend the final course practical capstone project.</li>
              </ul>
              <p className="mt-2">
                All issued certificates carry a permanent unique Certificate ID and QR code verifiable on our website (https://srscomputerinstitute.in/verify).
              </p>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3">
                5. Computer Lab Code of Conduct
              </h2>
              <p>
                Students are provided dedicated individual workstations in air-conditioned labs. Students must respect institute hardware, avoid unauthorized software installations, and adhere to standard cybersecurity protocols.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3">
                6. Institutional Helpline
              </h2>
              <p>
                For any queries regarding admissions, batch adjustments, or certification guidelines, please contact:
              </p>
              <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#e2e8f0] mt-3 space-y-1 text-xs">
                <div><strong>SRS Computer Institute</strong></div>
                <div>Sanjay Restaurant Wali Gali, Piprali Road, Sikar, Rajasthan 332001</div>
                <div>Helpline: +91 9057683380</div>
                <div>Email: srsdigitalvision3380@gmail.com</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
