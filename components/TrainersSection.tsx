import Image from "next/image";
import { facultyData } from "@/data/faculty";

export default function TrainersSection() {
  return (
    <section id="trainers" className="py-16 lg:py-24 bg-[#ffffff]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="badge-gold mb-3.5">
            <span>Learn From Industry Experts</span>
          </div>
          <h2 className="section-title mb-4">
            Meet Our Experienced Faculty & Mentors
          </h2>
          <p className="section-subtitle mx-auto">
            Our instructors bring years of real-world corporate experience and passionate teaching to help you master modern tools and launch your dream career.
          </p>
        </div>

        {/* Faculty Grid (6 Mentors) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {facultyData.map((faculty) => (
            <div
              key={faculty.id}
              className="bg-[#faf9f6] rounded-2xl border border-[#e2e8f0] overflow-hidden hover:border-[#c59b27]/40 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              {/* Top Section with Image & Badge */}
              <div className="p-6 sm:p-7">
                <div className="flex items-start justify-between gap-4 mb-5">
                  {/* Photo Container */}
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#c59b27]/30 shadow-md bg-white flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                    <Image
                      src={faculty.avatar}
                      alt={faculty.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>

                  {/* Badge */}
                  <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#fcf9f0] text-[#8c6a0f] border border-[#c59b27]/30">
                    {faculty.badge}
                  </span>
                </div>

                {/* Name & Title */}
                <h3 className="font-heading font-extrabold text-xl text-[#0a1128] mb-1">
                  {faculty.name}
                </h3>
                <p className="text-xs font-bold text-[#8c6a0f] mb-3">
                  {faculty.role}
                </p>

                {/* Experience & Students count */}
                <div className="flex items-center gap-3 text-xs text-[#64748b] mb-4 pb-4 border-b border-[#e2e8f0]">
                  <span className="font-medium">{faculty.experience}</span>
                  <span>•</span>
                  <span className="font-bold text-[#15803d]">{faculty.students}</span>
                </div>

                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {faculty.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-semibold px-2.5 py-1 rounded-md bg-white text-[#334155] border border-[#e2e8f0]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Quote Footer inside Card */}
              <div className="px-6 py-4 bg-white border-t border-[#e2e8f0] text-xs text-[#475569] italic">
                &ldquo;{faculty.quote}&rdquo;
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
