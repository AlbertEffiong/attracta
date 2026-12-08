import Link from "next/link";
import { readRecords } from "@/lib/storage";
import {
  EMPTY_BANK_DETAILS,
  getBankDetails,
  isBankConfigured
} from "@/lib/bank-details";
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

export default async function CheckoutPaymentPage({ searchParams }) {
  const params = await searchParams;
  const orderId = String(params?.order || "");
  const token = String(params?.token || "");

  if (!orderId || !token) return <InvalidLink />;

  let order = null;
  try {
    const orders = await readRecords("orders.json");
    order = orders.find(
      (entry) => entry.orderId === orderId && entry.paymentToken === token
    );
  } catch {
    order = null;
  }

  if (!order) return <InvalidLink />;

  const bank = await getBankDetails().catch(() => EMPTY_BANK_DETAILS);
  const proof = order.payment?.proof || null;

  const safeOrder = {
    orderId: order.orderId,
    name: order.customer?.name || "",
    email: order.customer?.email || "",
    items: order.items || [],
    totals: order.totals || {},
    paymentStatus: order.paymentStatus || "Pending Payment",
    proof: proof
      ? { name: proof.name, uploadedAt: proof.uploadedAt }
      : null,
    note: order.payment?.note || null
  };

  return (
    <PaymentClient
      order={safeOrder}
      token={token}
      bank={{
        bankName: bank.bankName,
        accountName: bank.accountName,
        accountNumber: bank.accountNumber,
        sortCode: bank.sortCode,
        swiftCode: bank.swiftCode,
        instructions: bank.instructions
      }}
      bankConfigured={isBankConfigured(bank)}
    />
  );
}
