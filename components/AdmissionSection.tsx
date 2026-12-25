"use client";

import { useState, useEffect, useRef } from "react";
import { coursesData } from "@/data/courses";
import {
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";

export default function AdmissionSection({
  defaultCourse = "",
  standalone = false,
}: {
  defaultCourse?: string;
  standalone?: boolean;
}) {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    age: "",
    course: defaultCourse || "",
    message: "",
    website: "",
  });
  const loadedAtRef = useRef<number>(0);

  useEffect(() => {
    loadedAtRef.current = Date.now();
  }, []);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName.trim()) {
      setStatus({ type: "error", message: "Please enter your full name." });
      return;
    }

    const cleanPhone = formData.phone.replace(/[^\d+]/g, "");
    if (cleanPhone.length < 10) {
      setStatus({
        type: "error",
        message: "Please enter a valid 10-digit mobile number so we can reach you.",
      });
      return;
    }

    if (!formData.course) {
      setStatus({
        type: "error",
        message: "Please select the course you are interested in.",
      });
      return;
    }

    setLoading(true);
    setStatus({ type: "idle", message: "" });

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          submittedDelayMs: loadedAtRef.current ? Date.now() - loadedAtRef.current : 5000,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setStatus({
          type: "success",
          message:
            "Thank you! Your admission enquiry has been received. Our counselor will contact you within 24 hours.",
        });
        setFormData({
          fullName: "",
          phone: "",
          email: "",
          age: "",
          course: defaultCourse || "",
          message: "",
          website: "",
        });
      } else {
        setStatus({
          type: "error",
          message: data.message || "Failed to submit enquiry. Please call us directly.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Network error. Please call our helpline directly at +91 9057683380.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="admission"
      className={`py-16 lg:py-24 ${standalone ? "bg-[#ffffff]" : "bg-[#faf9f6] border-t border-[#e2e8f0]"}`}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="badge-gold mb-3.5">
            <GraduationCap className="w-3.5 h-3.5 text-[#8c6a0f]" />
            <span>Admissions Open</span>
          </div>
          <h2 className="section-title mb-4">
            Apply for Admission or Free Demo
          </h2>
          <p className="section-subtitle mx-auto">
            Take the first step towards an exciting tech and business career. Submit the form below and attend a 2-day free demo class at our Sikar campus.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#c59b27]/30 shadow-xl relative overflow-hidden">
          {/* Top Gold Accent Line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#b8860b] via-[#c59b27] to-[#dfb743]" />

          {/* Status Alert Banner */}
          {status.type === "success" && (
            <div className="mb-8 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-start gap-3.5 animate-drawer">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm">Enquiry Submitted Successfully!</h3>
                <p className="text-xs text-emerald-700 mt-1 leading-relaxed">
                  {status.message}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <a
                    href="tel:+919057683380"
                    className="text-xs font-bold text-emerald-900 underline flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Need instant confirmation? Call +91 9057683380</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {status.type === "error" && (
            <div className="mb-8 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center gap-3 text-xs font-semibold animate-drawer">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <span>{status.message}</span>
            </div>
          )}

          {/* New AI Batch Spotlight */}
          <div className="mb-6 p-4 rounded-2xl bg-[#fcf9f0] border border-[#c59b27]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#0a1128]">
              <span className="inline-block font-extrabold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 mr-2">
                Batches Start 1st Jan
              </span>
              <strong>AI-Powered Development & Automation</strong> — Learn Claude, OpenAI Codex, ChatGPT & Google Antigravity.
            </div>
            <button
              type="button"
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  course: "AI-Powered Development & Automation",
                  message:
                    prev.message ||
                    "Interested in the new AI-Powered Development & Automation batch starting 1st January (Claude, OpenAI, ChatGPT, Antigravity).",
                }))
              }
              className="text-xs font-bold text-[#8c6a0f] bg-white border border-[#c59b27]/40 hover:bg-[#c59b27] hover:text-white px-3 py-1.5 rounded-xl transition-colors flex-shrink-0 cursor-pointer"
            >
              Select AI Batch →
            </button>
          </div>

          {/* The Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Invisible honeypot field against automated spam bots */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="websiteField">Website</label>
              <input
                id="websiteField"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={formData.website}
                onChange={handleChange}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Full Name */}
              <div>
                <label htmlFor="fullNameInput" className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="fullNameInput"
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="e.g. Rahul Sharma"
                  className="form-input"
                  disabled={loading}
                />
              </div>

              {/* Phone Number */}
              <div>
                <label htmlFor="phoneInput" className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-2">
                  Mobile Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  id="phoneInput"
                  type="tel"
                  name="phone"
                  required
                  minLength={10}
                  pattern="[\+]?[0-9\s\-]{10,15}"
                  title="Please enter a valid 10-digit mobile number"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="form-input"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Course Selection */}
              <div>
                <label htmlFor="courseSelect" className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-2">
                  Course Interested In <span className="text-red-500">*</span>
                </label>
                <select
                  id="courseSelect"
                  name="course"
                  required
                  value={formData.course}
                  onChange={handleChange}
                  className="form-input"
                  disabled={loading}
                >
                  <option value="" disabled>
                    -- Select an Institute Course --
                  </option>
                  {coursesData.map((c) => (
                    <option key={c.slug} value={c.name}>
                      {c.name} ({c.duration}
                      {c.batchStart ? " · Starts 1st Jan" : ""})
                    </option>
                  ))}
                </select>
              </div>

              {/* Email Address */}
              <div>
                <label htmlFor="emailInput" className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-2">
                  Email Address <span className="text-[#64748b] font-normal">(Optional)</span>
                </label>
                <input
                  id="emailInput"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="rahul@example.com"
                  className="form-input"
                  disabled={loading}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Age / Qualification */}
              <div>
                <label htmlFor="ageInput" className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-2">
                  Your Age / Education <span className="text-[#64748b] font-normal">(Optional)</span>
                </label>
                <input
                  id="ageInput"
                  type="number"
                  name="age"
                  min="10"
                  max="99"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="e.g. 21"
                  className="form-input"
                  disabled={loading}
                />
              </div>

              {/* Campus Location Reminder */}
              <div className="p-3.5 rounded-xl bg-[#faf9f6] border border-[#e2e8f0] flex flex-col justify-center">
                <div className="text-xs font-bold text-[#0a1128] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#8c6a0f]" />
                  <span>Classroom Training Location:</span>
                </div>
                <div className="text-xs text-[#475569] mt-0.5 font-medium">
                  Near Getwell Hospital, Sakpura Mohlla, Sikar (Raj.)
                </div>
              </div>
            </div>

            {/* Message */}
            <div>
              <label htmlFor="messageInput" className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-2">
                Questions or Specific Requirements <span className="text-[#64748b] font-normal">(Optional)</span>
              </label>
              <textarea
                id="messageInput"
                name="message"
                rows={3}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell us about your background, preferred batch timing, or query (e.g. 1st Jan AI Batch: Claude, OpenAI, ChatGPT, Antigravity)..."
                className="form-input resize-none"
                disabled={loading}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-4 text-center justify-center font-bold text-sm uppercase tracking-wider shadow-lg"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  <span>Submitting Enquiry...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  <span>Submit Admission Enquiry →</span>
                </div>
              )}
            </button>

            <p className="text-center text-[11px] text-[#64748b]">
              🔒 We value your privacy. Your contact details are securely stored and never shared with third parties.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
