import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog";
import { calculateTotals, formatPrice } from "@/lib/format";
import { appendRecord, readRecords } from "@/lib/storage";
import { sendEmail, wrapEmail, escapeHtml } from "@/lib/email";
import { EMPTY_BANK_DETAILS, getBankDetails, isBankConfigured } from "@/lib/bank-details";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function createOrderId() {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AC-${stamp}-${random}`;
}

function clean(value, max = 200) {
  return String(value || "").trim().slice(0, max);
}

function paymentPath(orderId, token) {
  return `/checkout/payment?order=${encodeURIComponent(orderId)}&token=${encodeURIComponent(token)}`;
}

function siteOrigin(request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  try {
    return new URL(request.url).origin;
  } catch {
    return "https://attractacouture.com";
  }
}

function bankDetailsBlock(bank) {
  if (!isBankConfigured(bank)) {
    return "<p>Our bank details will follow in a separate message. If you need them now, reply to this email and the atelier will assist you.</p>";
  }
  const rows = [
    ["Bank", bank.bankName],
    ["Account name", bank.accountName],
    ["Account number", bank.accountNumber],
    ["Sort code", bank.sortCode],
    ["SWIFT", bank.swiftCode]
  ]
    .filter(([, value]) => value)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#8a8a8a;">${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`
    )
    .join("");
  return `<table style="border-collapse:collapse;font-size:15px;">${rows}</table>${
    bank.instructions ? `<p style="margin-top:12px;">${escapeHtml(bank.instructions)}</p>` : ""
  }`;
}

function orderPayload(record, request) {
  return {
    orderId: record.orderId,
    subtotal: record.totals?.subtotal,
    discount: record.totals?.discount,
    shipping: record.totals?.shipping,
    total: record.totals?.total,
    status: record.status,
    paymentStatus: record.paymentStatus || "Pending Payment",
    nextUrl: record.paymentToken ? paymentPath(record.orderId, record.paymentToken) : null,
    customer: { name: record.customer?.name, email: record.customer?.email }
  };
}

export async function POST(request) {
  const limit = rateLimit(`checkout:${clientIp(request)}`, 8, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many orders in a short time. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { error: "We could not read your order. Please try again." },
        { status: 400 }
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (!rawItems.length) {
      return NextResponse.json(
        { error: "Your bag is empty." },
        { status: 400 }
      );
    }

    if (rawItems.length > 20) {
      return NextResponse.json(
        { error: "This order contains too many lines. Please contact the atelier." },
        { status: 400 }
      );
    }

    const customer = body.customer || {};
    const name = clean(customer.name, 80);
    const email = clean(customer.email, 254).toLowerCase();
    const phone = clean(customer.phone, 40);
    const address = clean(customer.address, 200);
    const city = clean(customer.city, 80);
    const state = clean(customer.state, 80);
    const note = clean(customer.note, 500);
    const idempotencyKey = clean(body.idempotencyKey, 80);

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please provide your full name." },
        { status: 400 }
      );
    }
    if (!EMAIL_PATTERN.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }
    if (phone.length < 7) {
      return NextResponse.json(
        { error: "Please provide a valid phone number." },
        { status: 400 }
      );
    }
    if (address.length < 5 || city.length < 2 || state.length < 2) {
      return NextResponse.json(
        { error: "Please provide a complete delivery address." },
        { status: 400 }
      );
    }

    if (idempotencyKey) {
      const existing = (await readRecords("orders.json")).find(
        (order) =>
          order.idempotencyKey === idempotencyKey &&
          String(order.customer?.email || "").toLowerCase() === email &&
          order.paymentToken
      );
      if (existing) {
        return NextResponse.json(
          { ...orderPayload(existing, request), duplicate: true },
          { status: 200 }
        );
      }
    }

    const products = await getProducts();
    const resolvedItems = [];

    for (const rawItem of rawItems) {
      const product = products.find((entry) => entry.id === rawItem?.id);
      if (!product) {
        return NextResponse.json(
          { error: "One of the pieces in your bag is no longer available." },
          { status: 400 }
        );
      }

      const size = String(rawItem.size || "");
      const color = String(rawItem.color || "");
      const qty = Math.max(1, Math.min(9, Number(rawItem.qty) || 1));

      if (!product.sizes.includes(size)) {
        return NextResponse.json(
          { error: `Please choose a valid size for ${product.name}.` },
          { status: 400 }
        );
      }

      if (!product.colors.some((option) => option.name === color)) {
        return NextResponse.json(
          { error: `Please choose a valid colour for ${product.name}.` },
          { status: 400 }
        );
      }

      resolvedItems.push({
        id: product.id,
        name: product.name,
        price: product.price,
        size,
        color,
        qty
      });
    }

    const promo = clean(body.promo, 24).toUpperCase();
    const totals = calculateTotals(resolvedItems, promo);
    const now = new Date().toISOString();
    const paymentToken = randomUUID();

    const record = {
      orderId: createOrderId(),
      items: resolvedItems,
      totals,
      promo: totals.code || null,
      customer: { name, email, phone, address, city, state, note },
      status: "received",
      paymentMethod: "bank-transfer",
      paymentStatus: "Pending Payment",
      paymentToken,
      idempotencyKey: idempotencyKey || null,
      paymentHistory: [
        { status: "Pending Payment", at: now, by: "system" }
      ],
      createdAt: now,
      updatedAt: now
    };

    await appendRecord("orders.json", record);

    const bank = await getBankDetails().catch(() => EMPTY_BANK_DETAILS);
    const paymentUrl = `${siteOrigin(request)}${paymentPath(record.orderId, paymentToken)}`;

    const lines = resolvedItems
      .map(
        (item) =>
          `<li>${escapeHtml(item.name)} — ${escapeHtml(item.color)} / ${escapeHtml(item.size)} × ${item.qty} — ${formatPrice(item.price * item.qty)}</li>`
      )
      .join("");

    try {
      await sendEmail({
        to: email,
        replyTo: process.env.EMAIL_TO || process.env.EMAIL_FROM,
        subject: `Your Attracta order ${record.orderId} — bank transfer details`,
        html: wrapEmail({
          title: `Thank you, ${escapeHtml(name.split(" ")[0] || "friend")}.`,
          body: `<p>Your order has been received and sent to the atelier. Please complete payment by bank transfer using the details below.</p><ul style="padding-left:18px;">${lines}</ul><p style="margin-top:16px;">Total: <strong>${formatPrice(totals.total)}</strong></p><p style="margin-top:16px;">Reference: <strong>${record.orderId}</strong></p>${bankDetailsBlock(bank)}<p style="margin-top:20px;"><a href="${paymentUrl}" style="display:inline-block;background:#171717;color:#fff;padding:12px 20px;text-decoration:none;">Upload your payment proof</a></p><p style="margin-top:16px;">Once you have paid, upload a receipt on the payment page so we can confirm your order. We will write again as soon as it is verified.</p>`
        })
      });
    } catch {
      // Non-blocking: order is already saved.
    }

    try {
      await sendEmail({
        to: process.env.EMAIL_TO || process.env.EMAIL_FROM,
        replyTo: email,
        subject: `New order ${record.orderId} — ${formatPrice(totals.total)}`,
        html: wrapEmail({
          title: "A new order for the atelier.",
          body: `<p><strong>${escapeHtml(name)}</strong> · ${escapeHtml(email)} · ${escapeHtml(phone)}</p><p>${escapeHtml(address)}, ${escapeHtml(city)}, ${escapeHtml(state)}</p><ul style="padding-left:18px;">${lines}</ul><p>Total: <strong>${formatPrice(totals.total)}</strong></p><p>Payment: bank transfer · Pending payment</p>${note ? `<p>Note: ${escapeHtml(note)}</p>` : ""}<p style="margin-top:16px;"><a href="${paymentUrl}">Open the payment page</a></p>`
        })
      });
    } catch {
      // Non-blocking.
    }

    return NextResponse.json(
      orderPayload(record, request),
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "We could not place your order right now. Please try again." },
      { status: 500 }
    );
  }
}
