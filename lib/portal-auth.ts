import { prisma } from "@/lib/prisma";
import {
  getAdminSessionFromRequest,
  getStudentSessionFromRequest,
  getTeacherSessionFromRequest,
} from "@/lib/session";

export async function authenticateStudent(req: Request) {
  const session = await getStudentSessionFromRequest(req);
  if (!session) return null;

  const student = await prisma.student.findUnique({
    where: { id: session.studentId },
    select: {
      id: true,
      rollNo: true,
      fullName: true,
      phone: true,
      email: true,
      mustChangePassword: true,
      courseSlug: true,
      courseName: true,
      batchTiming: true,
      admissionDate: true,
      totalClasses: true,
      status: true,
      certId: true,
      tokenVersion: true,
      teacherId: true,
      teacher: {
        select: {
          id: true,
          name: true,
          designation: true,
        },
      },
    },
  });

  if (
    !student ||
    student.tokenVersion !== session.tokenVersion ||
    student.status === "SUSPENDED"
  ) {
    return null;
  }

  return student;
}

export async function authenticateTeacher(req: Request) {
  const session = await getTeacherSessionFromRequest(req);
  if (!session) return null;

  const teacher = await prisma.teacher.findUnique({
    where: { id: session.teacherId },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      designation: true,
      assignedCourses: true,
      isActive: true,
      tokenVersion: true,
    },
  });

  if (
    !teacher ||
    !teacher.isActive ||
    teacher.tokenVersion !== session.tokenVersion
  ) {
    return null;
  }

  return teacher;
}

export async function authenticateAdmin(req: Request) {
  return getAdminSessionFromRequest(req);
}
