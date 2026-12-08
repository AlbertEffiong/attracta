import { NextResponse } from "next/server";

export const config = {
  matcher: ["/api/:path*"]
};

const METHODS = "GET, POST, PUT, PATCH, DELETE, OPTIONS";
const HEADERS = "Content-Type, Authorization";

function allowedOrigins() {
  const raw = process.env.CORS_ORIGIN || process.env.FRONTEND_URL || "";
  return raw
    .split(",")
    .map((value) => value.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

function corsHeaders(request) {
  const origin = request.headers.get("origin");
  const allowed = allowedOrigins();

  if (!origin || !allowed.includes(origin)) {
    return { Vary: "Origin" };
  }

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": METHODS,
    "Access-Control-Allow-Headers": HEADERS,
    Vary: "Origin"
  };
}

export function proxy(request) {
  const headers = corsHeaders(request);

  if (request.method === "OPTIONS") {
    return new NextResponse(null, { status: 204, headers });
  }

  const length = Number(request.headers.get("content-length") || 0);
  const pathname = request.nextUrl.pathname;
  const exempt =
    pathname.startsWith("/api/admin/uploads") ||
    pathname === "/api/checkout/payment/upload";
  if (!exempt && length > 32 * 1024) {
    return NextResponse.json({ error: "Request body is too large." }, { status: 413, headers });
  }

  const response = NextResponse.next();
  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value);
  }
  return response;
}