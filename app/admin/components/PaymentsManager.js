"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/format";
import {
  PAYMENT_STATUSES,
  paymentStatusLabel
} from "@/lib/order-status";
import { IconClose } from "@/components/Icons";

const FILTERS = ["all", ...PAYMENT_STATUSES];

function tagClass(status) {
  if (status === "Payment Confirmed") return "admin-tag admin-tag--sage";
  if (status === "Payment Rejected") return "admin-tag admin-tag--accent";
  if (status === "Payment Under Review") return "admin-tag admin-tag--gold";
  return "admin-tag";
}

const EMPTY_BANK = {
  bankName: "",
  accountName: "",
  accountNumber: "",
  sortCode: "",
  swiftCode: "",
  instructions: ""
};

export default function PaymentsManager({ initialOrders, bankDetails }) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null);
  const [pending, setPending] = useState(null);
  const [note, setNote] = useState("");
  const [modalError, setModalError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const [bank, setBank] = useState({
    bankName: bankDetails?.bankName || EMPTY_BANK.bankName,
    accountName: bankDetails?.accountName || EMPTY_BANK.accountName,
    accountNumber: bankDetails?.accountNumber || EMPTY_BANK.accountNumber,
    sortCode: bankDetails?.sortCode || EMPTY_BANK.sortCode,
    swiftCode: bankDetails?.swiftCode || EMPTY_BANK.swiftCode,
    instructions: bankDetails?.instructions || EMPTY_BANK.instructions
  });
  const [bankState, setBankState] = useState("idle");
  const [bankError, setBankError] = useState("");
  const [bankMessage, setBankMessage] = useState("");

  const orders = useMemo(
    () =>
      filter === "all"
        ? initialOrders
        : initialOrders.filter(
            (order) => (order.paymentStatus || "Pending Payment") === filter
          ),
    [initialOrders, filter]
  );

  const reviewCount = initialOrders.filter(
    (order) => order.paymentStatus === "Payment Under Review"
  ).length;

  function updateBank(event) {
    const { name, value } = event.target;
    setBank((previous) => ({ ...previous, [name]: value }));
  }

  async function saveBank(event) {
    event.preventDefault();
    setBankState("saving");
    setBankError("");
    setBankMessage("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/bank-details", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bank)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "We could not save those bank details.");
      }
      setBankState("saved");
      setBankMessage(
        data.configured
          ? "Bank details saved. Customers will see them at payment."
          : "Bank details cleared. Customers will be asked to contact the atelier."
      );
      router.refresh();
    } catch (error) {
      setBankState("error");
      setBankError(error.message);
    }
  }

  function requestDecision(order, paymentStatus) {
    setPending({ order, paymentStatus });
    setNote("");
    setModalError("");
    setNotice("");
  }

  async function confirmDecision() {
    if (!pending) return;
    if (pending.paymentStatus === "Payment Rejected" && note.trim().length < 3) {
      setModalError("Please give a reason for rejecting this payment.");
      return;
    }

    setBusy(true);
    setModalError("");
    try {
      const response = await fetch(
        `/api/admin/payments/${encodeURIComponent(pending.order.orderId)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentStatus: pending.paymentStatus,
            note
          })
        }
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "We could not update that payment.");
      }
      setNotice(
        `Order ${pending.order.orderId} marked ${paymentStatusLabel(
          pending.paymentStatus
        ).toLowerCase()}.`
      );
      setPending(null);
      router.refresh();
    } catch (error) {
      setModalError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="admin-head">
        <div>
          <span className="eyebrow">Payments</span>
          <h1>Bank transfers</h1>
          <p>
            Set the account customers pay into, then verify uploaded receipts.
            {reviewCount > 0
              ? ` ${reviewCount} receipt${reviewCount === 1 ? "" : "s"} waiting for review.`
              : " Nothing is waiting for review."}
          </p>
        </div>
        <select
          className="admin-select admin-search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter payments by status"
        >
          {FILTERS.map((status) => (
            <option key={status} value={status}>
              {status === "all" ? "All payments" : paymentStatusLabel(status)}
            </option>
          ))}
        </select>
      </header>

      {notice ? <div className="admin-message admin-message--ok">{notice}</div> : null}

      <section className="admin-card">
        <div className="admin-card__head">
          <h2>Receiving account</h2>
          <span
            className={`admin-tag ${
              bank.bankName && bank.accountName && bank.accountNumber
                ? "admin-tag--sage"
                : "admin-tag--accent"
            }`}
          >
            {bank.bankName && bank.accountName && bank.accountNumber
              ? "Configured"
              : "Not set"}
          </span>
        </div>
        <form onSubmit={saveBank}>
          <div className="admin-form-grid">
            <div className="admin-field">
              <label htmlFor="bank-name">Bank name</label>
              <input
                id="bank-name"
                name="bankName"
                className="admin-input"
                value={bank.bankName}
                onChange={updateBank}
                placeholder="e.g. Zenith Bank"
                autoComplete="off"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="bank-account-name">Account name</label>
              <input
                id="bank-account-name"
                name="accountName"
                className="admin-input"
                value={bank.accountName}
                onChange={updateBank}
                placeholder="Attracta Couture"
                autoComplete="off"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="bank-account-number">Account number</label>
              <input
                id="bank-account-number"
                name="accountNumber"
                className="admin-input"
                value={bank.accountNumber}
                onChange={updateBank}
                placeholder="0123456789"
                autoComplete="off"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="bank-sort-code">Sort code (optional)</label>
              <input
                id="bank-sort-code"
                name="sortCode"
                className="admin-input"
                value={bank.sortCode}
                onChange={updateBank}
                placeholder="Optional"
                autoComplete="off"
              />
            </div>
            <div className="admin-field">
              <label htmlFor="bank-swift">SWIFT / IBAN (optional)</label>
              <input
                id="bank-swift"
                name="swiftCode"
                className="admin-input"
                value={bank.swiftCode}
                onChange={updateBank}
                placeholder="Optional"
                autoComplete="off"
              />
            </div>
            <div className="admin-field admin-field--full">
              <label htmlFor="bank-instructions">Instructions for customers</label>
              <textarea
                id="bank-instructions"
                name="instructions"
                className="admin-textarea"
                rows={3}
                value={bank.instructions}
                onChange={updateBank}
                placeholder="e.g. Use your order number as the transfer reference."
              />
            </div>
          </div>
          {bankError ? <p className="form-status form-status--err">{bankError}</p> : null}
          {bankMessage ? (
            <p className="form-status form-status--ok">{bankMessage}</p>
          ) : null}
          <div style={{ marginTop: "1rem" }}>
            <button
              type="submit"
              className="btn-admin"
              disabled={bankState === "saving"}
            >
              {bankState === "saving" ? "Saving…" : "Save bank details"}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-card">
        <div className="admin-card__head">
          <h2>Payment verification ({orders.length})</h2>
        </div>
        {orders.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Receipt</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const status = order.paymentStatus || "Pending Payment";
                  return (
                    <tr key={order.orderId}>
                      <td className="admin-table__name">{order.orderId}</td>
                      <td>
                        <div>{order.customer?.name}</div>
                        <div className="admin-table__sub">{order.customer?.email}</div>
                      </td>
                      <td>{formatPrice(order.totals?.total)}</td>
                      <td>
                        <span className={tagClass(status)}>
                          {paymentStatusLabel(status)}
                        </span>
                      </td>
                      <td>
                        {order.payment?.proof ? (
                          <a
                            href={`/api/admin/payments/${encodeURIComponent(
                              order.orderId
                            )}/proof`}
                            target="_blank"
                            rel="noreferrer"
                            className="admin-link"
                          >
                            Open
                          </a>
                        ) : (
                          <span className="admin-table__sub">None</span>
                        )}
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
                          {status !== "Payment Confirmed" ? (
                            <>
                              <button
                                type="button"
                                className="btn-admin btn-admin--small"
                                onClick={() =>
                                  requestDecision(order, "Payment Confirmed")
                                }
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                className="btn-admin btn-admin--danger btn-admin--small"
                                onClick={() =>
                                  requestDecision(order, "Payment Rejected")
                                }
                              >
                                Reject
                              </button>
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">No bank-transfer payments in this view.</div>
        )}
      </section>

      {orders
        .filter((order) => open === order.orderId)
        .map((order) => {
          const status = order.paymentStatus || "Pending Payment";
          return (
            <section className="admin-card" key={order.orderId}>
              <div className="admin-card__head">
                <h2>{order.orderId}</h2>
                <span className={tagClass(status)}>
                  {paymentStatusLabel(status)}
                </span>
              </div>

              <div className="admin-detail">
                <div>
                  <span>Customer</span>
                  <strong>{order.customer?.name}</strong>
                </div>
                <div>
                  <span>Email</span>
                  <strong>{order.customer?.email}</strong>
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
                <div>
                  <span>Total</span>
                  <strong>{formatPrice(order.totals?.total)}</strong>
                </div>
                <div>
                  <span>Placed</span>
                  <strong>
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleString("en-NG")
                      : "—"}
                  </strong>
                </div>
                {order.payment?.proof ? (
                  <div>
                    <span>Receipt</span>
                    <strong>
                      <a
                        href={`/api/admin/payments/${encodeURIComponent(
                          order.orderId
                        )}/proof`}
                        target="_blank"
                        rel="noreferrer"
                        className="admin-link"
                      >
                        {order.payment.proof.name || "Open receipt"}
                      </a>
                      {order.payment.proof.uploadedAt
                        ? ` · ${new Date(
                            order.payment.proof.uploadedAt
                          ).toLocaleString("en-NG")}`
                        : ""}
                    </strong>
                  </div>
                ) : null}
                {order.payment?.note ? (
                  <div>
                    <span>Note sent</span>
                    <strong>{order.payment.note}</strong>
                  </div>
                ) : null}
              </div>

              <div className="admin-list" style={{ marginTop: "1rem" }}>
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

              {order.paymentHistory?.length ? (
                <div className="admin-detail" style={{ marginTop: "1rem" }}>
                  {order.paymentHistory.map((entry, index) => (
                    <div key={index}>
                      <span>
                        {paymentStatusLabel(entry.status)} ·{" "}
                        {new Date(entry.at).toLocaleString("en-NG")}
                      </span>
                      <strong>
                        {entry.by}
                        {entry.note ? ` — ${entry.note}` : ""}
                        {entry.proofName ? ` — ${entry.proofName}` : ""}
                      </strong>
                    </div>
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}

      {pending ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal">
            <div className="modal__head">
              <h2>
                {pending.paymentStatus === "Payment Confirmed"
                  ? "Confirm payment"
                  : "Reject payment"}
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
              Order <strong>{pending.order.orderId}</strong> ·{" "}
              {formatPrice(pending.order.totals?.total)}. The customer will be
              notified by email.
            </p>
            <label htmlFor="payment-note">
              {pending.paymentStatus === "Payment Rejected"
                ? "Reason for rejecting"
                : "Note (optional)"}
            </label>
            <textarea
              id="payment-note"
              className="admin-textarea"
              rows={3}
              placeholder={
                pending.paymentStatus === "Payment Rejected"
                  ? "e.g. receipt does not match the amount received"
                  : "Optional note for your records"
              }
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            {modalError ? (
              <p className="form-status form-status--err">{modalError}</p>
            ) : null}
            <div className="modal__foot">
              <button type="button" className="btn" onClick={() => setPending(null)}>
                Go back
              </button>
              <button
                type="button"
                className="btn btn--dark"
                onClick={confirmDecision}
                disabled={busy}
              >
                {busy ? "Saving…" : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
