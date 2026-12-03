import { NextResponse } from "next/server";
import { appendRecord, readRecords } from "@/lib/storage";
import { sendEmail, wrapEmail } from "@/lib/email";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request) {
  const limit = rateLimit(`newsletter:${clientIp(request)}`, 5, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const email = String(body?.email || "").trim().toLowerCase();

    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const existing = await readRecords("newsletter.json");
    if (existing.some((entry) => entry.email === email)) {
      return NextResponse.json({
        message: "You are already on the list — thank you for being here."
      });
    }

    await appendRecord("newsletter.json", {
      email,
      source: "website",
      createdAt: new Date().toISOString()
    });

    try {
      await sendEmail({
        to: email,
        subject: "Welcome to the inner circle — Attracta Couture",
        html: wrapEmail({
          title: "You're on the list.",
          body: `<p>Thank you for joining the Attracta inner circle. First access to new collections, private fittings and atelier invitations — four letters a year, written by hand.</p><p style="margin-top:16px;">With care,<br/>The Atelier</p>`
        })
      });
    } catch {
      // Non-blocking: a failed welcome email must not fail the signup.
    }

    return NextResponse.json(
      {
        message:
          "Welcome to the inner circle. Look out for our next letter from the atelier."
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "We could not add you to the list right now. Please try again." },
      { status: 500 }
    );
  }
}
