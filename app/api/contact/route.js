import { NextResponse } from "next/server";
import { appendRecord } from "@/lib/storage";
import { sendEmail, wrapEmail, escapeHtml } from "@/lib/email";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request) {
  const limit = rateLimit(`contact:${clientIp(request)}`, 5, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many notes in a short time. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "We could not read your note. Please try again." },
        { status: 400 }
      );
    }

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const subject = String(body.subject || "General enquiry").trim();
    const message = String(body.message || "").trim();
    const honeypot = String(body.website || "").trim();

    if (honeypot) {
      return NextResponse.json({
        message: "Thank you — your note has reached the atelier."
      });
    }

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "Please share your name (2–80 characters)." },
        { status: 400 }
      );
    }

    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (subject.length > 80) {
      return NextResponse.json(
        { error: "Please choose a shorter subject." },
        { status: 400 }
      );
    }

    if (message.length < 5 || message.length > 2000) {
      return NextResponse.json(
        { error: "Please write a note between 5 and 2,000 characters." },
        { status: 400 }
      );
    }

    const record = {
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString()
    };

    await appendRecord("contact.json", record);

    try {
      await sendEmail({
        to: process.env.EMAIL_TO || process.env.EMAIL_FROM,
        replyTo: email,
        subject: `Atelier enquiry: ${subject}`,
        html: wrapEmail({
          title: "A new note for the atelier.",
          body: `<p><strong>${escapeHtml(name)}</strong> &lt;${escapeHtml(email)}&gt;</p><p style="margin-top:12px;">${escapeHtml(message).replace(/\n/g, "<br/>")}</p>`
        })
      });
    } catch {
      // Non-blocking: keep the enquiry saved even if email fails.
    }

    try {
      await sendEmail({
        to: email,
        replyTo: process.env.EMAIL_TO || process.env.EMAIL_FROM,
        subject: "We received your note — Attracta Couture",
        html: wrapEmail({
          title: "Thank you for writing.",
          body: `<p>Dear ${escapeHtml(name.split(" ")[0] || "there")},</p><p style="margin-top:12px;">Your note has reached the atelier. We reply within one working day.</p><p style="margin-top:16px;">With care,<br/>The Atelier</p>`
        })
      });
    } catch {
      // Non-blocking.
    }

    return NextResponse.json(
      {
        message:
          "Your note has reached the atelier. We reply within one working day."
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "We could not send your note right now. Please try again." },
      { status: 500 }
    );
  }
}
