export interface HolidayLike {
  id: string;
  date: string;
  reason: string;
  scope: string; // "ALL" | "COURSE" | "TEACHER"
  courseSlug?: string | null;
  courseName?: string | null;
  teacherId?: string | null;
  teacherName?: string | null;
  createdByRole?: string;
}

/**
 * Checks if a holiday/class-off applies to a given student.
 * Priority when multiple holidays exist on the same date: ALL (Institute Holiday) > COURSE/TEACHER (Class Off).
 */
export function findMatchingHolidayForStudent(
  holidays: HolidayLike[],
  dateStr: string,
  studentCourseSlug: string,
  studentTeacherId?: string | null
): HolidayLike | null {
  const sameDay = holidays.filter((h) => h.date === dateStr);
  if (sameDay.length === 0) return null;

  const instituteHoliday = sameDay.find((h) => h.scope === "ALL");
  if (instituteHoliday) return instituteHoliday;

  const courseHoliday = sameDay.find(
    (h) => h.scope === "COURSE" && h.courseSlug && h.courseSlug === studentCourseSlug
  );
  if (courseHoliday) return courseHoliday;

  if (studentTeacherId) {
    const teacherHoliday = sameDay.find(
      (h) =>
        h.scope === "TEACHER" &&
        h.teacherId === studentTeacherId &&
        (!h.courseSlug || h.courseSlug === studentCourseSlug)
    );
    if (teacherHoliday) return teacherHoliday;
  }

  return null;
}

export function buildHolidayMapForStudent(
  holidays: HolidayLike[],
  studentCourseSlug: string,
  studentTeacherId?: string | null
): Map<string, HolidayLike> {
  const map = new Map<string, HolidayLike>();
  const dates = new Set(holidays.map((h) => h.date));
  for (const d of dates) {
    const match = findMatchingHolidayForStudent(holidays, d, studentCourseSlug, studentTeacherId);
    if (match) map.set(d, match);
  }
  return map;
}
