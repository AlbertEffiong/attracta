import { getProducts } from "@/lib/catalog";
import ProductsManager from "../components/ProductsManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clothes — Atelier Admin" };

export default async function AdminProductsPage() {
  const products = await getProducts();
  return <ProductsManager initialProducts={products} />;
}
