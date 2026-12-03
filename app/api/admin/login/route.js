import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  createAdminToken,
  passwordMatches
} from "@/lib/admin-auth";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const password = String(body?.password || "");

  if (!passwordMatches(password)) {
    return NextResponse.json(
      { error: "That password is not correct." },
      { status: 401 }
    );
  }

  const isProduction = process.env.NODE_ENV === "production";

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createAdminToken(), {
    httpOnly: true,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
  return response;
}
