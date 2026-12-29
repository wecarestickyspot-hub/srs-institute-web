import Hero from "@/components/Hero";
import CoursesSection from "@/components/CoursesSection";
import CourseFinder from "@/components/CourseFinder";
import GuidesPreviewSection from "@/components/GuidesPreviewSection";
import WhyUs from "@/components/WhyUs";
import TrainersSection from "@/components/TrainersSection";
import CertificateSection from "@/components/CertificateSection";
import ReviewsSection from "@/components/ReviewsSection";
import FAQSection from "@/components/FAQSection";
import AdmissionSection from "@/components/AdmissionSection";
import ContactSection from "@/components/ContactSection";

export default function Home() {
  return (
    <main className="flex-grow">
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Courses Section */}
      <CoursesSection />

      {/* 2b. Interactive Course Finder */}
      <section className="py-12 bg-[#faf9f6] border-t border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CourseFinder />
        </div>
      </section>

      {/* 3. Why Choose SRS Advantage */}
      <WhyUs />

      {/* 4. Faculty & Mentors */}
      <TrainersSection />

      {/* 5. Online Certificate Verification */}
      <CertificateSection />

      {/* 6. Real Student Google Reviews */}
      <ReviewsSection />

      {/* 6b. Career Guides Preview */}
      <GuidesPreviewSection />

      {/* 7. Frequently Asked Questions */}
      <FAQSection />

      {/* 8. Admission Enquiry & Free Demo Form */}
      <AdmissionSection />

      {/* 9. Campus Location & Google Maps */}
      <ContactSection />
    </main>
  );
}
