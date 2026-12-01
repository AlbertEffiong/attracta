import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { patchRecord } from "@/lib/storage";

const STATUSES = ["received", "processing", "shipped", "delivered", "cancelled"];

export async function PATCH(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { orderId } = await params;
  const body = await request.json().catch(() => null);
  const status = String(body?.status || "").toLowerCase();
  if (!STATUSES.includes(status)) {
    return NextResponse.json({ error: "Please choose a valid status." }, { status: 400 });
  }

  const order = await patchRecord(
    "orders.json",
    (record) => record.orderId === orderId,
    { status, updatedAt: new Date().toISOString() }
  );
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order });
}
