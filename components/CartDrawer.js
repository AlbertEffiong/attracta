"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/format";
import { IconBag, IconClose } from "./Icons";

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQty,
    removeItem,
    subtotal,
    count
  } = useCart();

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <div
      className={`drawer${isOpen ? " is-open" : ""}`}
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      <div
        className="drawer__overlay"
        onClick={closeCart}
        aria-hidden="true"
      />
      <aside
        className="drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
      >
        <div className="drawer__head">
          <h2 className="drawer__title">
            Your bag <span>({count})</span>
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={closeCart}
            aria-label="Close bag"
          >
            <IconClose />
          </button>
        </div>

        <div className="drawer__body">
          {items.length === 0 ? (
            <div className="drawer__empty">
              <span className="drawer__empty-icon">
                <IconBag />
              </span>
              <h3>Your bag is empty</h3>
              <p>
                Begin with the Cielo shirt, or explore the garments made in our
                Abuja atelier.
              </p>
              <Link
                href="/shop"
                className="btn btn--dark btn--sm"
                onClick={closeCart}
              >
                Explore the collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div className="drawer__item" key={item.key}>
                <Link
                  href={`/product/${item.slug}`}
                  className="drawer__thumb"
                  onClick={closeCart}
                >
                  <img src={item.image} alt={item.name} />
                </Link>
                <div>
                  <Link
                    href={`/product/${item.slug}`}
                    className="drawer__item-name"
                    onClick={closeCart}
                  >
                    {item.name}
                  </Link>
                  <p className="drawer__item-meta">
                    {item.color} / {item.size}
                  </p>
                  <p className="drawer__item-price">
                    {formatPrice(item.price * item.qty)}
                  </p>
                  <div className="qty" style={{ marginTop: "0.6rem" }}>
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
                </div>
                <div className="drawer__item-controls">
                  <button
                    type="button"
                    className="drawer__remove"
                    onClick={() => removeItem(item.key)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 ? (
          <div className="drawer__foot">
            <div className="drawer__subtotal">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <p className="drawer__ship">
              {remaining > 0
                ? `Add ${formatPrice(remaining)} for complimentary shipping.`
                : "Complimentary shipping unlocked."}
            </p>
            <div className="drawer__actions">
              <Link
                href="/cart"
                className="btn btn--dark btn--full"
                onClick={closeCart}
              >
                View bag & checkout
              </Link>
              <Link
                href="/shop"
                className="btn btn--full"
                onClick={closeCart}
              >
                Continue shopping
              </Link>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
