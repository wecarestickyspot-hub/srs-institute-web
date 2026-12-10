import { NextResponse } from "next/server";
import { TEACHER_COOKIE_NAME } from "@/lib/session";

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully.",
  });
  response.cookies.delete(TEACHER_COOKIE_NAME);
  return response;
}
