import { readRecords } from "@/lib/storage";
import OrdersManager from "../components/OrdersManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Orders — Atelier Admin" };

export default async function AdminOrdersPage() {
  const orders = await readRecords("orders.json");
  return <OrdersManager initialOrders={orders.reverse()} />;
}
