"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { IconCheck } from "@/components/Icons";
import { calculateTotals, formatPrice } from "@/lib/format";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  note: ""
};

function makeIdempotencyKey() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function CartClient() {
  const { items, ready, updateQty, removeItem, clearCart } = useCart();
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);
  const [idempotencyKey, setIdempotencyKey] = useState(makeIdempotencyKey);

  const totals = useMemo(() => calculateTotals(items, promo), [items, promo]);

  const applyPromo = (event) => {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromo("");
      setPromoMessage("Enter a promotion code.");
      return;
    }
    const check = calculateTotals(items, code);
    if (check.discountRate > 0) {
      setPromo(code);
      setPromoMessage(`${Math.round(check.discountRate * 100)}% off applied.`);
    } else {
      setPromo("");
      setPromoMessage("That code is not recognised.");
    }
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const submitOrder = async (event) => {
    event.preventDefault();
    if (!items.length) return;
    setStatus("loading");
    setError("");

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.id,
            size: item.size,
            color: item.color,
            qty: item.qty
          })),
          promo,
          customer: form,
          idempotencyKey
        })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "We could not place your order.");
      }

      if (data.nextUrl) {
        clearCart();
        window.location.href = data.nextUrl;
        return;
      }

      setOrder(data);
      setStatus("success");
      setForm(EMPTY_FORM);
      setIdempotencyKey(makeIdempotencyKey());
      clearCart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (submitError) {
      setStatus("error");
      setError(submitError.message);
    }
  };

  if (!ready) {
    return <div className="shop-loading">Opening your bag…</div>;
  }

  if (order) {
    const firstName = order.customer?.name?.split(" ")[0] || "friend";
    return (
      <div className="order-success">
        <span className="order-success__icon">
          <IconCheck />
        </span>
        <span className="eyebrow" style={{ marginTop: "1.4rem" }}>
          Order confirmed
        </span>
        <h1>Thank you, {firstName}.</h1>
        <p>
          Your order has been received. To complete it, pay by bank transfer
          using the details and payment link sent to{" "}
          <strong>{order.customer?.email}</strong>. We will write again once your
          payment is confirmed.
        </p>
        <div className="order-success__id">Order {order.orderId}</div>
        <p>
          Total due: <strong>{formatPrice(order.total)}</strong>. Once payment is
          confirmed, your pieces enter production at the atelier.
        </p>
        <div className="order-success__actions">
          <Link href="/shop" className="btn btn--dark">
            Continue shopping
          </Link>
          <Link href="/" className="btn">
            Return home
          </Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="empty-state">
        <span className="eyebrow">Your bag</span>
        <h2>
          Nothing here <em className="serif-italic">yet.</em>
        </h2>
        <p>
          Begin with the Cielo shirt, or explore the full collection of
          hand-finished garments from the Abuja atelier.
        </p>
        <Link href="/shop" className="btn btn--dark">
          Explore the collection
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="cart-layout">
        <div>
          <div className="cart-list">
            {items.map((item) => (
              <div className="cart-item" key={item.key}>
                <Link href={`/product/${item.slug}`} className="cart-item__thumb">
                  <img src={item.image} alt={item.name} />
                </Link>
                <div>
                  <Link href={`/product/${item.slug}`} className="cart-item__name">
                    {item.name}
                  </Link>
                  <p className="cart-item__meta">
                    {item.color} / {item.size}
                  </p>
                  <p className="cart-item__price">{formatPrice(item.price)}</p>
                  <div className="cart-item__controls">
                    <div className="qty">
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, item.qty - 1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, item.qty + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="drawer__remove"
                      onClick={() => removeItem(item.key)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="cart-item__right">
                  <span className="cart-item__line-total">
                    {formatPrice(item.price * item.qty)}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p className="form-note">
            Complimentary shipping on orders over ₦500,000. Made-to-order pieces
            dispatch in 5–7 working days. Complimentary lifetime alterations at
            our Abuja atelier.
          </p>
        </div>

        <aside className="cart-summary">
          <h2>Order summary</h2>
          <div className="cart-summary__rows">
            <div className="cart-summary__row">
              <span>Subtotal</span>
              <strong>{formatPrice(totals.subtotal)}</strong>
            </div>
            {totals.discount > 0 ? (
              <div className="cart-summary__row">
                <span>Discount ({totals.code})</span>
                <strong>−{formatPrice(totals.discount)}</strong>
              </div>
            ) : null}
            <div className="cart-summary__row">
              <span>Shipping</span>
              <strong>
                {totals.shipping === 0
                  ? "Complimentary"
                  : formatPrice(totals.shipping)}
              </strong>
            </div>
            <div className="cart-summary__row cart-summary__row--total">
              <span>Total</span>
              <strong>{formatPrice(totals.total)}</strong>
            </div>
          </div>

          <form className="promo" onSubmit={applyPromo}>
            <label className="sr-only" htmlFor="promo-code">
              Promotion code
            </label>
            <input
              id="promo-code"
              placeholder="Promo code"
              value={promoInput}
              onChange={(event) => setPromoInput(event.target.value)}
              autoComplete="off"
            />
            <button type="submit">Apply</button>
          </form>
          {promoMessage ? (
            <p
              className={`promo__hint${totals.discount > 0 ? " promo__ok" : ""}`}
              role="status"
            >
              {promoMessage}
            </p>
          ) : null}
          <p className="cart-summary__note">
            Taxes included. Secure checkout. Use code ATTRACTA10 for 10% off, or
            ATELIER15 for 15% off.
          </p>
          <a href="#checkout" className="btn btn--dark btn--full">
            Proceed to checkout
          </a>
        </aside>
      </div>

      <div className="checkout" id="checkout">
        <div>
          <div className="checkout__head">
            <span className="eyebrow">Checkout</span>
            <h2>Where shall we send it?</h2>
            <p>
              Our atelier will confirm your order by email within one working
              day. After placing your order you will be taken to a secure page
              with the bank details and a place to upload your payment proof.
            </p>
          </div>
          <form onSubmit={submitOrder}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="checkout-name">Full name</label>
                <input
                  id="checkout-name"
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={updateField}
                />
              </div>
              <div className="field">
                <label htmlFor="checkout-email">Email</label>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={updateField}
                />
              </div>
              <div className="field">
                <label htmlFor="checkout-phone">Phone</label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="+234 700 000 0000"
                  value={form.phone}
                  onChange={updateField}
                />
              </div>
              <div className="field">
                <label htmlFor="checkout-city">City</label>
                <input
                  id="checkout-city"
                  name="city"
                  required
                  autoComplete="address-level2"
                  placeholder="Abuja"
                  value={form.city}
                  onChange={updateField}
                />
              </div>
              <div className="field form-grid--full">
                <label htmlFor="checkout-address">Delivery address</label>
                <input
                  id="checkout-address"
                  name="address"
                  required
                  autoComplete="street-address"
                  placeholder="Street, building, apartment"
                  value={form.address}
                  onChange={updateField}
                />
              </div>
              <div className="field">
                <label htmlFor="checkout-state">State / region</label>
                <input
                  id="checkout-state"
                  name="state"
                  required
                  autoComplete="address-level1"
                  placeholder="Federal Capital Territory"
                  value={form.state}
                  onChange={updateField}
                />
              </div>
              <div className="field">
                <label htmlFor="checkout-note">Order note (optional)</label>
                <input
                  id="checkout-note"
                  name="note"
                  placeholder="Gift wrap, delivery notes…"
                  value={form.note}
                  onChange={updateField}
                />
              </div>
            </div>

            {error ? (
              <p className="form-status form-status--err" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              className="btn btn--dark"
              style={{ marginTop: "1.5rem" }}
              disabled={status === "loading"}
            >
              {status === "loading"
                ? "Placing order…"
                : `Continue to payment — ${formatPrice(totals.total)}`}
            </button>
            <p className="form-note">
              By placing this order you agree to our{" "}
              <Link href="/terms">terms</Link> and{" "}
              <Link href="/privacy">privacy policy</Link>. Payment is made by
              bank transfer, and you will upload your receipt on the next page.
            </p>
          </form>
        </div>

        <aside className="cart-summary">
          <h2>In this order</h2>
          <div className="cart-summary__rows">
            {items.map((item) => (
              <div className="cart-summary__row" key={item.key}>
                <span>
                  {item.name} × {item.qty}
                </span>
                <strong>{formatPrice(item.price * item.qty)}</strong>
              </div>
            ))}
            <div className="cart-summary__row">
              <span>Shipping</span>
              <strong>
                {totals.shipping === 0
                  ? "Complimentary"
                  : formatPrice(totals.shipping)}
              </strong>
            </div>
            {totals.discount > 0 ? (
              <div className="cart-summary__row">
                <span>Discount</span>
                <strong>−{formatPrice(totals.discount)}</strong>
              </div>
            ) : null}
            <div className="cart-summary__row cart-summary__row--total">
              <span>Total</span>
              <strong>{formatPrice(totals.total)}</strong>
            </div>
          </div>
          <p className="cart-summary__note">
            Made to order in Abuja. Dispatch in 5–7 working days. Complimentary
            lifetime alterations.
          </p>
        </aside>
      </div>
    </>
  );
}
