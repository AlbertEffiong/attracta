export const ORDER_FLOW = ["received", "processing", "shipped", "delivered"];
export const ALL_STATUSES = [...ORDER_FLOW, "cancelled"];

export const STATUS_LABELS = {
  received: "Received",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled"
};

export function canTransition(from, to) {
  if (from === to) return true;
  if (to === "cancelled") return from !== "delivered" && from !== "cancelled";
  const fromIndex = ORDER_FLOW.indexOf(from);
  const toIndex = ORDER_FLOW.indexOf(to);
  if (fromIndex === -1 || toIndex === -1) return false;
  return toIndex > fromIndex;
}

export function nextStatus(from) {
  const index = ORDER_FLOW.indexOf(from);
  if (index === -1 || index === ORDER_FLOW.length - 1) return null;
  return ORDER_FLOW[index + 1];
}

export function isTerminal(status) {
  return status === "delivered" || status === "cancelled";
}

export const PAYMENT_STATUSES = [
  "Pending Payment",
  "Payment Under Review",
  "Payment Confirmed",
  "Payment Rejected"
];

export const PAYMENT_STATUS_LABELS = {
  "Pending Payment": "Pending payment",
  "Payment Under Review": "Under review",
  "Payment Confirmed": "Payment confirmed",
  "Payment Rejected": "Payment rejected"
};

export const PAYMENT_DECISIONS = ["Payment Confirmed", "Payment Rejected"];

export function isPaymentStatus(value) {
  return PAYMENT_STATUSES.includes(value);
}

export function isPaymentDecision(value) {
  return PAYMENT_DECISIONS.includes(value);
}

export function paymentStatusLabel(value) {
  return PAYMENT_STATUS_LABELS[value] || value || "Pending payment";
}
