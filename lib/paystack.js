const PAYSTACK_BASE = "https://api.paystack.co";

function secretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not set.");
  return key;
}

async function request(path, options = {}) {
  const response = await fetch(`${PAYSTACK_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    cache: "no-store"
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.status === false) {
    throw new Error(data.message || "Paystack request failed.");
  }
  return data.data;
}

export function isPaystackEnabled() {
  return Boolean(process.env.PAYSTACK_SECRET_KEY);
}

export async function initializeTransaction({ amount, email, reference, callbackUrl, metadata }) {
  return request("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({ amount, email, reference, callback_url: callbackUrl, metadata })
  });
}

export async function verifyTransaction(reference) {
  return request(`/transaction/verify/${encodeURIComponent(reference)}`);
}