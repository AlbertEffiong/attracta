import { NextResponse } from "next/server";
import { appendRecord, readRecords } from "@/lib/storage";

export const runtime = "nodejs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request) {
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
