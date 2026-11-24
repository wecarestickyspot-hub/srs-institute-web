import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    const expectedUser = process.env.ADMIN_USER;
    const expectedPass = process.env.ADMIN_PASS;

    if (!expectedUser || !expectedPass) {
      return NextResponse.json(
        { success: false, message: "Admin credentials are not configured in environment variables." },
        { status: 500 }
      );
    }

    if (username === expectedUser && password === expectedPass) {
      const response = NextResponse.json({ success: true, message: "Login successful!" });

      response.cookies.set({
        name: "admin_session",
        value: "srs_authorized_user_2026",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });

      return response;
    }

    return NextResponse.json(
      { success: false, message: "Invalid username or password." },
      { status: 401 }
    );
  } catch (error) {
    console.error("Login route error:", error);
    return NextResponse.json(
      { success: false, message: "Server error occurred during login." },
      { status: 500 }
    );
  }
}
