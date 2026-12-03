import { NextResponse } from "next/server";
import { readRecords, patchRecord } from "@/lib/storage";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { canTransition } from "@/lib/order-status";
import { sendEmail, wrapEmail, escapeHtml } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(request) {
  const limit = rateLimit(`orders-cancel:${clientIp(request)}`, 10, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const body = await request.json().catch(() => null);
  const orderId = String(body?.orderId || "").trim();
  const email = String(body?.email || "").trim().toLowerCase();
  const reason = String(body?.reason || "").trim().slice(0, 500);

  if (!orderId || !email) {
    return NextResponse.json({ error: "Missing order or email." }, { status: 400 });
  }
  if (reason.length < 3) {
    return NextResponse.json(
      { error: "Please provide a reason for cancelling (at least 3 characters)." },
      { status: 400 }
    );
  }

  const orders = await readRecords("orders.json");
  const existing = orders.find((order) => order.orderId === orderId);

  if (!existing || String(existing.customer?.email || "").toLowerCase() !== email) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (!canTransition(existing.status, "cancelled")) {
    return NextResponse.json(
      { error: "This order can no longer be cancelled." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  await patchRecord(
    "orders.json",
    (record) => record.orderId === orderId,
    {
      status: "cancelled",
      updatedAt: now,
      cancelReason: reason,
      cancelledBy: "customer",
      statusHistory: [
        ...(existing.statusHistory || []),
        { status: "cancelled", at: now, by: "customer", reason }
      ]
    }
  );

  try {
    await sendEmail({
      to: process.env.EMAIL_TO || process.env.EMAIL_FROM,
      replyTo: email,
      subject: `Order ${orderId} cancelled by customer`,
      html: wrapEmail({
        title: "A customer cancelled an order.",
        body: `<p><strong>${escapeHtml(existing.customer?.name)}</strong> · ${escapeHtml(email)}</p><p>Order <strong>${orderId}</strong></p><p style="margin-top:12px;">Reason: ${escapeHtml(reason)}</p>`
      })
    });
  } catch {
    // Non-blocking.
  }

  try {
    await sendEmail({
      to: email,
      subject: `Your Attracta order ${orderId} — cancelled`,
      html: wrapEmail({
        title: "Order cancelled.",
        body: `<p>Hello ${escapeHtml(existing.customer?.name?.split(" ")[0] || "there")},</p><p style="margin-top:12px;">Your order <strong>${orderId}</strong> has been cancelled.</p><p style="margin-top:12px;">Reason: ${escapeHtml(reason)}</p><p style="margin-top:16px;">With care,<br/>The Atelier</p>`
      })
    });
  } catch {
    // Non-blocking.
  }

  return NextResponse.json({ ok: true, orderId, status: "cancelled" });
}