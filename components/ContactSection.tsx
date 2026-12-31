import { MapPin, Phone, Mail, Clock, ExternalLink } from "lucide-react";

export default function ContactSection({ standalone = false }: { standalone?: boolean }) {
  return (
    <section id="contact" className={`py-11 lg:py-14 ${standalone ? "bg-[#ffffff]" : "bg-[#ffffff] border-t border-[#e2e8f0]"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="badge-gold mb-3.5">
            <MapPin className="w-3.5 h-3.5 text-[#8c6a0f]" />
            <span>Visit Our Campus</span>
          </div>
          <h2 className="section-title mb-4">
            Contact SRS Computer Institute
          </h2>
          <p className="section-subtitle mx-auto">
            Conveniently located Near Getwell Hospital, Sakpura Mohlla, Sikar. Walk in for free course counseling, a computer lab tour, and demo classes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: 4 Contact Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            {/* Address */}
            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] hover:border-[#c59b27]/40 transition-colors flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#c59b27]/15 border border-[#c59b27]/30 flex items-center justify-center text-[#8c6a0f] flex-shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
                  Campus Address
                </h3>
                <p className="text-sm font-bold text-[#0a1128] leading-snug">
                  Near Getwell Hospital, Sakpura Mohlla, Sikar, Rajasthan 332001
                </p>
                <p className="text-xs text-[#8c6a0f] font-semibold mt-1">
                  SRS Computer Center · Sikar Campus
                </p>
              </div>
            </div>

            {/* Phone & WhatsApp */}
            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] hover:border-[#c59b27]/40 transition-colors flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#c59b27]/15 border border-[#c59b27]/30 flex items-center justify-center text-[#8c6a0f] flex-shrink-0">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
                  Call & WhatsApp Helpline
                </h3>
                <a
                  href="tel:+919057683380"
                  className="text-base font-extrabold text-[#0a1128] hover:text-[#8c6a0f] transition-colors block"
                >
                  +91 9057683380
                </a>
                <a
                  href="https://wa.me/919057683380?text=Hello%20SRS%20Institute!%20I%20would%20like%20to%20visit%20the%20campus%20and%20enquire%20about%20courses%20(including%20the%201st%20January%20AI-Powered%20Development%20%26%20Automation%20batch)."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#15803d] font-bold mt-1 inline-flex items-center gap-1 hover:underline"
                >
                  <span>Chat directly on WhatsApp →</span>
                </a>
              </div>
            </div>

            {/* Email */}
            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] hover:border-[#c59b27]/40 transition-colors flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#c59b27]/15 border border-[#c59b27]/30 flex items-center justify-center text-[#8c6a0f] flex-shrink-0">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
                  Official Email
                </h3>
                <a
                  href="mailto:srsdigitalvision3380@gmail.com"
                  className="text-sm font-bold text-[#0a1128] hover:text-[#8c6a0f] transition-colors break-all"
                >
                  srsdigitalvision3380@gmail.com
                </a>
                <p className="text-xs text-[#64748b] mt-1">
                  Admission and certificate queries
                </p>
              </div>
            </div>

            {/* Timings */}
            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] hover:border-[#c59b27]/40 transition-colors flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#c59b27]/15 border border-[#c59b27]/30 flex items-center justify-center text-[#8c6a0f] flex-shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#475569] uppercase tracking-wider mb-1">
                  Class & Office Timings
                </h3>
                <p className="text-sm font-bold text-[#0a1128]">
                  Monday to Saturday: 9:00 AM – 7:00 PM
                </p>
                <p className="text-xs text-[#64748b] mt-1">
                  Sunday: Prior appointment for demo batches
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Google Maps Embed Card */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="bg-[#faf9f6] rounded-3xl p-4 sm:p-6 border border-[#e2e8f0] flex-grow flex flex-col justify-between shadow-sm overflow-hidden">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-extrabold text-base text-[#0a1128]">
                    SRS Computer Institute on Google Maps
                  </h3>
                  <p className="text-xs text-[#64748b]">
                    Near Getwell Hospital, Sakpura Mohlla, Sikar, Rajasthan
                  </p>
                </div>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=SRS+Computer+Center,+Near+Getwell+Hospital,+Sakpura+Mohlla,+Sikar,+Rajasthan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#8c6a0f] hover:underline flex items-center gap-1"
                >
                  <span>Open in Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Responsive Iframe Embed */}
              <div className="w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-[#cbd5e1] shadow-inner bg-slate-100 relative">
                <iframe
                  title="SRS Computer Institute Location Map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d7070.9024778919365!2d75.13990169098572!3d27.61053806200357!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396cbb78a46096ad%3A0xff608ee1d7fe2dc8!2sSRS%20Computer%20Center!5e0!3m2!1sen!2sin!4v1796716221832!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={true}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="w-full h-full"
                ></iframe>
              </div>

              <div className="mt-4 pt-3 border-t border-[#e2e8f0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748b]">
                <span>🚌 Easy auto-rickshaw & bus access from Sikar Kalyan Circle & Railway Station</span>
                <span className="font-bold text-[#15803d]">Free Student Parking Available</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
