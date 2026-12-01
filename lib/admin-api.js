import { NextResponse } from "next/server";
import { isAdmin } from "./admin-auth";

export async function requireAdmin() {
  if (await isAdmin()) return null;
  return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
}
