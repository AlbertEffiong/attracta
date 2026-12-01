import { NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog";
import { calculateTotals } from "@/lib/format";
import { appendRecord } from "@/lib/storage";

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

export async function POST(request) {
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

    const record = {
      orderId: createOrderId(),
      items: resolvedItems,
      totals,
      promo: totals.code || null,
      customer: { name, email, phone, address, city, state, note },
      status: "received",
      createdAt: new Date().toISOString()
    };

    await appendRecord("orders.json", record);

    return NextResponse.json(
      {
        orderId: record.orderId,
        subtotal: totals.subtotal,
        discount: totals.discount,
        shipping: totals.shipping,
        total: totals.total,
        customer: { name, email }
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "We could not place your order right now. Please try again." },
      { status: 500 }
    );
  }
}
