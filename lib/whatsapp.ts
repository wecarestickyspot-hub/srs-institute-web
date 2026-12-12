import { normalizeIndianPhone } from "@/lib/session";

export const SITE_PORTAL_BASE_URL = "https://srscomputerinstitute.in";

export function buildWhatsAppUrl(phone: string, text: string): string {
  const normalized = normalizeIndianPhone(phone);
  const digits = normalized || phone.replace(/\D/g, "");
  const international =
    digits.length === 10
      ? `91${digits}`
      : digits.startsWith("91") && digits.length === 12
        ? digits
        : digits;
  return `https://wa.me/${international}?text=${encodeURIComponent(text)}`;
}

export function buildEnquiryFollowUpMessage(fullName: string, course: string): string {
  return [
    `Namaste ${fullName},`,
    `SRS Computer Institute (Near Getwell Hospital, Sakpura Mohlla, Sikar) se hum aapki *${course}* enquiry ke liye connect kar rahe hain.`,
    `Aap kab free Demo Class ya batch timing janne ke liye campus visit / call par baat kar sakte hain?`,
  ].join("\n\n");
}

export function buildStudentCredentialsMessage(params: {
  fullName: string;
  rollNo: string;
  phone: string;
  password: string;
  courseName: string;
}): string {
  return [
    `Namaste ${params.fullName},`,
    `Welcome to *SRS Computer Institute, Sikar*! Aapka Student Portal account ready hai:`,
    `Roll No: ${params.rollNo}\nCourse: ${params.courseName}\nMobile ID: ${params.phone}\nTemporary Password: ${params.password}`,
    `Portal / App Login:\n${SITE_PORTAL_BASE_URL}/student/login`,
    `(First login ke baad apna password change kar lein. Daily Attendance, Notes & Projects yahi milenge.)`,
  ].join("\n\n");
}

export function buildStudentPortalReminderMessage(params: {
  fullName: string;
  rollNo: string;
  courseName: string;
}): string {
  return [
    `Namaste ${params.fullName} (${params.rollNo}),`,
    `SRS Student App par aapke *${params.courseName}* ke Daily Notes, Projects aur Attendance updates check karein:`,
    `${SITE_PORTAL_BASE_URL}/student/login`,
  ].join("\n\n");
}

export function buildTeacherCredentialsMessage(params: {
  name: string;
  phone: string;
  password: string;
  coursesText: string;
}): string {
  return [
    `Namaste ${params.name},`,
    `SRS Computer Institute ke *Faculty Portal* ka login generate ho gaya hai:`,
    `Mobile ID: ${params.phone}\nPassword: ${params.password}\nAssigned Courses: ${params.coursesText}`,
    `Faculty Portal Login:\n${SITE_PORTAL_BASE_URL}/teacher/login`,
  ].join("\n\n");
}
