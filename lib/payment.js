export function toPublicPaymentOrder(order) {
  const proof = order?.payment?.proof || null;
  return {
    orderId: order.orderId,
    name: order.customer?.name || "",
    email: order.customer?.email || "",
    items: order.items || [],
    totals: order.totals || {},
    paymentStatus: order.paymentStatus || "Pending Payment",
    proof: proof ? { name: proof.name, uploadedAt: proof.uploadedAt } : null,
    note: order.payment?.note || null
  };
}

export function toPublicBankDetails(bank) {
  return {
    bankName: bank?.bankName || "",
    accountName: bank?.accountName || "",
    accountNumber: bank?.accountNumber || "",
    sortCode: bank?.sortCode || "",
    swiftCode: bank?.swiftCode || "",
    instructions: bank?.instructions || ""
  };
}

export function backendOrigin() {
  const raw = process.env.API_URL;
  if (!raw) return "";
  return raw.trim().replace(/^["']|["']$/g, "").replace(/\/+$/, "");
}
