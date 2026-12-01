"use client";

import { useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import { categories } from "@/lib/products";

const TABS = [
  { slug: "all", label: "Recommended" },
  ...categories
    .filter((category) => category.slug !== "all")
    .map((category) => ({ slug: category.slug, label: category.label }))
];

export default function InterestTabs({ products }) {
  const [active, setActive] = useState("all");

  const visible = useMemo(() => {
    if (active === "all") return products.slice(0, 4);
    const matches = products.filter((product) => product.category === active);
    if (matches.length >= 4) return matches.slice(0, 4);
    const extras = products.filter((product) => !matches.includes(product));
    return [...matches, ...extras].slice(0, 4);
  }, [active, products]);

  return (
    <div>
      <div className="interest-bar">
        <div>
          <span className="eyebrow">Explore your interests</span>
          <h2
            style={{
              marginTop: "0.9rem",
              fontSize: "clamp(2.2rem, 3.8vw, 3.6rem)"
            }}
          >
            Find your piece.
          </h2>
        </div>
        <div className="tabs" role="tablist" aria-label="Shop by category">
          {TABS.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              role="tab"
              aria-selected={active === tab.slug}
              className={`tab${active === tab.slug ? " is-active" : ""}`}
              onClick={() => setActive(tab.slug)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <div className="product-grid interest-grid">
        {visible.map((product) => (
          <ProductCard key={`${active}-${product.id}`} product={product} />
        ))}
      </div>
    </div>
  );
}
