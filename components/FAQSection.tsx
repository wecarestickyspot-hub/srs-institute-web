"use client";

import { useState } from "react";
import { faqsData } from "@/data/faq";
import { ChevronDown, HelpCircle, Phone, MessageCircle } from "lucide-react";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqsData.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  return (
    <section id="faq" className="py-11 lg:py-14 bg-[#f8fafc] border-t border-[#e2e8f0]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="badge-gold mb-3.5">
            <HelpCircle className="w-3.5 h-3.5 text-[#0f172a]" />
            <span>Got Questions?</span>
          </div>
          <h2 className="section-title mb-4">
            Frequently Asked Questions
          </h2>
          <p className="section-subtitle mx-auto">
            Find clear answers to common questions about course admissions, fees, batch schedules, practical labs, and certification.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4 mb-12">
          {faqsData.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl border border-[#e2e8f0] overflow-hidden transition-all duration-200 hover:border-[#e2e8f0]"
              >
                <button
                  type="button"
                  onClick={() => toggle(index)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 cursor-pointer focus:outline-none focus:bg-[#f1f5f9]"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                >
                  <span className="font-heading font-extrabold text-sm sm:text-base text-[#0a1128]">
                    {faq.q}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180 bg-[#0f172a] text-white" : "bg-[#f1f5f9] text-[#64748b]"
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div
                    id={`faq-answer-${index}`}
                    className="px-6 pb-6 pt-1 text-xs sm:text-sm text-[#475569] leading-relaxed border-t border-[#f8fafc] animate-drawer"
                  >
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Still Have Questions Box */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#e2e8f0] text-center shadow-sm">
          <h3 className="font-heading font-extrabold text-lg text-[#0a1128] mb-1">
            Still have questions about admissions or course syllabus?
          </h3>
          <p className="text-xs text-[#64748b] mb-5">
            Our counselors near Getwell Hospital, Sakpura Mohlla, Sikar are available 9:00 AM – 7:00 PM to help you choose the right path.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href="tel:+919057683380"
              className="btn-primary text-xs font-bold py-2.5 px-5"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Helpline (+91 9057683380)</span>
            </a>
            <a
              href="https://wa.me/919057683380?text=Hello%20SRS%20Institute!%20I%20have%20a%20question%20regarding%20courses."
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary text-xs font-bold py-2.5 px-5"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#25d366]" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
