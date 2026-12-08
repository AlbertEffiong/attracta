const CATEGORIES = [
  "dresses",
  "tailoring",
  "ready-to-wear",
  "corporate",
  "traditional",
  "outerwear",
  "bridal",
  "bespoke"
];
const GENDERS = ["Women", "Men", "Unisex"];

function clean(value, max = 500) {
  return String(value || "").trim().slice(0, max);
}

function toLines(value, max = 12) {
  return String(value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, max);
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function parsePrice(value) {
  const text = String(value || "").trim();
  if (!text) return NaN;
  const multiplier = /\bk\b/i.test(text) ? 1000 : /\bm\b/i.test(text) ? 1000000 : 1;
  const digits = text.replace(/[^\d.]/g, "");
  const amount = Number(digits);
  return Number.isFinite(amount) ? amount * multiplier : NaN;
}

function normalizeColors(value) {
  if (Array.isArray(value)) {
    return value
      .map((entry) => {
        if (typeof entry === "string") {
          return { name: clean(entry, 40), hex: "#171717" };
        }
        return {
          name: clean(entry?.name, 40),
          hex: /^#[0-9a-f]{6}$/i.test(String(entry?.hex || ""))
            ? entry.hex
              : "#171717"
        };
      })
      .filter((color) => color.name)
      .slice(0, 12);
  }
  return toLines(value, 12).map((line) => {
    const [name, hex] = line.split(":").map((part) => part.trim());
    return {
      name: name.slice(0, 40),
        hex: /^#[0-9a-f]{6}$/i.test(hex || "") ? hex : "#171717"
    };
  });
}

function normalizeImages(value) {
  const images = (Array.isArray(value) ? value : toLines(value, 8))
    .map((entry) => clean(typeof entry === "string" ? entry : entry?.url, 500))
    .filter((url) => /^(https?:\/\/|\/)/i.test(url));
  return images.length
    ? images.slice(0, 8)
    : [
        "https://images.pexels.com/photos/18656573/pexels-photo-18656573.jpeg?auto=compress&cs=tinysrgb&w=1600"
      ];
}

export function normalizeProduct(input, existing, allProducts) {
  const errors = [];
  if (!input || typeof input !== "object") {
    return { errors: ["We could not read the product details."], product: null };
  }

  const name = clean(input.name, 120);
  const collection = clean(input.collection, 80) || "The Atelier";
  const category = clean(input.category, 40).toLowerCase();
  const gender = clean(input.gender, 20);
  const price = parsePrice(input.price);
  const compareAt =
    input.compareAt === "" || input.compareAt == null
      ? null
      : parsePrice(input.compareAt);
  const priceLabel = clean(input.priceLabel, 80);
  const description = String(input.description || "").trim().slice(0, 4000);
  const requestedSlug = slugify(input.slug || name);

  if (name.length < 2) errors.push("Please give the piece a name.");
  if (!CATEGORIES.includes(category)) errors.push("Please choose a category.");
  if (!GENDERS.includes(gender)) errors.push("Please choose a gender.");
  if (!Number.isFinite(price) || price <= 0) {
    errors.push("Please enter a valid price.");
  }
  if (
    compareAt != null &&
    (!Number.isFinite(compareAt) || compareAt <= 0)
  ) {
    errors.push("Please enter a valid compare-at price.");
  }
  if (description.length < 20) {
    errors.push("Please write a description of at least 20 characters.");
  }
  if (!requestedSlug) errors.push("Please provide a valid URL slug.");

  const duplicate = allProducts.some(
    (product) =>
      product.slug === requestedSlug && product.id !== existing?.id
  );
  if (duplicate) errors.push("That URL slug is already in use.");

  if (errors.length) return { errors, product: null };

  const colors = normalizeColors(input.colors);
  if (!colors.length) errors.push("Please add at least one colour.");
  const sizes = (Array.isArray(input.sizes) ? input.sizes : toLines(input.sizes, 30))
    .map((size) => clean(size, 10))
    .filter(Boolean)
    .slice(0, 30);
  if (!sizes.length) errors.push("Please add at least one size.");
  if (errors.length) return { errors, product: null };

  return {
    errors: [],
    product: {
      id: existing?.id || `ac-${Date.now().toString(36)}`,
      slug: requestedSlug,
      name,
      collection,
      category,
      gender,
      price,
      priceLabel: priceLabel || null,
      compareAt:
        compareAt != null && compareAt > price ? compareAt : null,
      badge: clean(input.badge, 40) || null,
      rating: existing?.rating ?? 5,
      reviews: existing?.reviews ?? 0,
      colors,
      sizes,
      images: normalizeImages(input.images),
      description,
      details: toLines(input.details, 12),
      materials: clean(input.materials, 500),
      care: clean(input.care, 500),
      featured: Boolean(input.featured),
      newArrival: Boolean(input.newArrival),
      limited: Boolean(input.limited),
      createdAt: existing?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  };
}

export const productCategories = CATEGORIES;
export const productGenders = GENDERS;
