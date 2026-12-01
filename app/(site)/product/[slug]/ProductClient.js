"use client";

import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { IconCheck, IconHeart, IconStar } from "@/components/Icons";
import { displayPrice, formatPrice } from "@/lib/format";

const SIZE_TABLE = [
  { size: "XS", bust: "80–84", waist: "62–66", hip: "88–92" },
  { size: "S", bust: "84–88", waist: "66–70", hip: "92–96" },
  { size: "M", bust: "88–92", waist: "70–74", hip: "96–100" },
  { size: "L", bust: "92–98", waist: "74–80", hip: "100–106" },
  { size: "XL", bust: "98–104", waist: "80–86", hip: "106–112" },
  { size: "XXL", bust: "104–110", waist: "86–92", hip: "112–118" }
];

export default function ProductClient({ product }) {
  const { addItem } = useCart();
  const [imageIndex, setImageIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const [color, setColor] = useState(product.colors[0].name);
  const [size, setSize] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [wished, setWished] = useState(false);

  const handleMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  };

  const handleAdd = () => {
    if (!size) {
      setError("Please select a size to continue.");
      return;
    }
    setError("");
    addItem(product, { size, color, qty });
  };

  return (
    <div className="pdp">
      <div className="pdp__gallery">
        <div
          className={`pdp__main${zoom ? " is-zoomed" : ""}`}
          onMouseEnter={() => setZoom(true)}
          onMouseLeave={() => setZoom(false)}
          onMouseMove={handleMove}
        >
          <img
            src={product.images[imageIndex]}
            alt={`${product.name} — view ${imageIndex + 1}`}
            style={{ transformOrigin: origin }}
          />
        </div>
        <div className="pdp__thumbs">
          {product.images.map((image, index) => (
            <button
              key={image}
              type="button"
              className={`pdp__thumb${index === imageIndex ? " is-active" : ""}`}
              onClick={() => setImageIndex(index)}
              aria-label={`View image ${index + 1} of ${product.name}`}
              aria-pressed={index === imageIndex}
            >
              <img src={image} alt="" />
            </button>
          ))}
        </div>
      </div>

      <div className="pdp__info">
        <span className="pdp__collection">
          {product.collection} · {product.gender}
        </span>
        <h1 className="pdp__title">{product.name}</h1>
        <div className="pdp__rating">
          <span className="stars" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <IconStar key={index} />
            ))}
          </span>
          <span>
            {product.rating.toFixed(1)} · {product.reviews} reviews
          </span>
        </div>
        <div className="pdp__price">
          <span>{displayPrice(product)}</span>
          {product.compareAt ? <s>{formatPrice(product.compareAt)}</s> : null}
        </div>
        <p className="pdp__desc">{product.description}</p>

        <div className="pdp__group">
          <div className="pdp__group-head">
            <span className="pdp__label">Colour</span>
            <span className="pdp__value">{color}</span>
          </div>
          <div className="color-options">
            {product.colors.map((option) => (
              <button
                key={option.name}
                type="button"
                className={`color-option${
                  color === option.name ? " is-active" : ""
                }`}
                style={{ background: option.hex }}
                onClick={() => setColor(option.name)}
                aria-label={`Select ${option.name}`}
                aria-pressed={color === option.name}
                title={option.name}
              />
            ))}
          </div>
        </div>

        <div className="pdp__group">
          <div className="pdp__group-head">
            <span className="pdp__label">Size</span>
            <span className="pdp__value">
              {size ? `Size ${size}` : "Select a size"}
            </span>
          </div>
          <div className="size-options">
            {product.sizes.map((option) => (
              <button
                key={option}
                type="button"
                className={`size-option${
                  size === option ? " is-active" : ""
                }`}
                onClick={() => {
                  setSize(option);
                  setError("");
                }}
                aria-pressed={size === option}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="pdp__buy">
          <div className="qty">
            <button
              type="button"
              onClick={() => setQty((value) => Math.max(1, value - 1))}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={() => setQty((value) => Math.min(9, value + 1))}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <button type="button" className="btn btn--dark" onClick={handleAdd}>
            Add to bag — {formatPrice(product.price * qty)}
          </button>
        </div>
        {error ? (
          <p className="pdp__error" role="alert">
            {error}
          </p>
        ) : null}

        <ul className="pdp__notes">
          <li>
            <IconCheck /> Complimentary shipping over ₦500,000
          </li>
          <li>
            <IconCheck /> Made to order · dispatches in 5–7 working days
          </li>
          <li>
            <IconCheck /> Lifetime alterations at our Abuja atelier
          </li>
        </ul>

        <button
          type="button"
          className={`pdp__wish${wished ? " is-active" : ""}`}
          onClick={() => setWished((value) => !value)}
          aria-pressed={wished}
        >
          <IconHeart filled={wished} />
          {wished ? "Saved to your wishlist" : "Save to wishlist"}
        </button>

        <div className="accordion">
          <details open>
            <summary>Details & craft</summary>
            <div className="accordion__body">
              <ul>
                {product.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          </details>
          <details>
            <summary>Materials & care</summary>
            <div className="accordion__body">
              <p>
                <strong>Materials.</strong> {product.materials}
              </p>
              <p style={{ marginTop: "0.7rem" }}>
                <strong>Care.</strong> {product.care}
              </p>
            </div>
          </details>
          <details>
            <summary>Size & fit</summary>
            <div className="accordion__body">
              <p>
              Our ready-to-wear pieces run true to size. If you are between
              sizes or would prefer a closer fit, our atelier can take your
              measurements by video —{" "}
                <a
                  href="mailto:hello@attractacouture.com"
                  style={{ borderBottom: "1px solid var(--line-strong)" }}
                >
                  write to us
                </a>
                .
              </p>
              <table className="size-table">
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>Bust (cm)</th>
                    <th>Waist (cm)</th>
                    <th>Hip (cm)</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_TABLE.map((row) => (
                    <tr key={row.size}>
                      <td>{row.size}</td>
                      <td>{row.bust}</td>
                      <td>{row.waist}</td>
                      <td>{row.hip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <details>
            <summary>Shipping & returns</summary>
            <div className="accordion__body">
              <p>
                Complimentary shipping on orders over ₦500,000, otherwise ₦15,000
                nationwide. International delivery is calculated at checkout.
                Returns are accepted within 14 days of delivery, unworn and in
                original packaging. Made-to-order and bespoke pieces are final
                sale.
              </p>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
