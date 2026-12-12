export interface AttendanceRegisterRow {
  rollNo: string;
  fullName: string;
  phone: string;
  courseName: string;
  batchTiming: string;
  status: string;
  attendances: { date: string; status: string }[];
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  // Prevent CSV formula injection in Excel if value starts with =, +, -, @
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function getDaysInMonthStrings(monthYYYYMM: string): string[] {
  const [yearStr, monthStr] = monthYYYYMM.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return [];
  }
  const totalDays = new Date(year, month, 0).getDate();
  const days: string[] = [];
  for (let d = 1; d <= totalDays; d += 1) {
    days.push(`${yearStr}-${monthStr.padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  }
  return days;
}

export function buildMonthlyAttendanceCsv(
  monthYYYYMM: string,
  students: AttendanceRegisterRow[]
): string {
  const dayDates = getDaysInMonthStrings(monthYYYYMM);
  const dayHeaders = dayDates.map((d) => d.slice(8));

  const headerRow = [
    "Roll No",
    "Student Name",
    "Mobile",
    "Course",
    "Batch Timing",
    "Account Status",
    ...dayHeaders,
    "Present Days",
    "Absent Days",
    "Total Marked",
    "Attendance %",
  ]
    .map(escapeCsvCell)
    .join(",");

  const dataRows = students.map((student) => {
    const dayStatusMap = new Map<string, string>();
    for (const att of student.attendances) {
      dayStatusMap.set(att.date, att.status);
    }

    let presentDays = 0;
    let absentDays = 0;

    const dayCells = dayDates.map((dateStr) => {
      const s = dayStatusMap.get(dateStr);
      if (s === "PRESENT") {
        presentDays += 1;
        return "P";
      }
      if (s === "ABSENT") {
        absentDays += 1;
        return "A";
      }
      return "-";
    });

    const totalMarked = presentDays + absentDays;
    const pct = totalMarked > 0 ? `${Math.round((presentDays / totalMarked) * 100)}%` : "0%";

    return [
      student.rollNo,
      student.fullName,
      student.phone,
      student.courseName,
      student.batchTiming,
      student.status,
      ...dayCells,
      presentDays,
      absentDays,
      totalMarked,
      pct,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  // Prepend UTF-8 BOM so Microsoft Excel detects UTF-8 properly
  return `\uFEFF${[headerRow, ...dataRows].join("\r\n")}`;
}
