"use client";

import { useMemo, useState } from "react";
import {
  CalendarCheck,
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Sun,
} from "lucide-react";

export interface StudentAttendanceRecord {
  id: string;
  date: string; // "YYYY-MM-DD"
  status: string; // "PRESENT" | "ABSENT"
  markedBy: string;
  markedAt: string;
}

export interface StudentHolidayRecord {
  id: string;
  date: string;
  reason: string;
  scope: string; // "ALL" | "COURSE" | "TEACHER"
  courseName?: string | null;
  teacherName?: string | null;
}

interface StudentAttendanceCalendarProps {
  attendances: StudentAttendanceRecord[];
  holidays?: StudentHolidayRecord[];
  admissionDate: string;
  trackingStartDate?: string;
  todayIST: string;
}

type DayCellStatus =
  | "PRESENT"
  | "ABSENT_EXPLICIT"
  | "ABSENT_MISSED"
  | "HOLIDAY"
  | "CLASS_OFF"
  | "SUNDAY_OFF"
  | "TODAY_PENDING"
  | "FUTURE"
  | "BEFORE_ADMISSION";

interface CalendarDay {
  dateStr: string;
  dayNum: number;
  weekdayIndex: number;
  weekdayShort: string;
  status: DayCellStatus;
  record: StudentAttendanceRecord | null;
  holiday: StudentHolidayRecord | null;
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatMonthLabel(monthYYYYMM: string): string {
  const [y, m] = monthYYYYMM.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1, 1));
  return new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

function shiftMonth(monthYYYYMM: string, delta: number): string {
  const [y, m] = monthYYYYMM.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function formatShortDate(dateStr: string): string {
  const [y, m, day] = dateStr.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1, day));
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    weekday: "short",
    timeZone: "UTC",
  }).format(d);
}

function verificationLabel(markedBy: string): string {
  if (markedBy === "STUDENT_GPS") return "Campus GPS Check-In";
  if (markedBy === "TEACHER") return "Faculty Teacher";
  if (markedBy === "ADMIN") return "Institute Admin";
  if (markedBy === "STUDENT_PIN") return "Classroom Check-In";
  return markedBy;
}

export default function StudentAttendanceCalendar({
  attendances,
  holidays = [],
  admissionDate,
  trackingStartDate,
  todayIST,
}: StudentAttendanceCalendarProps) {
  const currentMonth = todayIST.slice(0, 7);
  const effectiveStart =
    trackingStartDate && /^\d{4}-\d{2}-\d{2}$/.test(trackingStartDate)
      ? trackingStartDate
      : /^\d{4}-\d{2}-\d{2}$/.test(admissionDate)
      ? admissionDate
      : `${currentMonth}-01`;
  const minMonth = /^\d{4}-\d{2}-\d{2}$/.test(admissionDate)
    ? admissionDate.slice(0, 7)
    : shiftMonth(currentMonth, -12);

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const calendar = useMemo(() => {
    const [year, month] = selectedMonth.split("-").map(Number);
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const firstDayWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();

    const recordMap = new Map<string, StudentAttendanceRecord>();
    for (const a of attendances) {
      recordMap.set(a.date, a);
    }

    const holidayMap = new Map<string, StudentHolidayRecord>();
    for (const h of holidays) {
      holidayMap.set(h.date, h);
    }

    const validAdmission = effectiveStart;

    const days: CalendarDay[] = [];
    let presentCount = 0;
    let explicitAbsentCount = 0;
    let missedAbsentCount = 0;
    let sundayCount = 0;
    let holidayOffCount = 0;
    let totalMonthWorkingDays = 0;
    let elapsedWorkingDays = 0;

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
      const dateStr = `${selectedMonth}-${String(dayNum).padStart(2, "0")}`;
      const weekdayIndex = new Date(Date.UTC(year, month - 1, dayNum)).getUTCDay();
      const weekdayShort = WEEKDAY_LABELS[weekdayIndex];
      const record = recordMap.get(dateStr) || null;
      const holiday = holidayMap.get(dateStr) || null;

      let status: DayCellStatus;

      if (weekdayIndex === 0) {
        status = "SUNDAY_OFF";
        sundayCount += 1;
      } else if (holiday) {
        status = holiday.scope === "ALL" ? "HOLIDAY" : "CLASS_OFF";
        holidayOffCount += 1;
      } else {
        totalMonthWorkingDays += 1;
        if (record?.status === "PRESENT") {
          status = "PRESENT";
          presentCount += 1;
          elapsedWorkingDays += 1;
        } else if (record?.status === "ABSENT") {
          status = "ABSENT_EXPLICIT";
          explicitAbsentCount += 1;
          elapsedWorkingDays += 1;
        } else if (dateStr < validAdmission) {
          status = "BEFORE_ADMISSION";
        } else if (dateStr > todayIST) {
          status = "FUTURE";
        } else if (dateStr === todayIST) {
          status = "TODAY_PENDING";
        } else {
          status = "ABSENT_MISSED";
          missedAbsentCount += 1;
          elapsedWorkingDays += 1;
        }
      }

      days.push({
        dateStr,
        dayNum,
        weekdayIndex,
        weekdayShort,
        status,
        record,
        holiday,
      });
    }

    const totalAbsent = explicitAbsentCount + missedAbsentCount;
    const denominator = presentCount + totalAbsent;
    const percent = denominator > 0 ? Math.round((presentCount / denominator) * 100) : 0;

    const absentDays = days.filter(
      (d) => d.status === "ABSENT_EXPLICIT" || d.status === "ABSENT_MISSED"
    );
    const holidayDays = days.filter(
      (d) => d.status === "HOLIDAY" || d.status === "CLASS_OFF"
    );

    const monthLogDays = [...days]
      .filter((d) => d.status !== "FUTURE" && d.status !== "BEFORE_ADMISSION")
      .reverse();

    return {
      firstDayWeekday,
      daysInMonth,
      days,
      presentCount,
      totalAbsent,
      sundayCount,
      holidayOffCount,
      totalMonthWorkingDays,
      elapsedWorkingDays,
      percent,
      absentDays,
      holidayDays,
      monthLogDays,
    };
  }, [attendances, holidays, admissionDate, effectiveStart, selectedMonth, todayIST]);

  const canGoNext = selectedMonth < currentMonth;
  const canGoPrev = selectedMonth > minMonth;

  return (
    <section className="bg-white rounded-3xl p-5 sm:p-8 border border-[#e2e8f0] shadow-sm space-y-6">
      {/* Header & Month Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-extrabold text-xl text-[#0a1128] flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-[#c59b27]" />
            <span>Monthly Attendance Tracker</span>
          </h2>
          <p className="text-xs text-[#64748b] mt-0.5">
            Sundays, Institute Holidays &amp; Class-Off dates are excluded automatically
            {effectiveStart > admissionDate && (
              <span className="block text-[11px] font-semibold text-[#8c6a0f] mt-0.5">
                Joined: {admissionDate} · App attendance tracked from {effectiveStart} (earlier dates not marked absent)
              </span>
            )}
          </p>
        </div>

        <div className="inline-flex items-center justify-between sm:justify-center gap-2 bg-[#faf9f6] border border-[#cbd5e1] rounded-2xl px-2 py-1.5">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => setSelectedMonth((m) => shiftMonth(m, -1))}
            className="p-1.5 rounded-xl hover:bg-white text-[#0a1128] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs sm:text-sm font-extrabold text-[#0a1128] min-w-[130px] text-center">
            {formatMonthLabel(selectedMonth)}
          </span>
          <button
            type="button"
            disabled={!canGoNext}
            onClick={() => setSelectedMonth((m) => shiftMonth(m, 1))}
            className="p-1.5 rounded-xl hover:bg-white text-[#0a1128] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 5 Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-[#faf9f6] border border-[#e2e8f0] text-center">
          <span className="text-2xl font-black text-[#0a1128]">
            {calendar.elapsedWorkingDays}
            <span className="text-xs font-bold text-[#64748b]">
              /{calendar.totalMonthWorkingDays}
            </span>
          </span>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748b] mt-1">
            Working Days
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
          <span className="text-2xl font-black text-emerald-700">{calendar.presentCount}</span>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-800 mt-1">
            Days Present
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-center">
          <span className="text-2xl font-black text-red-700">{calendar.totalAbsent}</span>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-red-800 mt-1">
            Days Absent
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-center">
          <span className="text-2xl font-black text-sky-700">
            {calendar.sundayCount + calendar.holidayOffCount}
          </span>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-sky-800 mt-1 flex items-center justify-center gap-1">
            <Sun className="w-3 h-3 text-sky-600" />
            <span>Off / Holidays</span>
          </span>
          <span className="block text-[10px] text-sky-700/80 mt-0.5">
            {calendar.sundayCount} Sun · {calendar.holidayOffCount} Off
          </span>
        </div>

        <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-[#fcf9f0] border border-[#c59b27]/40 text-center">
          <span className="text-2xl font-black text-[#8c6a0f]">{calendar.percent}%</span>
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8c6a0f] mt-1">
            Monthly Rate
          </span>
          <div className="w-full h-1.5 rounded-full bg-white mt-2 overflow-hidden border border-[#c59b27]/20">
            <div
              className={`h-full rounded-full transition-all ${
                calendar.percent >= 75
                  ? "bg-emerald-600"
                  : calendar.percent >= 50
                  ? "bg-amber-500"
                  : "bg-red-500"
              }`}
              style={{ width: `${calendar.percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Holidays & Class Off Spotlight */}
      {calendar.holidayDays.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-sky-50 via-blue-50/60 to-amber-50/50 border border-sky-200 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-900">
            <CalendarOff className="w-4 h-4 text-sky-600 flex-shrink-0" />
            <span>
              Institute Holidays &amp; Class Off in {formatMonthLabel(selectedMonth)} (
              {calendar.holidayDays.length})
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {calendar.holidayDays.map((d) => (
              <span
                key={d.dateStr}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border text-[11px] font-bold ${
                  d.status === "HOLIDAY"
                    ? "border-sky-200 text-sky-800"
                    : "border-amber-200 text-amber-800"
                }`}
              >
                <span>{formatShortDate(d.dateStr)}</span>
                <span className="opacity-75 font-semibold">
                  · {d.holiday?.reason} ({d.status === "HOLIDAY" ? "Holiday" : "Class Off"})
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Exact Absent Dates Spotlight */}
      {calendar.absentDays.length > 0 ? (
        <div className="p-4 sm:p-5 rounded-2xl bg-red-50 border border-red-200 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-red-800">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>
              Absent Dates in {formatMonthLabel(selectedMonth)} ({calendar.absentDays.length}{" "}
              {calendar.absentDays.length === 1 ? "Day" : "Days"})
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {calendar.absentDays.map((d) => (
              <span
                key={d.dateStr}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-red-200 text-[11px] font-bold text-red-700"
              >
                <span>{formatShortDate(d.dateStr)}</span>
                <span className="text-[10px] font-semibold text-red-500">
                  {d.status === "ABSENT_EXPLICIT" ? "(Marked)" : "(Missed)"}
                </span>
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>
            Zero absent days recorded in {formatMonthLabel(selectedMonth)} so far! Keep it up.
          </span>
        </div>
      )}

      {/* Visual Calendar Grid */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading font-extrabold text-sm text-[#0a1128]">
            Calendar View ({formatMonthLabel(selectedMonth)})
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#475569]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Present
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block" /> Absent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block" /> Holiday
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" /> Class Off
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 inline-block" /> Sun Off
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
          {WEEKDAY_LABELS.map((label, idx) => (
            <div
              key={label}
              className={`py-1.5 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider rounded-lg ${
                idx === 0 ? "text-slate-500 bg-slate-100" : "text-[#475569]"
              }`}
            >
              {label}
            </div>
          ))}

          {Array.from({ length: calendar.firstDayWeekday }).map((_, i) => (
            <div key={`empty-${i}`} className="h-12 sm:h-14" />
          ))}

          {calendar.days.map((d) => {
            let classes = "bg-[#f8fafc] border-[#e2e8f0] text-[#94a3b8]";
            let badgeText = "";
            let titleText = d.dateStr;

            if (d.status === "PRESENT") {
              classes = "bg-emerald-50 border-emerald-300 text-emerald-900";
              badgeText = "P";
              titleText = `${d.dateStr}: Present (${verificationLabel(
                d.record?.markedBy || ""
              )})`;
            } else if (d.status === "ABSENT_EXPLICIT" || d.status === "ABSENT_MISSED") {
              classes = "bg-red-50 border-red-300 text-red-800";
              badgeText = "A";
              titleText = `${d.dateStr}: Absent (${
                d.status === "ABSENT_EXPLICIT" ? "Marked Absent" : "Missed Working Day"
              })`;
            } else if (d.status === "HOLIDAY") {
              classes = "bg-sky-50 border-sky-300 text-sky-900";
              badgeText = "HOL";
              titleText = `${d.dateStr}: Institute Holiday — ${d.holiday?.reason}`;
            } else if (d.status === "CLASS_OFF") {
              classes = "bg-amber-50 border-amber-300 text-amber-900";
              badgeText = "OFF";
              titleText = `${d.dateStr}: Class Off — ${d.holiday?.reason}`;
            } else if (d.status === "SUNDAY_OFF") {
              classes = "bg-slate-100 border-slate-200 text-slate-500";
              badgeText = "SUN";
              titleText = `${d.dateStr}: Sunday (Coaching Off)`;
            } else if (d.status === "TODAY_PENDING") {
              classes = "bg-[#fcf9f0] border-[#c59b27]/60 text-[#8c6a0f]";
              badgeText = "WAIT";
              titleText = `${d.dateStr}: Pending today — check in from Home tab`;
            } else if (d.status === "BEFORE_ADMISSION") {
              classes = "bg-white border-dashed border-[#e2e8f0] text-[#cbd5e1]";
              titleText = `${d.dateStr}: Not tracked (before app tracking started on ${effectiveStart})`;
            }

            return (
              <div
                key={d.dateStr}
                title={titleText}
                className={`h-12 sm:h-14 rounded-xl border flex flex-col items-center justify-center p-1 transition-colors ${classes}`}
              >
                <span className="text-xs sm:text-sm font-extrabold leading-none">
                  {d.dayNum}
                </span>
                {badgeText && (
                  <span className="text-[9px] sm:text-[10px] font-bold mt-1 leading-none">
                    {badgeText}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Day-by-Day Table for Selected Month */}
      <div className="pt-4 border-t border-[#f1f5f9]">
        <h3 className="font-heading font-extrabold text-sm text-[#0a1128] mb-3">
          Daily Log — {formatMonthLabel(selectedMonth)}
        </h3>
        {calendar.monthLogDays.length === 0 ? (
          <p className="text-xs text-[#64748b] py-6 text-center">
            No coaching days recorded in this month yet.
          </p>
        ) : (
          <div className="overflow-x-auto max-h-96 overflow-y-auto rounded-2xl border border-[#e2e8f0]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#faf9f6] sticky top-0 z-10">
                <tr className="border-b border-[#e2e8f0] text-[#64748b] font-bold uppercase tracking-wider">
                  <th className="py-3 px-3">Date (IST)</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Details</th>
                  <th className="py-3 px-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {calendar.monthLogDays.map((d) => (
                  <tr
                    key={d.dateStr}
                    className={
                      d.status === "HOLIDAY"
                        ? "bg-sky-50/50"
                        : d.status === "CLASS_OFF"
                        ? "bg-amber-50/40"
                        : d.status === "SUNDAY_OFF"
                        ? "bg-slate-50/70"
                        : d.status === "ABSENT_EXPLICIT" || d.status === "ABSENT_MISSED"
                        ? "bg-red-50/40"
                        : "hover:bg-[#faf9f6]"
                    }
                  >
                    <td className="py-2.5 px-3 font-bold text-[#0a1128] whitespace-nowrap">
                      {formatShortDate(d.dateStr)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {d.status === "PRESENT" ? (
                        <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase bg-emerald-100 text-emerald-800">
                          PRESENT
                        </span>
                      ) : d.status === "ABSENT_EXPLICIT" || d.status === "ABSENT_MISSED" ? (
                        <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase bg-red-100 text-red-700">
                          ABSENT
                        </span>
                      ) : d.status === "HOLIDAY" ? (
                        <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase bg-sky-100 text-sky-800 border border-sky-200">
                          HOLIDAY
                        </span>
                      ) : d.status === "CLASS_OFF" ? (
                        <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase bg-amber-100 text-amber-800 border border-amber-200">
                          CLASS OFF
                        </span>
                      ) : d.status === "SUNDAY_OFF" ? (
                        <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase bg-slate-200 text-slate-700">
                          SUNDAY OFF
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase bg-[#fcf9f0] text-[#8c6a0f] border border-[#c59b27]/30">
                          PENDING TODAY
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[#475569]">
                      {d.status === "PRESENT"
                        ? verificationLabel(d.record?.markedBy || "")
                        : d.status === "ABSENT_EXPLICIT"
                        ? `Marked Absent (${verificationLabel(d.record?.markedBy || "")})`
                        : d.status === "ABSENT_MISSED"
                        ? "Missed Working Day (Not Marked)"
                        : d.status === "HOLIDAY"
                        ? `Institute Holiday: ${d.holiday?.reason}`
                        : d.status === "CLASS_OFF"
                        ? `Class Off: ${d.holiday?.reason}`
                        : d.status === "SUNDAY_OFF"
                        ? "Weekly Holiday — Coaching Closed"
                        : "Check in via Campus GPS on Home tab"}
                    </td>
                    <td className="py-2.5 px-3 text-right text-[#64748b] whitespace-nowrap">
                      {d.record
                        ? new Date(d.record.markedAt).toLocaleTimeString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
