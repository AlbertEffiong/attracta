"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadAdminImage } from "./uploadImage";

export default function ContentEditor({ initialContent }) {
  const router = useRouter();
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploadingSlide, setUploadingSlide] = useState(null);

  function setHero(key, value) {
    setContent((current) => ({
      ...current,
      hero: { ...current.hero, [key]: value }
    }));
  }

  function setCampaign(index, key, value) {
    setContent((current) => ({
      ...current,
      campaigns: current.campaigns.map((slide, position) =>
        position === index ? { ...slide, [key]: value } : slide
      )
    }));
  }

  async function uploadCampaignImage(index, event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingSlide(index);
    setError("");
    try {
      const url = await uploadAdminImage(file);
      setCampaign(index, "image", url);
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploadingSlide(null);
      event.target.value = "";
    }
  }

  function addCampaign() {
    setContent((current) => ({
      ...current,
      campaigns: [
        ...current.campaigns,
        {
          eyebrow: "New campaign",
          title: "A new story.\nFor the house.",
          copy: "Describe this campaign here.",
          cta: "Explore",
          href: "/shop",
          image: ""
        }
      ]
    }));
  }

  function removeCampaign(index) {
    setContent((current) => ({
      ...current,
      campaigns: current.campaigns.filter((_, position) => position !== index)
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved("");
    const response = await fetch("/api/admin/content", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(content)
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "We could not save the content.");
      return;
    }
    setSaved("Content published. Refresh the website to see it live.");
    router.refresh();
  }

  return (
    <>
      <header className="admin-head">
        <div>
          <span className="eyebrow">Storefront</span>
          <h1>Site content</h1>
          <p>Edit the home page hero and the campaign slides shown to visitors.</p>
        </div>
      </header>

      {error && <div className="admin-message">{error}</div>}
      {saved && <div className="admin-message admin-message--ok">{saved}</div>}

      <form onSubmit={submit}>
        <section className="admin-card">
          <div className="admin-card__head">
            <h2>Home page hero</h2>
          </div>
          <div className="admin-form-grid">
            <div className="admin-field admin-field--full">
              <label htmlFor="hero-eyebrow">Eyebrow</label>
              <input
                id="hero-eyebrow"
                className="admin-input"
                value={content.hero.eyebrow || ""}
                onChange={(e) => setHero("eyebrow", e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="hero-lead">Headline — first line</label>
              <input
                id="hero-lead"
                className="admin-input"
                value={content.hero.titleLead || ""}
                onChange={(e) => setHero("titleLead", e.target.value)}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="hero-emphasis">Headline — italic line</label>
              <input
                id="hero-emphasis"
                className="admin-input"
                value={content.hero.titleEmphasis || ""}
                onChange={(e) => setHero("titleEmphasis", e.target.value)}
              />
            </div>
            <div className="admin-field admin-field--full">
              <label htmlFor="hero-lede">Introduction</label>
              <textarea
                id="hero-lede"
                className="admin-textarea"
                value={content.hero.lede || ""}
                onChange={(e) => setHero("lede", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <h2>Campaign slides</h2>
            <button
              type="button"
              className="btn-admin btn-admin--ghost btn-admin--small"
              onClick={addCampaign}
            >
              + Add slide
            </button>
          </div>
          {content.campaigns.map((slide, index) => (
            <div className="admin-campaign-row" key={index}>
              <div className="admin-field admin-field--full">
                <div className="admin-card__head" style={{ marginBottom: "0.2rem" }}>
                  <h2 style={{ fontSize: "1.1rem" }}>Slide {index + 1}</h2>
                  <button
                    type="button"
                    className="btn-admin btn-admin--danger btn-admin--small"
                    onClick={() => removeCampaign(index)}
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="admin-field">
                <label>Eyebrow</label>
                <input
                  className="admin-input"
                  value={slide.eyebrow}
                  onChange={(e) => setCampaign(index, "eyebrow", e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Title</label>
                <input
                  className="admin-input"
                  value={slide.title}
                  onChange={(e) => setCampaign(index, "title", e.target.value)}
                />
              </div>
              <div className="admin-field admin-field--full">
                <label>Copy</label>
                <textarea
                  className="admin-textarea"
                  value={slide.copy}
                  onChange={(e) => setCampaign(index, "copy", e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Button label</label>
                <input
                  className="admin-input"
                  value={slide.cta}
                  onChange={(e) => setCampaign(index, "cta", e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Button link</label>
                <input
                  className="admin-input"
                  value={slide.href}
                  onChange={(e) => setCampaign(index, "href", e.target.value)}
                />
              </div>
              <div className="admin-field admin-field--full">
                <label htmlFor={`slide-image-${index}`}>Image URL</label>
                <input
                  id={`slide-image-${index}`}
                  className="admin-input"
                  value={slide.image}
                  onChange={(e) => setCampaign(index, "image", e.target.value)}
                />
                <div className="admin-upload">
                  <label
                    className="btn-admin btn-admin--ghost btn-admin--small"
                    htmlFor={`slide-upload-${index}`}
                  >
                    {uploadingSlide === index ? "Uploading…" : "Upload from device"}
                  </label>
                  <input
                    id={`slide-upload-${index}`}
                    className="admin-file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={uploadingSlide !== null}
                    onChange={(event) => uploadCampaignImage(index, event)}
                  />
                  <small>JPEG, PNG, WebP or GIF. Up to 10 MB.</small>
                </div>
                {slide.image ? (
                  <div className="admin-image-list">
                    <div className="admin-image-item admin-image-item--wide">
                      <img src={slide.image} alt={`Campaign ${index + 1} preview`} />
                      <button
                        type="button"
                        onClick={() => setCampaign(index, "image", "")}
                        aria-label={`Remove campaign ${index + 1} image`}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ))}
          <div className="admin-modal__foot">
            <button className="btn-admin" type="submit" disabled={busy}>
              {busy ? "Publishing…" : "Publish content"}
            </button>
          </div>
        </section>
      </form>
    </>
  );
}
