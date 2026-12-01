"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { IconSearch } from "@/components/Icons";
import { categories } from "@/lib/products";

const SORTS = [
  { value: "curated", label: "Curated" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "newest", label: "New arrivals" },
  { value: "rating", label: "Most loved" }
];

const VALID_CATEGORIES = new Set(categories.map((category) => category.slug));

export default function ShopClient({ initialProducts }) {
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category") || "all";
  const urlQuery = searchParams.get("q") || "";

  const [category, setCategory] = useState(
    VALID_CATEGORIES.has(urlCategory) ? urlCategory : "all"
  );
  const [query, setQuery] = useState(urlQuery);
  const [sort, setSort] = useState("curated");
  const [items, setItems] = useState(initialProducts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const firstRender = useRef(true);

  useEffect(() => {
    const nextCategory = searchParams.get("category") || "all";
    if (VALID_CATEGORIES.has(nextCategory)) setCategory(nextCategory);
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (query.trim()) params.set("q", query.trim());
    if (sort !== "curated") params.set("sort", sort);

    const controller = new AbortController();
    const delay = firstRender.current ? 0 : 220;

    const timer = window.setTimeout(async () => {
      firstRender.current = false;
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal
        });
        if (!response.ok) throw new Error("Unable to load the collection.");
        const data = await response.json();
        setItems(data.products);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, delay);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [category, query, sort]);

  const clearFilters = () => {
    setCategory("all");
    setQuery("");
    setSort("curated");
  };

  return (
    <div className="shop">
      <div className="shop-toolbar">
        <div className="container shop-toolbar__inner">
          <div className="tabs" role="tablist" aria-label="Filter by category">
            {categories.map((item) => (
              <button
                key={item.slug}
                type="button"
                role="tab"
                aria-selected={category === item.slug}
                className={`tab${category === item.slug ? " is-active" : ""}`}
                onClick={() => setCategory(item.slug)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="shop-toolbar__right">
            <div className="shop-search">
              <IconSearch />
              <label className="sr-only" htmlFor="shop-search">
                Search the collection
              </label>
              <input
                id="shop-search"
                type="search"
                placeholder="Search pieces"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoComplete="off"
              />
            </div>
            <div className="sort-select">
              <label htmlFor="shop-sort">Sort</label>
              <select
                id="shop-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
              >
                {SORTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="shop-count">
          <span>
            <strong>{items.length}</strong>{" "}
            {items.length === 1 ? "piece" : "pieces"}
            {query ? ` for “${query}”` : ""}
          </span>
            <span>{loading ? "Refining…" : "Made in Abuja · ships worldwide"}</span>
        </div>

        {error ? (
          <div className="empty-state">
            <h2>The atelier is resting.</h2>
            <p>{error} Please try again in a moment.</p>
            <button type="button" className="btn" onClick={clearFilters}>
              Reset filters
            </button>
          </div>
        ) : loading ? (
          <div className="skeleton-grid" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, index) => (
              <div className="skeleton" key={index} />
            ))}
          </div>
        ) : items.length ? (
          <div className="product-grid">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="eyebrow">Nothing found</span>
            <h2>
              No pieces <em className="serif-italic">just yet.</em>
            </h2>
            <p>
              Try another category, or search for a silhouette like “dress”,
              “tailoring” or “Aurelia”.
            </p>
            <button type="button" className="btn" onClick={clearFilters}>
              View all pieces
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
