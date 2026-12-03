"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { displayPrice, formatPrice } from "@/lib/format";
import ProductEditor from "./ProductEditor";

export default function ProductsManager({ initialProducts }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const products = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return initialProducts;
    return initialProducts.filter((product) =>
      [product.name, product.collection, product.category, product.slug]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [initialProducts, query]);

  async function remove(product) {
    if (!window.confirm(`Remove "${product.name}" from the shop?`)) return;
    setError("");
    const response = await fetch(`/api/admin/products/${product.id}`, {
      method: "DELETE",
      credentials: "include"
    });
    if (!response.ok) {
      setError("We could not remove that piece.");
      return;
    }
    router.refresh();
  }

  function saved() {
    setCreating(false);
    setEditing(null);
    router.refresh();
  }

  return (
    <>
      <header className="admin-head">
        <div>
          <span className="eyebrow">The collection</span>
          <h1>Clothes</h1>
          <p>Post new pieces, edit details and controls what appears in the shop.</p>
        </div>
        <button
          type="button"
          className="btn-admin"
          onClick={() => {
            setEditing(null);
            setCreating(true);
          }}
        >
          + Post a piece
        </button>
      </header>

      {error && <div className="admin-message">{error}</div>}

      <section className="admin-card">
        <div className="admin-card__head">
          <h2>All pieces ({initialProducts.length})</h2>
          <input
            className="admin-input admin-search"
            type="search"
            placeholder="Search pieces…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {products.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Piece</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Flags</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
                        <img src={product.images?.[0]} alt="" />
                        <div>
                          <div className="admin-table__name">{product.name}</div>
                          <div className="admin-table__sub">
                            {product.collection} · /{product.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>
                      <div>{displayPrice(product)}</div>
                      {product.priceLabel ? (
                        <div className="admin-table__sub">
                          Charges {formatPrice(product.price)}
                        </div>
                      ) : null}
                    </td>
                    <td>
                      <div className="admin-actions">
                        {product.featured && (
                          <span className="admin-tag admin-tag--gold">Featured</span>
                        )}
                        {product.newArrival && (
                          <span className="admin-tag admin-tag--sage">New</span>
                        )}
                        {product.limited && (
                          <span className="admin-tag admin-tag--accent">Limited</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          className="btn-admin btn-admin--ghost btn-admin--small"
                          onClick={() => {
                            setCreating(false);
                            setEditing(product);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-admin btn-admin--danger btn-admin--small"
                          onClick={() => remove(product)}
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">
            {query ? "No pieces match your search." : "No pieces yet. Post the first one."}
          </div>
        )}
      </section>

      {(creating || editing) && (
        <ProductEditor
          product={editing}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
          onSaved={saved}
        />
      )}
    </>
  );
}
