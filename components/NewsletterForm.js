"use client";

import { useState } from "react";
import { IconArrowRight } from "./Icons";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "We could not add you to the list.");
      }

      setStatus("success");
      setMessage(data.message || "You are on the list.");
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(error.message);
    }
  }

  if (status === "success") {
    return (
      <div className="newsletter__success" role="status">
        {message}
      </div>
    );
  }

  return (
    <>
      <form className="newsletter__form" onSubmit={handleSubmit} noValidate>
        <div className="newsletter__field">
          <label className="sr-only" htmlFor="newsletter-email">
            Email address
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Your email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <button
          className="btn btn--light"
          type="submit"
          disabled={status === "loading"}
        >
          {status === "loading" ? "Joining…" : "Join the circle"}
          <IconArrowRight className="btn__arrow" />
        </button>
      </form>
      {status === "error" ? (
        <p className="newsletter__error" role="alert">
          {message}
        </p>
      ) : null}
    </>
  );
}
