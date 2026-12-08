import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { readRecords, patchRecord } from "@/lib/storage";
import { putObject } from "@/lib/s3";
import { sendEmail, wrapEmail, escapeHtml } from "@/lib/email";
import { formatPrice } from "@/lib/format";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024;

const ALLOWED = {
  "image/jpeg": {
    ext: "jpg",
    matches: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  },
  "image/png": {
    ext: "png",
    matches: (bytes) =>
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
  },
  "image/webp": {
    ext: "webp",
    matches: (bytes) =>
      bytes.toString("ascii", 0, 4) === "RIFF" &&
      bytes.toString("ascii", 8, 12) === "WEBP"
  },
  "application/pdf": {
    ext: "pdf",
    matches: (bytes) => bytes.toString("ascii", 0, 5) === "%PDF-"
  }
};

function clean(value, max = 200) {
  return String(value || "").trim().slice(0, max);
}

export async function POST(request) {
  const limit = rateLimit(`payment-proof:${clientIp(request)}`, 10, 10 * 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many uploads. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const orderId = clean(form?.get("orderId"), 60);
  const token = clean(form?.get("token"), 80);

  if (!orderId || !token) {
    return NextResponse.json(
      { error: "This payment link is missing a reference. Please open the link from your order email." },
      { status: 400 }
    );
  }

  if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
    return NextResponse.json({ error: "Choose a receipt to upload." }, { status: 400 });
  }

  const type = String(file.type || "").toLowerCase();
  const spec = ALLOWED[type];

  if (!spec) {
    return NextResponse.json(
      { error: "Use a JPEG, PNG, WebP image or a PDF receipt." },
      { status: 415 }
    );
  }

  if (!file.size || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Your receipt must be between 1 byte and 10 MB." },
      { status: 400 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!spec.matches(bytes)) {
    return NextResponse.json(
      { error: "That file is not a valid image or PDF." },
      { status: 415 }
    );
  }

  const orders = await readRecords("orders.json");
  const order = orders.find(
    (entry) => entry.orderId === orderId && entry.paymentToken === token
  );

  if (!order) {
    return NextResponse.json(
      { error: "We could not find this order. Please use the link from your confirmation email." },
      { status: 404 }
    );
  }

  if (order.paymentStatus === "Payment Confirmed") {
    return NextResponse.json(
      { error: "This order has already been confirmed as paid." },
      { status: 409 }
    );
  }

  const now = new Date().toISOString();
  const key = `payment-proofs/${order.orderId}/${Date.now()}-${randomUUID()}.${spec.ext}`;
  const filename = clean(file.name, 200) || `receipt.${spec.ext}`;

  try {
    await putObject({
      key,
      body: bytes,
      contentType: type,
      cacheControl: "private, max-age=0, no-store"
    });
  } catch {
    return NextResponse.json(
      { error: "We could not store that receipt right now. Please try again." },
      { status: 500 }
    );
  }

  const proof = {
    key,
    name: filename,
    type,
    size: bytes.length,
    uploadedAt: now
  };

  const updated = await patchRecord(
    "orders.json",
    (entry) => entry.orderId === order.orderId,
    {
      paymentStatus: "Payment Under Review",
      updatedAt: now,
      payment: {
        ...(order.payment || {}),
        method: "bank-transfer",
        proof,
        note: null,
        verifiedAt: null,
        verifiedBy: null
      },
      paymentHistory: [
        ...(order.paymentHistory || []),
        { status: "Payment Under Review", at: now, by: "customer", proofName: filename }
      ]
    }
  );

  const lineItems = (order.items || [])
    .map(
      (item) =>
        `<li>${escapeHtml(item.name)} — ${escapeHtml(item.color)} / ${escapeHtml(item.size)} × ${item.qty}</li>`
    )
    .join("");

  try {
    await sendEmail({
      to: process.env.EMAIL_TO || process.env.EMAIL_FROM,
      replyTo: order.customer?.email,
      subject: `Payment proof uploaded — ${order.orderId}`,
      html: wrapEmail({
        title: "A payment receipt is waiting.",
        body: `<p><strong>${escapeHtml(order.customer?.name)}</strong> · ${escapeHtml(order.customer?.email)} · ${escapeHtml(order.customer?.phone)}</p><p>Order <strong>${order.orderId}</strong> · Total <strong>${formatPrice(order.totals?.total)}</strong></p><ul style="padding-left:18px;">${lineItems}</ul><p style="margin-top:12px;">Receipt: ${escapeHtml(filename)}</p><p>Review and confirm the payment in the admin payments page.</p>`
      })
    });
  } catch {
    // Non-blocking.
  }

  try {
    await sendEmail({
      to: order.customer?.email,
      replyTo: process.env.EMAIL_TO || process.env.EMAIL_FROM,
      subject: `We received your payment proof — ${order.orderId}`,
      html: wrapEmail({
        title: "Your receipt is with the atelier.",
        body: `<p>Hello ${escapeHtml(order.customer?.name?.split(" ")[0] || "there")},</p><p style="margin-top:12px;">Thank you. We have received your payment proof for order <strong>${order.orderId}</strong> and will verify it shortly.</p><p style="margin-top:12px;">You will receive another email as soon as your payment is confirmed.</p><p style="margin-top:16px;">With care,<br/>The Atelier</p>`
      })
    });
  } catch {
    // Non-blocking.
  }

  return NextResponse.json({
    ok: true,
    paymentStatus: updated?.paymentStatus || "Payment Under Review",
    proof: { name: proof.name, uploadedAt: proof.uploadedAt }
  });
}
