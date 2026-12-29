import { redirect } from "next/navigation";

export default function TeacherLoginRedirectPage() {
  redirect("/student/login?role=teacher");
}
