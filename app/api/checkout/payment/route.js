import { NextResponse } from "next/server";
import { readRecords } from "@/lib/storage";
import {
  EMPTY_BANK_DETAILS,
  getBankDetails,
  isBankConfigured
} from "@/lib/bank-details";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { toPublicPaymentOrder, toPublicBankDetails } from "@/lib/payment";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const limit = rateLimit(`payment-page:${clientIp(request)}`, 30, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const { searchParams } = new URL(request.url);
  const orderId = (searchParams.get("order") || "").trim();
  const token = (searchParams.get("token") || "").trim();

  if (!orderId || !token) {
    return NextResponse.json(
      { error: "This payment link is missing a reference." },
      { status: 400 }
    );
  }

  const orders = await readRecords("orders.json");
  const order = orders.find(
    (entry) => entry.orderId === orderId && entry.paymentToken === token
  );

  if (!order) {
    return NextResponse.json(
      { error: "We could not find this order." },
      { status: 404 }
    );
  }

  const bank = await getBankDetails().catch(() => EMPTY_BANK_DETAILS);

  return NextResponse.json({
    order: toPublicPaymentOrder(order),
    bank: toPublicBankDetails(bank),
    bankConfigured: isBankConfigured(bank)
  });
}
