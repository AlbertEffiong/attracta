"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/format";
import {
  ORDER_FLOW,
  STATUS_LABELS,
  canTransition,
  paymentStatusLabel
} from "@/lib/order-status";
import { IconClose } from "@/components/Icons";

function Timeline({ order }) {
  if (order.status === "cancelled") {
    return (
      <div className="order-cancel-banner">
        <strong>Cancelled</strong>
        {order.cancelReason ? <span> — {order.cancelReason}</span> : null}
      </div>
    );
  }
  const currentIndex = ORDER_FLOW.indexOf(order.status);
  return (
    <div className="order-timeline">
      {ORDER_FLOW.map((step, index) => {
        const done = index <= currentIndex;
        return (
          <div
            key={step}
            className={`order-timeline__step${done ? " is-done" : ""}${
              index === currentIndex ? " is-current" : ""
            }`}
          >
            <span className="order-timeline__dot" />
            <span className="order-timeline__label">{STATUS_LABELS[step]}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function OrdersClient() {
  const [email, setEmail] = useState("");
  const [lookupEmail, setLookupEmail] = useState("");
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(null);
  const [reason, setReason] = useState("");
  const [modalError, setModalError] = useState("");
  const [busy, setBusy] = useState(false);

  async function lookup(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setOrders(null);
    try {
      const response = await fetch(`/api/orders?email=${encodeURIComponent(email.trim())}`, {
        credentials: "include"
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We could not find your orders.");
      setLookupEmail(email.trim());
      setOrders(data.orders);
    } catch (lookupError) {
      setError(lookupError.message);
    } finally {
      setLoading(false);
    }
  }

  function openCancel(order) {
    setCancelling(order);
    setReason("");
    setModalError("");
  }

  async function confirmCancel() {
    if (reason.trim().length < 3) {
      setModalError("Please give a reason (at least 3 characters).");
      return;
    }
    setBusy(true);
    setModalError("");
    try {
      const response = await fetch("/api/orders/cancel", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: cancelling.orderId, email: lookupEmail, reason })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We could not cancel that order.");
      setOrders((current) =>
        current.map((order) =>
          order.orderId === cancelling.orderId
            ? { ...order, status: "cancelled", cancelReason: reason }
            : order
        )
      );
      setCancelling(null);
    } catch (cancelError) {
      setModalError(cancelError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className="order-lookup" onSubmit={lookup}>
        <label htmlFor="order-email">Email used at checkout</label>
        <div className="order-lookup__row">
          <input
            id="order-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button type="submit" className="btn btn--dark" disabled={loading}>
            {loading ? "Searching…" : "Find orders"}
          </button>
        </div>
      </form>

      {error ? <p className="form-status form-status--err">{error}</p> : null}

      {orders !== null && orders.length === 0 ? (
        <div className="empty-state">
          <h2>No orders found.</h2>
          <p>We could not find any orders for {lookupEmail}.</p>
          <Link href="/shop" className="btn btn--dark">
            Explore the collection
          </Link>
        </div>
      ) : null}

      {orders && orders.length > 0 ? (
        <div className="order-list">
          {orders.map((order) => (
            <article className="order-card" key={order.orderId}>
              <header className="order-card__head">
                <div>
                  <span className="order-card__id">{order.orderId}</span>
                  <span className="order-card__date">
                    {new Date(order.createdAt).toLocaleDateString("en-NG")}
                  </span>
                </div>
                <div className="order-card__tags">
                  <span className={`admin-tag ${order.status === "cancelled" ? "" : "admin-tag--gold"}`}>
                    {STATUS_LABELS[order.status]}
                  </span>
                  {order.paymentStatus ? (
                    <span className="payment-badge">
                      {paymentStatusLabel(order.paymentStatus)}
                    </span>
                  ) : null}
                </div>
              </header>

              <Timeline order={order} />

              {order.paymentStatus === "Payment Rejected" && order.paymentNote ? (
                <p className="order-card__payment-note">
                  Payment note: {order.paymentNote}
                </p>
              ) : null}

              <div className="order-card__items">
                {order.items.map((item, index) => (
                  <div className="order-card__item" key={`${item.id}-${index}`}>
                    <span>
                      {item.name} × {item.qty}
                      <small>
                        {item.color} / {item.size}
                      </small>
                    </span>
                    <strong>{formatPrice(item.price * item.qty)}</strong>
                  </div>
                ))}
              </div>

              <footer className="order-card__foot">
                <span>Total {formatPrice(order.totals?.total)}</span>
                <div className="order-card__actions">
                  {order.paymentUrl ? (
                    <Link href={order.paymentUrl} className="btn btn--sm">
                      {order.paymentStatus === "Payment Under Review"
                        ? "View payment"
                        : "Complete payment"}
                    </Link>
                  ) : null}
                  {canTransition(order.status, "cancelled") ? (
                    <button
                      type="button"
                      className="btn btn--sm btn--danger"
                      onClick={() => openCancel(order)}
                    >
                      Cancel order
                    </button>
                  ) : null}
                </div>
              </footer>
            </article>
          ))}
        </div>
      ) : null}

      {cancelling ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal__head">
              <h2>Cancel {cancelling.orderId}?</h2>
              <button
                type="button"
                className="modal__close"
                onClick={() => setCancelling(null)}
                aria-label="Close"
              >
                <IconClose />
              </button>
            </div>
            <p className="modal__copy">
              This cannot be undone. Please tell us why so the atelier can help.
            </p>
            <label htmlFor="cancel-reason">Reason</label>
              <textarea
                id="cancel-reason"
                className="modal-textarea"
                rows={3}
              placeholder="e.g. ordered the wrong size"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
            {modalError ? (
              <p className="form-status form-status--err">{modalError}</p>
            ) : null}
            <div className="modal__foot">
              <button
                type="button"
                className="btn"
                onClick={() => setCancelling(null)}
              >
                Keep order
              </button>
              <button
                type="button"
                className="btn btn--dark"
                onClick={confirmCancel}
                disabled={busy}
              >
                {busy ? "Cancelling…" : "Confirm cancellation"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}