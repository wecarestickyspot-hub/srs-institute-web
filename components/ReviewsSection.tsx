import { reviewsData } from "@/data/reviews";
import { Star, CheckCircle2 } from "lucide-react";

export default function ReviewsSection() {
  return (
    <section id="reviews" className="py-11 lg:py-14 bg-[#ffffff]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="badge-gold mb-3.5">
            <Star className="w-3.5 h-3.5 fill-[#c59b27] text-[#c59b27]" />
            <span>Google Verified Ratings</span>
          </div>
          <h2 className="section-title mb-4">
            Real Reviews From Real Students
          </h2>
          <p className="section-subtitle mx-auto">
            Our students’ career growth, practical skill mastery, and positive testimonials are our proudest achievements.
          </p>
        </div>

        {/* Rating Overview Bar */}
        <div className="max-w-4xl mx-auto mb-14 p-6 sm:p-8 rounded-3xl bg-[#faf9f6] border border-[#e2e8f0] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-[#c59b27] text-[#0a1128] flex flex-col items-center justify-center shadow-lg shadow-[#c59b27]/30 flex-shrink-0">
              <span className="text-2xl font-black leading-none">4.9</span>
              <div className="flex text-white text-[10px] mt-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-2.5 h-2.5 fill-white text-white" />
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-lg text-[#0a1128]">
                Top Rated Computer Institute in Sikar
              </h3>
              <p className="text-xs text-[#64748b] mt-0.5">
                Based on 120+ verified student & parent reviews on Google Maps
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-[#cbd5e1] text-[#334155] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16a34a]" />
              100% Genuine Reviews
            </span>
            <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-[#cbd5e1] text-[#334155] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16a34a]" />
              Sakpura Mohlla Campus
            </span>
          </div>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {reviewsData.map((review) => (
            <div
              key={review.id}
              className="bg-[#ffffff] rounded-2xl p-7 border border-[#e2e8f0] shadow-sm hover:border-[#c59b27]/40 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Reviewer Header */}
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#fcf9f0] border border-[#c59b27]/30 flex items-center justify-center font-extrabold text-sm text-[#8c6a0f]">
                      {review.initial}
                    </div>
                    <div>
                      <h4 className="font-heading font-bold text-sm text-[#0a1128]">
                        {review.name}
                      </h4>
                      <p className="text-[11px] text-[#94a3b8]">{review.time}</p>
                    </div>
                  </div>

                  <div className="flex text-[#c59b27]">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#c59b27] text-[#c59b27]" />
                    ))}
                  </div>
                </div>

                {/* Review Content */}
                <p className="text-xs text-[#475569] leading-relaxed italic mb-5">
                  &ldquo;{review.content}&rdquo;
                </p>
              </div>

              {/* Course Tag */}
              <div className="pt-3 border-t border-[#f1f5f9] flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#c59b27] bg-[#fcf9f0] px-2.5 py-1 rounded-md border border-[#c59b27]/20">
                  {review.course}
                </span>
                <span className="text-[10px] text-[#94a3b8] font-medium">
                  {review.role}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
