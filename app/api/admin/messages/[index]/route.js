import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { removeRecord } from "@/lib/storage";

export async function DELETE(_request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { index } = await params;
  const removed = await removeRecord(
    "contact.json",
    (_record, position) => String(position) === index
  );
  if (!removed) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
