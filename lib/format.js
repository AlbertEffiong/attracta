const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0
});

export function formatPrice(value) {
  return naira.format(Number(value) || 0);
}

export function displayPrice(product) {
  return product?.priceLabel || formatPrice(product?.price);
}

export function classNames(...values) {
  return values.filter(Boolean).join(" ");
}

export const FREE_SHIPPING_THRESHOLD = 500000;
export const STANDARD_SHIPPING = 15000;
export const PROMO_CODES = { ATTRACTA10: 0.1, ATELIER15: 0.15 };

export function calculateTotals(items, promoCode = "") {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.qty),
    0
  );
  const code = String(promoCode || "").trim().toUpperCase();
  const discountRate = PROMO_CODES[code] || 0;
  const discount = Math.round(subtotal * discountRate);
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  const total = Math.max(0, subtotal - discount) + shipping;

  return { subtotal, discount, discountRate, shipping, total, code };
}
