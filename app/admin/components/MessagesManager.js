"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function MessagesManager({ initialMessages }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function remove(index, name) {
    if (!window.confirm(`Delete the message from ${name}?`)) return;
    setError("");
    const response = await fetch(`/api/admin/messages/${index}`, {
      method: "DELETE",
      credentials: "include"
    });
    if (!response.ok) {
      setError("We could not delete that message.");
      return;
    }
    router.refresh();
  }

  return (
    <>
      <header className="admin-head">
        <div>
          <span className="eyebrow">Inbox</span>
          <h1>Messages</h1>
          <p>Notes clients have sent to the atelier through the contact form.</p>
        </div>
      </header>

      {error && <div className="admin-message">{error}</div>}

      <section className="admin-card">
        <div className="admin-card__head">
          <h2>All messages ({initialMessages.length})</h2>
        </div>
        {initialMessages.length ? (
          <div className="admin-list">
            {initialMessages.map((message) => (
              <div className="admin-list__row" key={message._index}>
                <div>
                  <strong>
                    {message.name} · {message.email}
                  </strong>
                  <div className="admin-list__meta">
                    {message.subject} — {new Date(message.createdAt).toLocaleString("en-NG")}
                  </div>
                  <p>{message.message}</p>
                  <div style={{ marginTop: "0.7rem" }}>
                    <a
                      className="btn-admin btn-admin--ghost btn-admin--small"
                      href={`mailto:${message.email}?subject=${encodeURIComponent(
                        `Re: ${message.subject}`
                      )}`}
                    >
                      Reply by email
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-admin btn-admin--danger btn-admin--small"
                  onClick={() => remove(message._index, message.name)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="admin-empty">No messages yet.</div>
        )}
      </section>
    </>
  );
}
