import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { readRecords, patchRecord } from "@/lib/storage";
import { ALL_STATUSES, canTransition, STATUS_LABELS } from "@/lib/order-status";
import { sendEmail, wrapEmail, escapeHtml } from "@/lib/email";

export async function PATCH(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { orderId } = await params;
  const body = await request.json().catch(() => null);
  const status = String(body?.status || "").toLowerCase();
  const reason = String(body?.reason || "").trim().slice(0, 500);

  if (!ALL_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Please choose a valid status." }, { status: 400 });
  }

  const orders = await readRecords("orders.json");
  const existing = orders.find((order) => order.orderId === orderId);
  if (!existing) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  if (!canTransition(existing.status, status)) {
    return NextResponse.json(
      { error: `Cannot change from ${STATUS_LABELS[existing.status]} to ${STATUS_LABELS[status]}.` },
      { status: 400 }
    );
  }

  if (status === "cancelled" && reason.length < 3) {
    return NextResponse.json(
      { error: "Please provide a reason for cancelling (at least 3 characters)." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const changes = {
    status,
    updatedAt: now,
    statusHistory: [
      ...(existing.statusHistory || []),
      { status, at: now, by: "admin", ...(reason ? { reason } : {}) }
    ],
    ...(status === "cancelled"
      ? { cancelReason: reason, cancelledBy: "admin" }
      : {})
  };

  const order = await patchRecord(
    "orders.json",
    (record) => record.orderId === orderId,
    changes
  );

  try {
    await sendEmail({
      to: existing.customer?.email,
      subject: `Your Attracta order ${orderId} — ${STATUS_LABELS[status]}`,
      html: wrapEmail({
        title: `Order ${STATUS_LABELS[status].toLowerCase()}.`,
        body: `<p>Hello ${escapeHtml(existing.customer?.name?.split(" ")[0] || "there")},</p><p style="margin-top:12px;">The status of your order <strong>${orderId}</strong> is now <strong>${STATUS_LABELS[status]}</strong>.</p>${reason ? `<p style="margin-top:12px;">Reason: ${escapeHtml(reason)}</p>` : ""}<p style="margin-top:16px;">With care,<br/>The Atelier</p>`
      })
    });
  } catch {
    // Non-blocking.
  }

  return NextResponse.json({ order });
}