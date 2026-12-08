"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { formatPrice } from "@/lib/format";

const STATUS_COPY = {
  "Pending Payment": {
    tone: "pending",
    title: "Awaiting your transfer",
    copy: "Transfer the total below using the bank details, then upload your receipt so the atelier can confirm your order."
  },
  "Payment Under Review": {
    tone: "review",
    title: "Receipt received",
    copy: "Thank you. Your payment proof is with the atelier. We will confirm your order by email once it has been verified."
  },
  "Payment Confirmed": {
    tone: "confirmed",
    title: "Payment confirmed",
    copy: "Your payment has been verified and your order is with the atelier. We will write again when your pieces are ready to dispatch."
  },
  "Payment Rejected": {
    tone: "rejected",
    title: "Payment could not be verified",
    copy: "Please check the details below and upload a clear receipt, or contact the atelier so we can help."
  }
};

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="copy-btn" onClick={copy}>
      {copied ? "Copied" : label || "Copy"}
    </button>
  );
}

export default function PaymentClient({ order, token, bank, bankConfigured }) {
  const [status, setStatus] = useState(order.paymentStatus);
  const [proof, setProof] = useState(order.proof);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const inputRef = useRef(null);

  const copyBlock = STATUS_COPY[status] || STATUS_COPY["Pending Payment"];
  const canUpload = status !== "Payment Confirmed";

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!file) {
      setError("Choose a receipt image or PDF to upload.");
      return;
    }

    setUploading(true);
    try {
      const data = new FormData();
      data.append("orderId", order.orderId);
      data.append("token", token);
      data.append("file", file);

      const response = await fetch("/api/checkout/payment/upload", {
        method: "POST",
        body: data
      });
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload.error || "We could not upload that receipt.");
      }

      setStatus(payload.paymentStatus || "Payment Under Review");
      setProof(payload.proof || null);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      setMessage("Your receipt is safely with the atelier. Thank you.");
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">Payment</span>
            <h1>
              Complete your
              <br />
              <em>bank transfer.</em>
            </h1>
          </div>
          <p className="page-hero__copy">
            Order <strong>{order.orderId}</strong> for{" "}
            {order.name || order.email}. Use the details below, then upload your
            receipt so the atelier can confirm your order.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className={`payment-status payment-status--${copyBlock.tone}`}>
            <div>
              <strong>{copyBlock.title}</strong>
              <p>{copyBlock.copy}</p>
              {status === "Payment Rejected" && order.note ? (
                <p className="payment-status__note">Note from the atelier: {order.note}</p>
              ) : null}
            </div>
          </div>

          <div className="cart-layout payment-layout">
            <div>
              <div className="payment-card">
                <div className="payment-card__head">
                  <h2>Bank transfer details</h2>
                  <span className="payment-amount">{formatPrice(order.totals?.total)}</span>
                </div>

                {bankConfigured ? (
                  <div className="payment-bank">
                    <div className="payment-bank__row">
                      <span>Bank</span>
                      <strong>
                        {bank.bankName}
                        <CopyButton value={bank.bankName} />
                      </strong>
                    </div>
                    <div className="payment-bank__row">
                      <span>Account name</span>
                      <strong>
                        {bank.accountName}
                        <CopyButton value={bank.accountName} />
                      </strong>
                    </div>
                    <div className="payment-bank__row">
                      <span>Account number</span>
                      <strong>
                        {bank.accountNumber}
                        <CopyButton value={bank.accountNumber} />
                      </strong>
                    </div>
                    {bank.sortCode ? (
                      <div className="payment-bank__row">
                        <span>Sort code</span>
                        <strong>
                          {bank.sortCode}
                          <CopyButton value={bank.sortCode} />
                        </strong>
                      </div>
                    ) : null}
                    {bank.swiftCode ? (
                      <div className="payment-bank__row">
                        <span>SWIFT</span>
                        <strong>
                          {bank.swiftCode}
                          <CopyButton value={bank.swiftCode} />
                        </strong>
                      </div>
                    ) : null}
                    <div className="payment-bank__row">
                      <span>Reference</span>
                      <strong>
                        {order.orderId}
                        <CopyButton value={order.orderId} />
                      </strong>
                    </div>
                    {bank.instructions ? (
                      <p className="payment-bank__note">{bank.instructions}</p>
                    ) : null}
                  </div>
                ) : (
                  <div className="payment-unavailable">
                    <p>
                      The atelier is finalising its bank details. Please{" "}
                      <Link href="/contact">contact us</Link> to complete your
                      payment, or reply to your order confirmation email.
                    </p>
                  </div>
                )}
              </div>

              <div className="payment-card">
                <div className="payment-card__head">
                  <h2>Upload payment proof</h2>
                </div>
                {status === "Payment Confirmed" ? (
                  <p className="payment-note">
                    This order is already marked as paid. No further action is
                    needed.
                  </p>
                ) : (
                  <form className="payment-upload" onSubmit={submit}>
                    <p className="payment-note">
                      Upload a screenshot or PDF of your bank transfer. JPEG, PNG,
                      WebP or PDF up to 10 MB.
                    </p>
                    {proof ? (
                      <p className="payment-proof">
                        Receipt on file: <strong>{proof.name}</strong>
                        {proof.uploadedAt
                          ? ` · ${new Date(proof.uploadedAt).toLocaleString("en-NG")}`
                          : ""}
                      </p>
                    ) : null}
                    <label className="payment-file">
                      <input
                        ref={inputRef}
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(event) => setFile(event.target.files?.[0] || null)}
                        disabled={uploading}
                      />
                      <span>{file ? file.name : "Choose a photo or PDF from your device"}</span>
                    </label>
                    <p className="payment-note">
                      You can pick a photo from your phone or computer. If bank details
                      are not shown, you can still upload your receipt and the atelier will
                      review it.
                    </p>
                    {error ? (
                      <p className="form-status form-status--err" role="alert">
                        {error}
                      </p>
                    ) : null}
                    {message ? (
                      <p className="form-status form-status--ok" role="status">
                        {message}
                      </p>
                    ) : null}
                    <button
                      type="submit"
                      className="btn btn--dark"
                      disabled={!canUpload || uploading}
                    >
                      {uploading
                        ? "Uploading…"
                        : status === "Payment Under Review"
                          ? "Replace receipt"
                          : "Upload receipt"}
                    </button>
                  </form>
                )}
              </div>
            </div>

            <aside className="cart-summary">
              <h2>Order summary</h2>
              <div className="cart-summary__rows">
                {(order.items || []).map((item, index) => (
                  <div className="cart-summary__row" key={`${item.id}-${index}`}>
                    <span>
                      {item.name} × {item.qty}
                      <small className="payment-item-meta">
                        {item.color} / {item.size}
                      </small>
                    </span>
                    <strong>{formatPrice(item.price * item.qty)}</strong>
                  </div>
                ))}
                <div className="cart-summary__row">
                  <span>Subtotal</span>
                  <strong>{formatPrice(order.totals?.subtotal)}</strong>
                </div>
                {order.totals?.discount > 0 ? (
                  <div className="cart-summary__row">
                    <span>Discount</span>
                    <strong>−{formatPrice(order.totals.discount)}</strong>
                  </div>
                ) : null}
                <div className="cart-summary__row">
                  <span>Shipping</span>
                  <strong>
                    {order.totals?.shipping === 0
                      ? "Complimentary"
                      : formatPrice(order.totals?.shipping)}
                  </strong>
                </div>
                <div className="cart-summary__row cart-summary__row--total">
                  <span>Total</span>
                  <strong>{formatPrice(order.totals?.total)}</strong>
                </div>
              </div>
              <p className="cart-summary__note">
                Made to order in Abuja. Your order enters production once payment
                is confirmed.
              </p>
              <Link href="/orders" className="link-line">
                Track this order
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
