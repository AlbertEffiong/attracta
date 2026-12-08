import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { paymentStatusLabel } from "@/lib/order-status";
import { getProducts } from "@/lib/catalog";
import { readRecords } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata = { title: "Overview — Atelier Admin" };

const quickLinks = [
  { href: "/admin/products", title: "Add a piece", copy: "Publish new clothes to the shop." },
  { href: "/admin/orders", title: "Orders", copy: "Review and update order status." },
  { href: "/admin/payments", title: "Payments", copy: "Verify bank-transfer receipts." },
  { href: "/admin/messages", title: "Messages", copy: "Read notes sent to the atelier." },
  { href: "/admin/content", title: "Site content", copy: "Edit the hero and campaigns." }
];

export default async function AdminDashboard() {
  const [products, orders, messages, subscribers] = await Promise.all([
    getProducts(),
    readRecords("orders.json"),
    readRecords("contact.json"),
    readRecords("newsletter.json")
  ]);

  const revenue = orders.reduce(
    (sum, order) => sum + Number(order.totals?.total || 0),
    0
  );
  const awaiting = orders.filter((order) => order.status === "received").length;
  const paymentsToVerify = orders.filter(
    (order) => order.paymentStatus === "Payment Under Review"
  ).length;
  const recent = [...orders].reverse().slice(0, 6);

  return (
    <>
      <header className="admin-head">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>Good day, atelier.</h1>
          <p>Here is everything happening across Attracta Couture right now.</p>
        </div>
        <Link href="/admin/products" className="btn-admin">
          + Add a piece
        </Link>
      </header>

      <div className="admin-stats">
        <div className="admin-stat">
          <span>Revenue recorded</span>
          <strong>{formatPrice(revenue)}</strong>
          <small>Across {orders.length} orders</small>
        </div>
        <div className="admin-stat">
          <span>Orders to handle</span>
          <strong>{awaiting}</strong>
          <small>Still marked received</small>
        </div>
        <div className="admin-stat">
          <span>Payments to verify</span>
          <strong>{paymentsToVerify}</strong>
          <small>
            <Link href="/admin/payments">Review receipts</Link>
          </small>
        </div>
        <div className="admin-stat">
          <span>Live pieces</span>
          <strong>{products.length}</strong>
          <small>{products.filter((p) => p.newArrival).length} new arrivals</small>
        </div>
        <div className="admin-stat">
          <span>Inbox</span>
          <strong>{messages.length}</strong>
          <small>{subscribers.length} newsletter subscribers</small>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-card__head">
          <h2>Quick actions</h2>
        </div>
        <div className="admin-quick">
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              <strong>{link.title}</strong>
              <small>{link.copy}</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card__head">
          <h2>Recent orders</h2>
          <Link href="/admin/orders" className="btn-admin btn-admin--ghost btn-admin--small">
            View all
          </Link>
        </div>
        {recent.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Placed</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((order) => (
                  <tr key={order.orderId}>
                    <td className="admin-table__name">{order.orderId}</td>
                    <td>
                      <div>{order.customer?.name}</div>
                      <div className="admin-table__sub">{order.customer?.email}</div>
                    </td>
                    <td>{formatPrice(order.totals?.total)}</td>
                    <td>
                      <span className="admin-tag admin-tag--gold">{order.status}</span>
                    </td>
                    <td>
                      {order.paymentStatus ? (
                        <span className="admin-tag">
                          {paymentStatusLabel(order.paymentStatus)}
                        </span>
                      ) : (
                        <span className="admin-table__sub">—</span>
                      )}
                    </td>
                    <td className="admin-table__sub">
                      {new Date(order.createdAt).toLocaleDateString("en-NG")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">No orders yet.</div>
        )}
      </section>
    </>
  );
}
