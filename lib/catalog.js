import { promises as fs } from "fs";
import path from "path";
import { products as seedProducts } from "./products";
import { readRecords, writeRecords } from "./storage";

const CATALOG_FILE = "products.json";
const CATALOG_PATH = path.join(process.cwd(), "data", CATALOG_FILE);

export async function getProducts() {
  try {
    await fs.access(CATALOG_PATH);
  } catch {
    await writeRecords(CATALOG_FILE, seedProducts);
  }
  return readRecords(CATALOG_FILE);
}

export async function saveProducts(products) {
  return writeRecords(CATALOG_FILE, products);
}

export async function getProductBySlug(slug) {
  const products = await getProducts();
  return products.find((product) => product.slug === slug) || null;
}
