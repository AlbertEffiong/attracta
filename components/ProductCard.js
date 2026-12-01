"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";
import { displayPrice, formatPrice } from "@/lib/format";

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  const quickAdd = (event) => {
    event.preventDefault();
    event.stopPropagation();
    addItem(product, {
      size: product.sizes[Math.floor(product.sizes.length / 2)],
      color: product.colors[0] ? product.colors[0].name : "Signature",
      qty: 1
    });
  };

  return (
    <article className="product-card">
      <Link
        href={`/product/${product.slug}`}
        className="product-card__link"
        aria-label={`View ${product.name}`}
      />
      <div className="product-card__media">
        <img
          className="product-card__img product-card__img--main"
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
        />
        <img
          className="product-card__img product-card__img--alt"
          src={product.images[1] || product.images[0]}
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
        {product.badge ? (
          <span
            className={`product-card__badge ${
              product.badge === "New" || product.badge === "Limited"
                ? "product-card__badge--accent"
                : ""
            }`}
          >
            {product.badge}
          </span>
        ) : null}
        <button
          type="button"
          className="product-card__quick"
          onClick={quickAdd}
          aria-label={`Quick add ${product.name} to bag`}
        >
          <span>Quick add</span>
          <span aria-hidden="true">+</span>
        </button>
      </div>
      <div className="product-card__info">
        <span className="product-card__collection">{product.collection}</span>
        <span className="product-card__name">{product.name}</span>
        <div className="product-card__row">
          <div className="product-card__price">
            <span>{displayPrice(product)}</span>
            {product.compareAt ? (
              <s className="product-card__compare">
                {formatPrice(product.compareAt)}
              </s>
            ) : null}
          </div>
          <div className="swatches" aria-hidden="true">
            {product.colors.slice(0, 3).map((color) => (
              <span
                key={color.name}
                className="swatch"
                style={{ background: color.hex }}
                title={color.name}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
