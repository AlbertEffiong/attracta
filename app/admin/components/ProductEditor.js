"use client";

import { useState } from "react";
import { productCategories, productGenders } from "@/lib/product-input";
import { uploadAdminImage } from "./uploadImage";

const blank = {
  name: "",
  slug: "",
  collection: "The Atelier",
  category: "dresses",
  gender: "Women",
  price: "",
  priceLabel: "",
  compareAt: "",
  badge: "",
  description: "",
  details: "",
  materials: "",
  care: "",
  colors: "Noir:#171717\nAttracta Red:#d71920\nBone:#e8e4dc",
  sizes: "XS\nS\nM\nL\nXL\nXXL",
  images: "",
  featured: false,
  newArrival: true,
  limited: false
};

function toForm(product) {
  if (!product) return blank;
  return {
    ...blank,
    ...product,
    compareAt: product.compareAt || "",
    priceLabel: product.priceLabel || "",
    badge: product.badge || "",
    details: (product.details || []).join("\n"),
    colors: (product.colors || [])
      .map((color) => `${color.name}:${color.hex}`)
      .join("\n"),
    sizes: (product.sizes || []).join("\n"),
    images: (product.images || []).join("\n")
  };
}

export default function ProductEditor({ product, onClose, onSaved }) {
  const [form, setForm] = useState(() => toForm(product));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const images = form.images
    .split("\n")
    .map((url) => url.trim())
    .filter(Boolean);

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updatePrice(value) {
    setForm((current) => ({
      ...current,
      price: value,
      priceLabel:
        /[^\d.]/.test(value) && !current.priceLabel ? value : current.priceLabel
    }));
  }

  async function uploadImages(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setUploading(true);
    setError("");
    try {
      const urls = [];
      for (const file of files) {
        urls.push(await uploadAdminImage(file));
      }
      setForm((current) => ({
        ...current,
        images: [current.images, ...urls].filter(Boolean).join("\n")
      }));
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function removeImage(index) {
    setForm((current) => ({
      ...current,
      images: current.images
        .split("\n")
        .map((url) => url.trim())
        .filter(Boolean)
        .filter((_, position) => position !== index)
        .join("\n")
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const url = product
      ? `/api/admin/products/${product.id}`
      : "/api/admin/products";
    const response = await fetch(url, {
      method: product ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(
        (data.errors || []).join(" ") || data.error || "We could not save the piece."
      );
      return;
    }
    onSaved();
  }

  return (
    <div className="admin-modal" role="dialog" aria-modal="true">
      <div className="admin-modal__panel">
        <div className="admin-modal__head">
          <h2>{product ? "Edit piece" : "Add a new piece"}</h2>
          <button
            type="button"
            className="btn-admin btn-admin--ghost btn-admin--small"
            onClick={onClose}
          >
            Close
          </button>
        </div>

        {error && <div className="admin-message">{error}</div>}

        <form onSubmit={submit} className="admin-form-grid">
          <div className="admin-field">
            <label htmlFor="p-name">Name</label>
            <input
              id="p-name"
              className="admin-input"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="p-slug">URL slug</label>
            <input
              id="p-slug"
              className="admin-input"
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              placeholder="created automatically from the name"
            />
          </div>
          <div className="admin-field">
            <label htmlFor="p-collection">Collection</label>
            <input
              id="p-collection"
              className="admin-input"
              value={form.collection}
              onChange={(e) => set("collection", e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="p-badge">Badge</label>
            <input
              id="p-badge"
              className="admin-input"
              value={form.badge}
              onChange={(e) => set("badge", e.target.value)}
              placeholder="New, Signature, Cult piece…"
            />
          </div>
          <div className="admin-field">
            <label htmlFor="p-category">Category</label>
            <select
              id="p-category"
              className="admin-select"
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {productCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="p-gender">Gender</label>
            <select
              id="p-gender"
              className="admin-select"
              value={form.gender}
              onChange={(e) => set("gender", e.target.value)}
            >
              {productGenders.map((gender) => (
                <option key={gender} value={gender}>
                  {gender}
                </option>
              ))}
            </select>
          </div>
          <div className="admin-field">
            <label htmlFor="p-price">Price (₦)</label>
            <input
              id="p-price"
              className="admin-input"
              type="text"
              inputMode="decimal"
              placeholder="85000, ₦85,000 or From ₦85,000"
              value={form.price}
              onChange={(e) => updatePrice(e.target.value)}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="p-price-label">Custom price label (optional)</label>
            <input
              id="p-price-label"
              className="admin-input"
              type="text"
              placeholder="From ₦85,000 / Contact for price"
              value={form.priceLabel}
              onChange={(e) => set("priceLabel", e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="p-compare">Compare-at price (₦)</label>
            <input
              id="p-compare"
              className="admin-input"
              type="text"
              inputMode="decimal"
              placeholder="₦120,000"
              value={form.compareAt}
              onChange={(e) => set("compareAt", e.target.value)}
            />
          </div>

          <div className="admin-field admin-field--full">
            <label htmlFor="p-description">Description</label>
            <textarea
              id="p-description"
              className="admin-textarea"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              required
            />
          </div>
          <div className="admin-field">
            <label htmlFor="p-details">Details</label>
            <textarea
              id="p-details"
              className="admin-textarea"
              value={form.details}
              onChange={(e) => set("details", e.target.value)}
            />
            <small>One detail per line.</small>
          </div>
          <div className="admin-field admin-field--full">
            <label htmlFor="p-images">Images</label>
            <textarea
              id="p-images"
              className="admin-textarea"
              value={form.images}
              onChange={(e) => set("images", e.target.value)}
              placeholder="One image URL per line"
            />
            <div className="admin-upload">
              <label className="btn-admin btn-admin--ghost btn-admin--small" htmlFor="p-image-upload">
                {uploading ? "Uploading…" : "Upload from device"}
              </label>
              <input
                id="p-image-upload"
                className="admin-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                disabled={uploading}
                onChange={uploadImages}
              />
              <small>JPEG, PNG, WebP or GIF. Up to 10 MB each.</small>
            </div>
            {images.length ? (
              <div className="admin-image-list">
                {images.map((src, index) => (
                  <div className="admin-image-item" key={`${src}-${index}`}>
                    <img src={src} alt={`Product image ${index + 1}`} />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove product image ${index + 1}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div className="admin-field">
            <label htmlFor="p-colors">Colours</label>
            <textarea
              id="p-colors"
              className="admin-textarea"
              value={form.colors}
              onChange={(e) => set("colors", e.target.value)}
            />
            <small>One per line: Name:#hexcode</small>
          </div>
          <div className="admin-field">
            <label htmlFor="p-sizes">Sizes</label>
            <textarea
              id="p-sizes"
              className="admin-textarea"
              value={form.sizes}
              onChange={(e) => set("sizes", e.target.value)}
            />
            <small>One size per line.</small>
          </div>
          <div className="admin-field">
            <label htmlFor="p-materials">Materials</label>
            <input
              id="p-materials"
              className="admin-input"
              value={form.materials}
              onChange={(e) => set("materials", e.target.value)}
            />
          </div>
          <div className="admin-field">
            <label htmlFor="p-care">Care</label>
            <input
              id="p-care"
              className="admin-input"
              value={form.care}
              onChange={(e) => set("care", e.target.value)}
            />
          </div>

          <div className="admin-field admin-field--full">
            <div className="admin-checks">
              <label>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => set("featured", e.target.checked)}
                />
                Featured on the home page
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={form.newArrival}
                  onChange={(e) => set("newArrival", e.target.checked)}
                />
                New arrival
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={form.limited}
                  onChange={(e) => set("limited", e.target.checked)}
                />
                Limited edition
              </label>
            </div>
          </div>

          <div className="admin-field admin-field--full">
            <div className="admin-modal__foot">
              <button
                type="button"
                className="btn-admin btn-admin--ghost"
                onClick={onClose}
              >
                Cancel
              </button>
              <button className="btn-admin" type="submit" disabled={busy}>
                {busy ? "Saving…" : product ? "Save changes" : "Publish piece"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
