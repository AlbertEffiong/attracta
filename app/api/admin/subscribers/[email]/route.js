import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { removeRecord } from "@/lib/storage";

export async function DELETE(_request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { email } = await params;
  const removed = await removeRecord(
    "newsletter.json",
    (record) => record.email === decodeURIComponent(email)
  );
  if (!removed) {
    return NextResponse.json({ error: "Subscriber not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
