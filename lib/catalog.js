import { products as seedProducts } from "./products";
import { refreshLegacyProduct } from "./legacy-images";
import { readRecords, writeRecords } from "./storage";

const CATALOG_FILE = "products.json";

export async function getProducts() {
  const products = await readRecords(CATALOG_FILE);
  if (!products.length) {
    await writeRecords(CATALOG_FILE, seedProducts);
    return seedProducts.map(refreshLegacyProduct);
  }
  return products.map(refreshLegacyProduct);
}

export async function saveProducts(products) {
  return writeRecords(CATALOG_FILE, products);
}

export async function getProductBySlug(slug) {
  const products = await getProducts();
  return products.find((product) => product.slug === slug) || null;
}