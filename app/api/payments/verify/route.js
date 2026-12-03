import { NextResponse } from "next/server";
import { readRecords, patchRecord } from "@/lib/storage";
import { isPaystackEnabled, verifyTransaction } from "@/lib/paystack";

export const runtime = "nodejs";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const reference = searchParams.get("reference") || searchParams.get("trxref") || "";

  if (!reference) {
    return NextResponse.json({ error: "Missing payment reference." }, { status: 400 });
  }

  if (!isPaystackEnabled()) {
    return NextResponse.json({ error: "Payments are not enabled." }, { status: 503 });
  }

  try {
    const payment = await verifyTransaction(reference);

    if (!payment || payment.status !== "success") {
      return NextResponse.json({ status: "failed", reference }, { status: 402 });
    }

    const orders = await readRecords("orders.json");
    const order = orders.find((entry) => entry.orderId === reference);

    if (order && order.status !== "paid" && order.status !== "processing" && order.status !== "shipped" && order.status !== "delivered") {
      await patchRecord(
        "orders.json",
        (entry) => entry.orderId === reference,
        {
          status: "paid",
          payment: { ...(order.payment || {}), provider: "paystack", reference, paidAt: new Date().toISOString() },
          updatedAt: new Date().toISOString()
        }
      );
    }

    return NextResponse.json({
      status: "success",
      reference,
      orderId: order?.orderId || reference,
      amount: payment.amount
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "We could not verify your payment." },
      { status: 500 }
    );
  }
}