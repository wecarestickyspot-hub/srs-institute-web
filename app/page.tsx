import Hero from "@/components/Hero";
import CoursesSection from "@/components/CoursesSection";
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

      {/* 3. Why Choose SRS Advantage */}
      <WhyUs />

      {/* 4. Faculty & Mentors */}
      <TrainersSection />

      {/* 5. Online Certificate Verification */}
      <CertificateSection />

      {/* 6. Real Student Google Reviews */}
      <ReviewsSection />

      {/* 7. Frequently Asked Questions */}
      <FAQSection />

      {/* 8. Admission Enquiry & Free Demo Form */}
      <AdmissionSection />

      {/* 9. Campus Location & Google Maps */}
      <ContactSection />
    </main>
  );
}
