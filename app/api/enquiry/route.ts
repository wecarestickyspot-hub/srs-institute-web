import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Resend } from "resend";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rateCheck = checkRateLimit(`enquiry:${ip}`, 5, 15 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many requests. Please wait ${rateCheck.retryAfterSec} seconds or call +91 9057683380.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { fullName, phone, email, age, course, message, website, submittedDelayMs } = body;

    // Bot & automated spam traps (honeypot filled or instant programmatic submission)
    if (typeof website === "string" && website.trim().length > 0) {
      return NextResponse.json(
        { success: false, message: "Invalid form submission detected." },
        { status: 400 }
      );
    }
    if (typeof submittedDelayMs === "number" && submittedDelayMs >= 0 && submittedDelayMs < 1200) {
      return NextResponse.json(
        { success: false, message: "Please take a moment to review your details before submitting." },
        { status: 400 }
      );
    }

    const trimmedName = typeof fullName === "string" ? fullName.trim() : "";
    const trimmedPhone = typeof phone === "string" ? phone.trim() : "";
    const trimmedCourse = typeof course === "string" ? course.trim() : "";

    if (!trimmedName || trimmedName.length > 100 || !trimmedPhone || !trimmedCourse) {
      return NextResponse.json(
        { success: false, message: "Please provide your Full Name, Phone Number, and Course." },
        { status: 400 }
      );
    }

    // Clean phone number: extract digits and verify realistic Indian/standard mobile length
    const digitsOnly = trimmedPhone.replace(/\D/g, "");
    const cleanPhone = trimmedPhone.replace(/[^\d+]/g, "");
    if (digitsOnly.length < 10 || digitsOnly.length > 13 || cleanPhone.length < 10) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    // Prevent duplicate spam enquiries from the same phone & course within 10 minutes
    const recentWindow = new Date(Date.now() - 10 * 60 * 1000);
    const recentDuplicate = await prisma.enquiry.findFirst({
      where: {
        phone: cleanPhone,
        course: trimmedCourse,
        createdAt: { gte: recentWindow },
      },
      select: { id: true },
    });
    if (recentDuplicate) {
      return NextResponse.json(
        {
          success: false,
          message: "Your enquiry for this course was already received recently. Our counselor will call you soon.",
        },
        { status: 429 }
      );
    }

    const parsedAge = age ? parseInt(String(age), 10) : null;
    const validAge = parsedAge && !isNaN(parsedAge) && parsedAge > 5 && parsedAge < 100 ? parsedAge : null;

    // 1. Save to Database
    const newEnquiry = await prisma.enquiry.create({
      data: {
        fullName: trimmedName,
        phone: cleanPhone,
        email: email && typeof email === "string" && email.trim() ? email.trim() : null,
        age: validAge,
        course: trimmedCourse,
        message: message && typeof message === "string" && message.trim() ? message.trim() : null,
        emailFailed: false,
      },
    });

    // 2. Send Email via Resend if API key is configured
    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      try {
        const resend = new Resend(apiKey);
        await resend.emails.send({
          from: "SRS Computer Institute <onboarding@resend.dev>",
          to: "srsdigitalvision3380@gmail.com",
          subject: `🔔 New Admission Enquiry: ${trimmedName} (${trimmedCourse})`,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #ffffff;">
              <div style="background: linear-gradient(135deg, #0b132b, #1c2541); padding: 24px; color: #ffffff; text-align: center;">
                <h2 style="margin: 0; color: #d4af37; font-size: 20px; font-weight: 700;">SRS Computer Institute</h2>
                <p style="margin: 6px 0 0; font-size: 14px; color: #cbd5e1;">New Student Admission Enquiry</p>
              </div>
              <div style="padding: 24px; color: #1e293b;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr style="border-bottom: 1px solid #f1f5f9;">
                    <td style="padding: 10px 0; color: #64748b; font-size: 14px; width: 35%;">Student Name:</td>
                    <td style="padding: 10px 0; font-weight: 600; font-size: 15px;">${trimmedName}</td>
                  </tr>
                  <tr style="border-bottom: 1px solid #f1f5f9;">
                    <td style="padding: 10px 0; color: #64748b; font-size: 14px;">Mobile Phone:</td>
                    <td style="padding: 10px 0; font-weight: 600; font-size: 15px;"><a href="tel:${cleanPhone}" style="color: #b8922a; text-decoration: none;">${cleanPhone}</a></td>
                  </tr>
                  <tr style="border-bottom: 1px solid #f1f5f9;">
                    <td style="padding: 10px 0; color: #64748b; font-size: 14px;">Course Interested:</td>
                    <td style="padding: 10px 0; font-weight: 600; font-size: 15px; color: #0284c7;">${trimmedCourse}</td>
                  </tr>
                  ${email ? `<tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 10px 0; color: #64748b; font-size: 14px;">Email:</td><td style="padding: 10px 0; font-size: 14px;">${email}</td></tr>` : ""}
                  ${validAge ? `<tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 10px 0; color: #64748b; font-size: 14px;">Age:</td><td style="padding: 10px 0; font-size: 14px;">${validAge} years</td></tr>` : ""}
                  ${message ? `<tr><td style="padding: 10px 0; color: #64748b; font-size: 14px; vertical-align: top;">Query Message:</td><td style="padding: 10px 0; font-size: 14px; line-height: 1.6;">${message}</td></tr>` : ""}
                </table>
              </div>
              <div style="background: #f8fafc; padding: 16px 24px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #94a3b8; text-align: center;">
                Received from SRS Computer Institute Official Website · Near Getwell Hospital, Sakpura Mohlla, Sikar
              </div>
            </div>
          `,
        });
      } catch (emailErr) {
        console.error("Resend notification error:", emailErr);
        await prisma.enquiry.update({
          where: { id: newEnquiry.id },
          data: { emailFailed: true },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Enquiry submitted successfully! Our admissions counselor will contact you within 24 hours.",
      id: newEnquiry.id,
    });
  } catch (error) {
    console.error("Enquiry submission error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error. Please call +91 9057683380 directly." },
      { status: 500 }
    );
  }
}
