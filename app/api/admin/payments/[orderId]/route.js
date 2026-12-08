import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { readRecords, patchRecord } from "@/lib/storage";
import { isPaymentDecision, paymentStatusLabel } from "@/lib/order-status";
import { sendEmail, wrapEmail, escapeHtml } from "@/lib/email";
import { formatPrice } from "@/lib/format";

export const runtime = "nodejs";

function clean(value, max = 500) {
  return String(value || "").trim().slice(0, max);
}

export async function PATCH(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { orderId } = await params;
  const body = await request.json().catch(() => null);
  const paymentStatus = String(body?.paymentStatus || "");
  const note = clean(body?.note, 500);

  if (!isPaymentDecision(paymentStatus)) {
    return NextResponse.json(
      { error: "Choose whether to confirm or reject this payment." },
      { status: 400 }
    );
  }

  if (paymentStatus === "Payment Rejected" && note.length < 3) {
    return NextResponse.json(
      { error: "Please give a reason for rejecting this payment." },
      { status: 400 }
    );
  }

  const orders = await readRecords("orders.json");
  const existing = orders.find((order) => order.orderId === orderId);
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (existing.paymentStatus === paymentStatus) {
    return NextResponse.json({ order: existing, unchanged: true });
  }

  const now = new Date().toISOString();
  const updated = await patchRecord(
    "orders.json",
    (order) => order.orderId === orderId,
    {
      paymentStatus,
      updatedAt: now,
      payment: {
        ...(existing.payment || {}),
        method: existing.payment?.method || "bank-transfer",
        verifiedAt: now,
        verifiedBy: "admin",
        note: note || null
      },
      paymentHistory: [
        ...(existing.paymentHistory || []),
        { status: paymentStatus, at: now, by: "admin", ...(note ? { note } : {}) }
      ]
    }
  );

  try {
    await sendEmail({
      to: existing.customer?.email,
      replyTo: process.env.EMAIL_TO || process.env.EMAIL_FROM,
      subject: `Payment ${paymentStatusLabel(paymentStatus).toLowerCase()} — ${orderId}`,
      html: wrapEmail({
        title:
          paymentStatus === "Payment Confirmed"
            ? "Your payment is confirmed."
            : "We could not verify your payment.",
        body:
          paymentStatus === "Payment Confirmed"
            ? `<p>Hello ${escapeHtml(existing.customer?.name?.split(" ")[0] || "there")},</p><p style="margin-top:12px;">We have confirmed your payment of <strong>${formatPrice(existing.totals?.total)}</strong> for order <strong>${orderId}</strong>. Your pieces are now with the atelier.</p><p style="margin-top:16px;">With care,<br/>The Atelier</p>`
            : `<p>Hello ${escapeHtml(existing.customer?.name?.split(" ")[0] || "there")},</p><p style="margin-top:12px;">We were unable to verify the payment proof for order <strong>${orderId}</strong>.</p>${note ? `<p style="margin-top:12px;">Reason: ${escapeHtml(note)}</p>` : ""}<p style="margin-top:12px;">Please reply to this email or contact the atelier so we can help you complete the payment.</p><p style="margin-top:16px;">With care,<br/>The Atelier</p>`
      })
    });
  } catch {
    // Non-blocking.
  }

  return NextResponse.json({ order: updated });
}
