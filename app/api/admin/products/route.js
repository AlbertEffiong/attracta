import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { getProducts, saveProducts } from "@/lib/catalog";
import { normalizeProduct } from "@/lib/product-input";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return NextResponse.json({ products: await getProducts() });
}

export async function POST(request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const products = await getProducts();
  const body = await request.json().catch(() => null);
  const { errors, product } = normalizeProduct(body, null, products);
  if (errors.length) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  await saveProducts([product, ...products]);
  return NextResponse.json({ product }, { status: 201 });
}
