import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { readRecords } from "@/lib/storage";
import { getObjectBytes } from "@/lib/s3";

export const runtime = "nodejs";

function safeFilename(value, fallback = "payment-proof") {
  return String(value || fallback)
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120) || fallback;
}

export async function GET(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { orderId } = await params;
  const orders = await readRecords("orders.json");
  const order = orders.find((entry) => entry.orderId === orderId);
  const proof = order?.payment?.proof;

  if (!proof?.key) {
    return NextResponse.json(
      { error: "No payment proof has been uploaded for this order." },
      { status: 404 }
    );
  }

  try {
    const { bytes, contentType } = await getObjectBytes(proof.key);
    return new Response(bytes, {
      headers: {
        "Content-Type": contentType || proof.type || "application/octet-stream",
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": `inline; filename="${safeFilename(proof.name)}"`,
        "Cache-Control": "private, no-store"
      }
    });
  } catch {
    return NextResponse.json(
      { error: "We could not open that receipt right now." },
      { status: 500 }
    );
  }
}
