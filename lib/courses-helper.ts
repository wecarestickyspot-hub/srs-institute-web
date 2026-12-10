import { coursesData } from "@/data/courses";

export const EXTRA_COURSES = [
  { slug: "python-programming", name: "Python Programming" },
  { slug: "rscit-computer-course", name: "RSCIT Computer Course" },
];

export const ALL_COURSE_OPTIONS = [
  ...coursesData.map((c) => ({ slug: c.slug, name: c.name })),
  ...EXTRA_COURSES,
];

export function resolveCourse(courseInput: string): { slug: string; name: string } {
  const clean = courseInput.trim();
  const foundMain = coursesData.find(
    (c) =>
      c.slug.toLowerCase() === clean.toLowerCase() ||
      c.name.toLowerCase() === clean.toLowerCase()
  );
  if (foundMain) return { slug: foundMain.slug, name: foundMain.name };

  const foundExtra = EXTRA_COURSES.find(
    (c) =>
      c.slug.toLowerCase() === clean.toLowerCase() ||
      c.name.toLowerCase() === clean.toLowerCase()
  );
  if (foundExtra) return { slug: foundExtra.slug, name: foundExtra.name };

  const generatedSlug = clean
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return { slug: generatedSlug || "custom", name: clean };
}
