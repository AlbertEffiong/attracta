import Link from "next/link";
import { readRecords } from "@/lib/storage";
import {
  EMPTY_BANK_DETAILS,
  getBankDetails,
  isBankConfigured
} from "@/lib/bank-details";
import {
  toPublicPaymentOrder,
  toPublicBankDetails,
  backendOrigin
} from "@/lib/payment";
import PaymentClient from "./PaymentClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Bank transfer payment",
  robots: { index: false, follow: false }
};

function InvalidLink() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: "640px", textAlign: "center" }}>
        <span className="eyebrow">Payment</span>
        <h1 style={{ marginTop: "1rem" }}>This link is not valid.</h1>
        <p style={{ marginTop: "1rem" }}>
          Open the payment link from your order confirmation email, or contact
          the atelier and we will resend it.
        </p>
        <div className="order-success__actions" style={{ justifyContent: "center" }}>
          <Link href="/orders" className="btn btn--dark">
            Find my orders
          </Link>
          <Link href="/contact" className="btn">
            Contact the atelier
          </Link>
        </div>
      </div>
    </section>
  );
}

async function readFromDatabase(orderId, token) {
  if (!process.env.DATABASE_URL) return null;
  try {
    const orders = await readRecords("orders.json");
    return (
      orders.find(
        (entry) => entry.orderId === orderId && entry.paymentToken === token
      ) || null
    );
  } catch {
    return null;
  }
}

async function readFromBackend(orderId, token) {
  const origin = backendOrigin();
  if (!origin) return null;
  try {
    const response = await fetch(
      `${origin}/api/checkout/payment?order=${encodeURIComponent(
        orderId
      )}&token=${encodeURIComponent(token)}`,
      { cache: "no-store" }
    );
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export default async function CheckoutPaymentPage({ searchParams }) {
  const params = await searchParams;
  const orderId = String(params?.order || "");
  const token = String(params?.token || "");

  if (!orderId || !token) return <InvalidLink />;

  let order = null;
  let bank = EMPTY_BANK_DETAILS;
  let bankConfigured = false;

  const stored = await readFromDatabase(orderId, token);
  if (stored) {
    order = toPublicPaymentOrder(stored);
    bank = await getBankDetails().catch(() => EMPTY_BANK_DETAILS);
    bankConfigured = isBankConfigured(bank);
  } else {
    const payload = await readFromBackend(orderId, token);
    if (payload?.order) {
      order = payload.order;
      bank = payload.bank || EMPTY_BANK_DETAILS;
      bankConfigured = Boolean(payload.bankConfigured);
    }
  }

  if (!order) return <InvalidLink />;

  return (
    <PaymentClient
      order={order}
      token={token}
      bank={toPublicBankDetails(bank)}
      bankConfigured={bankConfigured}
    />
  );
}
