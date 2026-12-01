import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "attracta_admin";
export const ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD || "atelier2026";

const SECRET = process.env.ADMIN_SECRET || ADMIN_PASSWORD;

function digest(value) {
  return createHmac("sha256", SECRET).update(value).digest("hex");
}

export function createAdminToken() {
  const stamp = String(Date.now());
  return `${stamp}.${digest(stamp)}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== "string") return false;
  const [stamp, signature] = token.split(".");
  if (!stamp || !signature) return false;
  const expected = digest(stamp);
  if (signature.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export function passwordMatches(value) {
  const actual = digest(String(value || ""));
  const expected = digest(ADMIN_PASSWORD);
  return timingSafeEqual(Buffer.from(actual), Buffer.from(expected));
}

export async function isAdmin() {
  const store = await cookies();
  return verifyAdminToken(store.get(ADMIN_COOKIE)?.value);
}
