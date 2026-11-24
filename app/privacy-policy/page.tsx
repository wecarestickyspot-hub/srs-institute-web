import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ShieldCheck, Lock, Eye, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | SRS Computer Institute Sikar",
  description:
    "Privacy Policy for SRS Computer Institute, Sikar. Learn how we collect, protect, and handle student admission and certificate verification data.",
  alternates: {
    canonical: "https://srscomputerinstitute.in/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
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
            <span className="text-[#0a1128] font-bold">Privacy Policy</span>
          </nav>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0a1128] tracking-tight mb-2">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#64748b]">
            Last updated: November 2026 · SRS Computer Institute, Sikar (Rajasthan)
          </p>
        </div>
      </section>

      {/* Policy Content */}
      <section className="py-14 bg-white border-b border-[#e2e8f0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-slate max-w-none text-xs sm:text-sm text-[#475569] leading-relaxed space-y-8">
            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#c59b27]" />
                <span>1. Commitment to Student Privacy</span>
              </h2>
              <p>
                SRS Computer Institute (&ldquo;Institute&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) is committed to protecting the personal data and privacy of our students, parents, alumni, and website visitors. This Privacy Policy outlines our standards for collecting, using, and safeguarding information submitted on our official website (https://srscomputerinstitute.in) and during on-campus admissions.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#c59b27]" />
                <span>2. Information We Collect</span>
              </h2>
              <p>We collect information only when voluntarily provided by users in the following instances:</p>
              <ul className="list-disc pl-5 mt-2 space-y-1.5">
                <li>
                  <strong>Admission Enquiry Forms:</strong> Student full name, mobile telephone number, email address, age, educational background, and preferred course track.
                </li>
                <li>
                  <strong>Certificate Verification:</strong> Unique Certificate Identification Number entered by students or verifying employers.
                </li>
                <li>
                  <strong>Communication Records:</strong> Records of telephone calls, WhatsApp inquiries, or emails sent to our support desk.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3 flex items-center gap-2">
                <Eye className="w-5 h-5 text-[#c59b27]" />
                <span>3. How We Use Your Information</span>
              </h2>
              <p>Information gathered by SRS Computer Institute is used exclusively for legitimate educational purposes, including:</p>
              <ul className="list-disc pl-5 mt-2 space-y-1.5">
                <li>Providing personalized academic counseling and scheduling 2-day free demo classes.</li>
                <li>Confirming batch schedules, class timings, and syllabus updates.</li>
                <li>Issuing and authenticating official completion certificates.</li>
                <li>Facilitating interview referrals, job placement assistance, and resume reviews.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3 flex items-center gap-2">
                <Lock className="w-5 h-5 text-[#c59b27]" />
                <span>4. Protection & Non-Disclosure of Data</span>
              </h2>
              <p>
                We do not sell, rent, lease, or trade personal information to third-party telemarketers or advertisers. All database records are stored securely behind encrypted server protocols. Access to administrative controls is restricted exclusively to authorized institute personnel.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3">
                5. Third-Party Links & Map Services
              </h2>
              <p>
                Our website may include links to external services such as Google Maps (for campus navigation) and WhatsApp (for student inquiries). We encourage users to review the respective privacy terms of those third-party providers.
              </p>
            </div>

            <div>
              <h2 className="text-lg font-extrabold text-[#0a1128] mb-3">
                6. Contact Information
              </h2>
              <p>
                If you have questions regarding our privacy practices or wish to update your records, please contact our administrative desk:
              </p>
              <div className="p-4 rounded-xl bg-[#faf9f6] border border-[#e2e8f0] mt-3 space-y-1 text-xs">
                <div><strong>SRS Computer Institute</strong></div>
                <div>Sanjay Restaurant Wali Gali, Piprali Road, Sikar, Rajasthan 332001</div>
                <div>Phone: +91 9057683380</div>
                <div>Email: srsdigitalvision3380@gmail.com</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
