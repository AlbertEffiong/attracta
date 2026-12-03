"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/format";
import { ALL_STATUSES, STATUS_LABELS, canTransition } from "@/lib/order-status";
import { IconClose } from "@/components/Icons";

export default function OrdersManager({ initialOrders }) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(null);
  const [reason, setReason] = useState("");
  const [modalError, setModalError] = useState("");
  const [busy, setBusy] = useState(false);

  const orders = useMemo(
    () =>
      filter === "all"
        ? initialOrders
        : initialOrders.filter((order) => order.status === filter),
    [initialOrders, filter]
  );

  function requestChange(order, status) {
    if (status === order.status) return;
    setError("");
    setModalError("");
    setReason("");
    setPending({ order, status });
  }

  async function confirmChange() {
    if (!pending) return;
    if (pending.status === "cancelled" && reason.trim().length < 3) {
      setModalError("Please provide a reason for cancelling (at least 3 characters).");
      return;
    }
    setBusy(true);
    setModalError("");
    try {
      const response = await fetch(
        `/api/admin/orders/${encodeURIComponent(pending.order.orderId)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: pending.status, reason })
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setModalError(data.error || "We could not update that order.");
        return;
      }
      setPending(null);
      router.refresh();
    } catch {
      setModalError("We could not update that order.");
    } finally {
      setBusy(false);
    }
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
          {ALL_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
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
                      <span className="admin-tag admin-tag--gold">
                        {STATUS_LABELS[order.status] || order.status}
                      </span>
                    </td>
                    <td className="admin-table__sub">
                      {new Date(order.createdAt).toLocaleDateString("en-NG")}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn-admin btn-admin--ghost btn-admin--small"
                          onClick={() =>
                            setOpen(open === order.orderId ? null : order.orderId)
                          }
                        >
                          {open === order.orderId ? "Hide" : "Details"}
                        </button>
                      </div>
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
              <span className="admin-tag admin-tag--gold">
                {STATUS_LABELS[order.status] || order.status}
              </span>
            </div>

            <div className="admin-field admin-field--full">
              <label>Change status</label>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {ALL_STATUSES.filter((status) => status !== order.status).map(
                  (status) => {
                    const allowed = canTransition(order.status, status);
                    return (
                      <button
                        key={status}
                        type="button"
                        disabled={!allowed}
                        className="btn-admin btn-admin--ghost btn-admin--small"
                        title={allowed ? "" : "Not allowed from current status"}
                        onClick={() => requestChange(order, status)}
                      >
                        {STATUS_LABELS[status]}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {order.statusHistory?.length ? (
              <div className="admin-detail" style={{ marginTop: "1rem" }}>
                {order.statusHistory.map((entry, index) => (
                  <div key={index}>
                    <span>
                      {STATUS_LABELS[entry.status] || entry.status} ·{" "}
                      {new Date(entry.at).toLocaleString("en-NG")}
                    </span>
                    <strong>
                      {entry.by}
                      {entry.reason ? ` — ${entry.reason}` : ""}
                    </strong>
                  </div>
                ))}
              </div>
            ) : null}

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

      {pending ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal__head">
              <h2>
                Change to {STATUS_LABELS[pending.status]}?
              </h2>
              <button
                type="button"
                className="modal__close"
                onClick={() => setPending(null)}
                aria-label="Close"
              >
                <IconClose />
              </button>
            </div>
            <p className="modal__copy">
              You are about to mark order <strong>{pending.order.orderId}</strong> as{" "}
              <strong>{STATUS_LABELS[pending.status]}</strong>. The customer will be
              notified by email.
            </p>
            {pending.status === "cancelled" ? (
              <>
                <label htmlFor="admin-cancel-reason">Reason for cancelling</label>
                <textarea
                  id="admin-cancel-reason"
                  className="admin-textarea"
                  rows={3}
                  placeholder="e.g. out of stock, customer request"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                />
              </>
            ) : null}
            {modalError ? (
              <p className="form-status form-status--err">{modalError}</p>
            ) : null}
            <div className="modal__foot">
              <button
                type="button"
                className="btn"
                onClick={() => setPending(null)}
              >
                Go back
              </button>
              <button
                type="button"
                className="btn btn--dark"
                onClick={confirmChange}
                disabled={busy}
              >
                {busy ? "Updating…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}