import { NextResponse } from "next/server";
import { appendRecord } from "@/lib/storage";

export const runtime = "nodejs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request) {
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
