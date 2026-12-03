const rawApi = process.env.API_URL;
const API_URL = (rawApi ? rawApi.trim().replace(/^["']|["']$/g, "").replace(/\/+$/, "") : "") || "https://attracta.onrender.com";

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
  const data = await apiFetch("/api/products?limit=48");
  return data.products || [];
}

export async function getProductBySlug(slug) {
  const products = await getProducts();
  return products.find((product) => product.slug === slug) || null;
}

export async function getSiteContent() {
  return apiFetch("/api/site-content");
}