import { NextResponse } from "next/server";
import { sortProducts } from "@/lib/products";
import { getProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = (searchParams.get("category") || "all").toLowerCase();
  const query = (searchParams.get("q") || "").trim().toLowerCase();
  const sort = searchParams.get("sort") || "curated";
  const limit = Math.min(
    48,
    Math.max(1, Number(searchParams.get("limit")) || 48)
  );

  let result = await getProducts();

  if (category && category !== "all") {
    result = result.filter((product) => product.category === category);
  }

  if (query) {
    result = result.filter((product) => {
      const haystack = [
        product.name,
        product.collection,
        product.category,
        product.gender,
        product.description,
        ...product.colors.map((color) => color.name)
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }

  result = sortProducts(result, sort).slice(0, limit);

  return NextResponse.json({
    products: result,
    total: result.length,
    filters: { category, query, sort }
  });
}
