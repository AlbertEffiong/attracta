"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/format";

const STATUSES = ["received", "processing", "shipped", "delivered", "cancelled"];

export default function OrdersManager({ initialOrders }) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");

  const orders = useMemo(
    () =>
      filter === "all"
        ? initialOrders
        : initialOrders.filter((order) => order.status === filter),
    [initialOrders, filter]
  );

  async function changeStatus(orderId, status) {
    setError("");
    const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error || "We could not update that order.");
      return;
    }
    router.refresh();
  }

  return (
    <>
      <header className="admin-head">
        <div>
          <span className="eyebrow">Fulfilment</span>
          <h1>Orders</h1>
          <p>Every order placed on the site, with customer and item details.</p>
        </div>
        <select
          className="admin-select admin-search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter orders by status"
        >
          <option value="all">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </header>

      {error && <div className="admin-message">{error}</div>}

      <section className="admin-card">
        <div className="admin-card__head">
          <h2>Orders ({orders.length})</h2>
        </div>
        {orders.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Placed</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.orderId}>
                    <td className="admin-table__name">{order.orderId}</td>
                    <td>
                      <div>{order.customer?.name}</div>
                      <div className="admin-table__sub">{order.customer?.email}</div>
                    </td>
                    <td>{formatPrice(order.totals?.total)}</td>
                    <td>
                      <select
                        className="admin-select"
                        value={order.status}
                        onChange={(event) =>
                          changeStatus(order.orderId, event.target.value)
                        }
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="admin-table__sub">
                      {new Date(order.createdAt).toLocaleDateString("en-NG")}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-admin btn-admin--ghost btn-admin--small"
                        onClick={() =>
                          setOpen(open === order.orderId ? null : order.orderId)
                        }
                      >
                        {open === order.orderId ? "Hide" : "Details"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">No orders in this view.</div>
        )}
      </section>

      {orders
        .filter((order) => open === order.orderId)
        .map((order) => (
          <section className="admin-card" key={order.orderId}>
            <div className="admin-card__head">
              <h2>{order.orderId}</h2>
              <span className="admin-tag admin-tag--gold">{order.status}</span>
            </div>
            <div className="admin-list">
              {order.items?.map((item, index) => (
                <div className="admin-list__row" key={`${item.id}-${index}`}>
                  <div>
                    <strong>
                      {item.name} × {item.qty}
                    </strong>
                    <p>
                      Size {item.size} · {item.color} · {formatPrice(item.price)}
                    </p>
                  </div>
                  <span>{formatPrice(item.price * item.qty)}</span>
                </div>
              ))}
            </div>
            <div className="admin-detail">
              <div>
                <span>Subtotal</span>
                <strong>{formatPrice(order.totals?.subtotal)}</strong>
              </div>
              <div>
                <span>Discount</span>
                <strong>{formatPrice(order.totals?.discount)}</strong>
              </div>
              <div>
                <span>Shipping</span>
                <strong>{formatPrice(order.totals?.shipping)}</strong>
              </div>
              <div>
                <span>Total</span>
                <strong>{formatPrice(order.totals?.total)}</strong>
              </div>
              <div>
                <span>Phone</span>
                <strong>{order.customer?.phone}</strong>
              </div>
              <div>
                <span>Address</span>
                <strong>
                  {[order.customer?.address, order.customer?.city, order.customer?.state]
                    .filter(Boolean)
                    .join(", ")}
                </strong>
              </div>
              {order.customer?.note && (
                <div>
                  <span>Note</span>
                  <strong>{order.customer.note}</strong>
                </div>
              )}
            </div>
          </section>
        ))}
    </>
  );
}
