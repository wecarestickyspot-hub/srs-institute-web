"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { coursesData } from "@/data/courses";
import {
  Award,
  Users,
  Search,
  PlusCircle,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface CertificateItem {
  id: string;
  certId: string;
  studentName: string;
  course: string;
  issueDate: string;
  grade: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();

  // Form State
  const [formData, setFormData] = useState({
    certId: "",
    studentName: "",
    course: "",
    issueDate: new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    grade: "A+",
  });

  const [loading, setLoading] = useState(false);
  const [formStatus, setFormStatus] = useState<{
    type: "idle" | "success" | "error";
    message: string;
  }>({ type: "idle", message: "" });

  // Dashboard Data State
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [stats, setStats] = useState({ totalCertificates: 0, totalEnquiries: 0 });
  const [fetching, setFetching] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const refreshDashboardData = async (search = "") => {
    setFetching(true);
    try {
      const url = search ? `/api/admin?search=${encodeURIComponent(search)}` : "/api/admin";
      const res = await fetch(url);
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      if (data.success) {
        setCertificates(data.certificates || []);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    async function initialLoad() {
      try {
        const res = await fetch("/api/admin");
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        const data = await res.json();
        if (!ignore && data.success) {
          setCertificates(data.certificates || []);
          if (data.stats) setStats(data.stats);
        }
      } catch (err) {
        console.error("Dashboard initial load error:", err);
      } finally {
        if (!ignore) setFetching(false);
      }
    }
    initialLoad();
    return () => {
      ignore = true;
    };
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.certId.trim() || !formData.studentName.trim() || !formData.course) {
      setFormStatus({ type: "error", message: "Please fill out all required fields." });
      return;
    }

    setLoading(true);
    setFormStatus({ type: "idle", message: "" });

    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          certId: formData.certId.trim().toUpperCase(),
          studentName: formData.studentName.trim(),
          course: formData.course,
          issueDate: formData.issueDate.trim(),
          grade: formData.grade,
        }),
      });

      const result = await res.json();

      if (result.success) {
        setFormStatus({
          type: "success",
          message: `Certificate ${formData.certId.toUpperCase()} registered successfully!`,
        });
        setFormData({
          certId: "",
          studentName: "",
          course: "",
          issueDate: new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
          grade: "A+",
        });
        refreshDashboardData();
      } else {
        setFormStatus({
          type: "error",
          message: result.message || "Failed to register certificate.",
        });
      }
    } catch {
      setFormStatus({
        type: "error",
        message: "Network or database connection error.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] flex flex-col">
      {/* Top Admin Navigation Header */}
      <header className="bg-[#0a1128] text-white border-b border-[#1e293b] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#c59b27] flex-shrink-0">
              <Image
                src="/logo.jpg"
                alt="SRS Computer Institute"
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div>
              <span className="font-heading font-extrabold text-base tracking-tight text-white block">
                SRS Admin Dashboard
              </span>
              <span className="text-[11px] font-semibold text-[#c59b27] uppercase tracking-wider">
                Certificate Management System
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1] hover:text-white px-3 py-1.5 rounded-lg border border-white/20 hover:border-white transition-colors"
            >
              <span>View Live Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#c59b27]" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs font-bold bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-grow w-full">
        {/* Statistics Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          <div className="p-6 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                Total Certificates Issued
              </span>
              <div className="text-3xl font-extrabold text-[#0a1128] mt-1">
                {stats.totalCertificates}
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#c59b27]/15 text-[#c59b27] flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                Total Enquiries Captured
              </span>
              <div className="text-3xl font-extrabold text-[#0a1128] mt-1">
                {stats.totalEnquiries}
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#16a34a]/15 text-[#16a34a] flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#e2e8f0] shadow-sm flex items-center justify-between sm:col-span-2 lg:col-span-1">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">
                Database Status
              </span>
              <div className="text-sm font-bold text-[#16a34a] flex items-center gap-1.5 mt-2">
                <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse"></span>
                <span>PostgreSQL Live & Connected</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => refreshDashboardData(searchQuery)}
              className="p-3 rounded-xl bg-[#f8fafc] border border-[#cbd5e1] text-[#475569] hover:text-[#c59b27] transition-colors cursor-pointer"
              title="Refresh Data"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Dashboard 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Register New Certificate Form */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#c59b27]/30 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#b8860b] via-[#c59b27] to-[#dfb743]" />

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#fcf9f0] border border-[#c59b27]/30 text-[#c59b27] flex items-center justify-center">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                  Issue New Certificate
                </h2>
                <p className="text-xs text-[#64748b]">
                  Register verified student record into system
                </p>
              </div>
            </div>

            {/* Form Feedback */}
            {formStatus.type === "success" && (
              <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2.5 animate-drawer">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span>{formStatus.message}</span>
              </div>
            )}

            {formStatus.type === "error" && (
              <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2.5 animate-drawer">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <span>{formStatus.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                  Certificate ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="certId"
                  required
                  value={formData.certId}
                  onChange={(e) => setFormData({ ...formData, certId: e.target.value.toUpperCase() })}
                  placeholder="e.g. SRS2026042"
                  className="form-input font-mono font-bold"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                  Student Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="studentName"
                  required
                  value={formData.studentName}
                  onChange={handleChange}
                  placeholder="e.g. Rahul Sharma"
                  className="form-input"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                  Course Completed <span className="text-red-500">*</span>
                </label>
                <select
                  name="course"
                  required
                  value={formData.course}
                  onChange={handleChange}
                  className="form-input"
                  disabled={loading}
                >
                  <option value="" disabled>-- Select Course --</option>
                  {coursesData.map((c) => (
                    <option key={c.slug} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  <option value="Python Programming">Python Programming</option>
                  <option value="RSCIT Computer Course">RSCIT Computer Course</option>
                  <option value="Other Certification">Other Certification</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                    Issue Date
                  </label>
                  <input
                    type="text"
                    name="issueDate"
                    required
                    value={formData.issueDate}
                    onChange={handleChange}
                    placeholder="e.g. 15 March 2026"
                    className="form-input text-xs"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#475569] mb-1.5">
                    Grade Awarded
                  </label>
                  <select
                    name="grade"
                    value={formData.grade}
                    onChange={handleChange}
                    className="form-input"
                    disabled={loading}
                  >
                    <option value="A+">A+ (Distinction)</option>
                    <option value="A">A (Excellent)</option>
                    <option value="B+">B+ (Very Good)</option>
                    <option value="B">B (Good)</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3.5 mt-2 text-center justify-center font-bold text-xs uppercase tracking-wider shadow-md"
              >
                {loading ? "Registering Certificate..." : "Save Certificate Record →"}
              </button>
            </form>
          </div>

          {/* Right Column: Registered Certificates Table & Live Search */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#e2e8f0] shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="font-heading font-extrabold text-lg text-[#0a1128]">
                    Registered Certificates
                  </h2>
                  <p className="text-xs text-[#64748b]">
                    Search and view verified student records
                  </p>
                </div>

                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94a3b8]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      refreshDashboardData(e.target.value);
                    }}
                    placeholder="Search by ID or name..."
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#cbd5e1] focus:border-[#c59b27] outline-none"
                  />
                </div>
              </div>

              {/* Table or Empty State */}
              {fetching ? (
                <div className="py-16 text-center text-xs text-[#64748b]">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-[#c59b27] border-t-transparent mb-2"></div>
                  <p>Loading certificate records...</p>
                </div>
              ) : certificates.length === 0 ? (
                <div className="py-14 text-center bg-[#faf9f6] rounded-2xl border border-dashed border-[#cbd5e1]">
                  <Award className="w-10 h-10 text-[#94a3b8] mx-auto mb-2" />
                  <p className="text-sm font-bold text-[#0a1128]">No certificates found</p>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    {searchQuery ? "Try searching another term" : "Register your first certificate on the left"}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#e2e8f0] text-[#64748b] font-bold uppercase tracking-wider">
                        <th className="py-3 px-2">Cert ID</th>
                        <th className="py-3 px-2">Student</th>
                        <th className="py-3 px-2">Course</th>
                        <th className="py-3 px-2">Issue Date</th>
                        <th className="py-3 px-2 text-right">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1f5f9]">
                      {certificates.map((c) => (
                        <tr key={c.certId} className="hover:bg-[#faf9f6] transition-colors">
                          <td className="py-3 px-2 font-mono font-bold text-[#c59b27]">
                            <Link
                              href={`/verify?id=${c.certId}`}
                              target="_blank"
                              className="hover:underline flex items-center gap-1"
                              title="Verify publicly"
                            >
                              <span>{c.certId}</span>
                              <ExternalLink className="w-3 h-3 text-[#94a3b8]" />
                            </Link>
                          </td>
                          <td className="py-3 px-2 font-bold text-[#0a1128]">
                            {c.studentName}
                          </td>
                          <td className="py-3 px-2 text-[#475569] max-w-[160px] truncate" title={c.course}>
                            {c.course}
                          </td>
                          <td className="py-3 px-2 text-[#64748b]">
                            {c.issueDate}
                          </td>
                          <td className="py-3 px-2 text-right">
                            <span className="px-2 py-0.5 rounded bg-[#fcf9f0] border border-[#c59b27]/30 text-[#8c6a0f] font-bold text-[10px]">
                              {c.grade}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#f1f5f9] text-[11px] text-[#94a3b8] flex items-center justify-between">
              <span>Showing up to 50 recent records</span>
              <span>Direct PostgreSQL connection</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
