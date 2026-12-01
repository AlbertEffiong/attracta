import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { getProducts, saveProducts } from "@/lib/catalog";
import { normalizeProduct } from "@/lib/product-input";

export async function PATCH(request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  const products = await getProducts();
  const existing = products.find((product) => product.id === id);
  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const { errors, product } = normalizeProduct(body, existing, products);
  if (errors.length) {
    return NextResponse.json({ errors }, { status: 400 });
  }

  const next = products.map((entry) => (entry.id === id ? product : entry));
  await saveProducts(next);
  return NextResponse.json({ product });
}

export async function DELETE(_request, { params }) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  const products = await getProducts();
  const next = products.filter((product) => product.id !== id);
  if (next.length === products.length) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  await saveProducts(next);
  return NextResponse.json({ ok: true });
}
