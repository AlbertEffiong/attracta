"use client";

import { useState } from "react";
import { IconArrowRight, IconCheck } from "@/components/Icons";
import { business } from "@/lib/business";

const EMPTY_FORM = {
  name: "",
  email: "",
  subject: "General enquiry",
  message: "",
  website: ""
};

export default function ContactClient() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "We could not send your note.");
      }

      setStatus("success");
      setMessage(data.message || "Your note has reached the atelier.");
      setForm(EMPTY_FORM);
    } catch (error) {
      setStatus("error");
      setMessage(error.message);
    }
  };

  if (status === "success") {
    return (
      <div className="order-success" style={{ padding: "1rem 0 2rem" }}>
        <span className="order-success__icon">
          <IconCheck />
        </span>
        <h2 style={{ marginTop: "1.4rem", fontSize: "2.4rem" }}>
          Thank you for writing.
        </h2>
        <p>{message} We reply to every note within one working day, Monday to
          Friday.</p>
        <div className="order-success__actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setStatus("idle");
              setMessage("");
            }}
          >
            Send another note
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="contact-name">Your name</label>
          <input
            id="contact-name"
            name="name"
            required
            autoComplete="name"
            placeholder="Full name"
            value={form.name}
            onChange={updateField}
          />
        </div>
        <div className="field">
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={updateField}
          />
        </div>
        <div className="field form-grid--full">
          <label htmlFor="contact-subject">Subject</label>
          <select
            id="contact-subject"
            name="subject"
            value={form.subject}
            onChange={updateField}
          >
            <option>General enquiry</option>
            <option>Bespoke appointment</option>
            <option>Order enquiry</option>
            <option>Bridal consultation</option>
            <option>Press &amp; editorial</option>
            <option>Wholesale</option>
          </select>
        </div>
        <div className="field form-grid--full">
          <label htmlFor="contact-message">Your note</label>
          <textarea
            id="contact-message"
            name="message"
            required
            placeholder="Tell us what you have in mind…"
            value={form.message}
            onChange={updateField}
          />
        </div>
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="contact-website">Leave this field empty</label>
          <input
            id="contact-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={updateField}
          />
        </div>
      </div>

      {status === "error" ? (
        <p className="form-status form-status--err" role="alert">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        className="btn btn--dark"
        style={{ marginTop: "1.5rem" }}
        disabled={status === "loading"}
      >
        {status === "loading" ? "Sending…" : "Send to the atelier"}
        <IconArrowRight className="btn__arrow" />
      </button>
      <p className="form-note">
        We reply within one working day. For urgent order enquiries, call{" "}
        <a href={business.phoneHref}>{business.phoneDisplay}</a>.
      </p>
    </form>
  );
}
