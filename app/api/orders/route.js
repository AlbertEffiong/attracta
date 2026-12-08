import { NextResponse } from "next/server";
import { readRecords } from "@/lib/storage";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const limit = rateLimit(`orders-lookup:${clientIp(request)}`, 20, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const { searchParams } = new URL(request.url);
  const email = (searchParams.get("email") || "").trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ error: "Please provide a valid email." }, { status: 400 });
  }

  const orders = (await readRecords("orders.json"))
    .filter((order) => String(order.customer?.email || "").toLowerCase() === email)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((order) => ({
      orderId: order.orderId,
      status: order.status,
      statusHistory: order.statusHistory || [],
      items: order.items || [],
      totals: order.totals || {},
      createdAt: order.createdAt,
      paymentStatus: order.paymentStatus || null,
      paymentMethod: order.paymentMethod || null,
      paymentNote: order.payment?.note || null,
      paymentUrl:
        order.paymentToken && order.paymentStatus !== "Payment Confirmed"
          ? `/checkout/payment?order=${encodeURIComponent(
              order.orderId
            )}&token=${encodeURIComponent(order.paymentToken)}`
          : null,
      cancelReason: order.cancelReason || null,
      cancelledBy: order.cancelledBy || null
    }));

  return NextResponse.json({ orders });
}