import "./admin.css";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { getProducts } from "@/lib/catalog";
import { readRecords } from "@/lib/storage";
import AdminNav from "./components/AdminNav";

export const metadata = {
  title: "Atelier Admin",
  robots: { index: false, follow: false }
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  if (!(await isAdmin())) redirect("/admin/login");

  const [products, orders, messages, subscribers] = await Promise.all([
    getProducts(),
    readRecords("orders.json"),
    readRecords("contact.json"),
    readRecords("newsletter.json")
  ]);

  const counts = {
    products: products.length,
    orders: orders.length,
    payments: orders.filter(
      (order) => order.paymentStatus === "Payment Under Review"
    ).length,
    messages: messages.length,
    subscribers: subscribers.length
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand">
          <strong>ATTRACTA</strong>
          <span>Atelier admin</span>
        </Link>
        <AdminNav counts={counts} />
        <div className="admin-sidebar__foot">
          <Link href="/" target="_blank">
            View website ↗
          </Link>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
