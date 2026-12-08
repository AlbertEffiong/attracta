import { readRecords } from "@/lib/storage";
import { EMPTY_BANK_DETAILS, getBankDetails } from "@/lib/bank-details";
import PaymentsManager from "../components/PaymentsManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Payments — Atelier Admin" };

export default async function AdminPaymentsPage() {
  const [orders, bank] = await Promise.all([
    readRecords("orders.json"),
    getBankDetails().catch(() => EMPTY_BANK_DETAILS)
  ]);

  const paymentOrders = orders
    .filter((order) => order.paymentMethod === "bank-transfer" || order.paymentStatus)
    .reverse();

  return <PaymentsManager initialOrders={paymentOrders} bankDetails={bank} />;
}
