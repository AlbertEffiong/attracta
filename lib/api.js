import { products as seedProducts, campaignSlides } from "./products";

const rawApi = process.env.API_URL;
const API_URL = (rawApi ? rawApi.trim().replace(/^["']|["']$/g, "").replace(/\/+$/, "") : "") || "https://attracta.onrender.com";

const FALLBACK_CONTENT = {
  hero: {
    eyebrow: "Attracta Couture — Abuja",
    titleLead: "Quietly",
    titleEmphasis: "extraordinary.",
    lede:
      "Bespoke clothing, considered tailoring and ready-to-wear pieces, made with care in Abuja."
  },
  campaigns: campaignSlides
};

export async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  if (!response.ok) {
    throw new Error(`Backend ${response.status} for ${path}`);
  }
  return response.json();
}

export async function getProducts() {
  try {
    const data = await apiFetch("/api/products?limit=48");
    return data.products && data.products.length ? data.products : seedProducts;
  } catch {
    return seedProducts;
  }
}

export async function getProductBySlug(slug) {
  const products = await getProducts();
  return products.find((product) => product.slug === slug) || null;
}

export async function getSiteContent() {
  try {
    return await apiFetch("/api/site-content");
  } catch {
    return FALLBACK_CONTENT;
  }
}