"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SubscribersManager({ initialSubscribers }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function remove(email) {
    if (!window.confirm(`Remove ${email} from the newsletter?`)) return;
    setError("");
    const response = await fetch(
      `/api/admin/subscribers/${encodeURIComponent(email)}`,
      { method: "DELETE", credentials: "include" }
    );
    if (!response.ok) {
      setError("We could not remove that subscriber.");
      return;
    }
    router.refresh();
  }

  return (
    <>
      <header className="admin-head">
        <div>
          <span className="eyebrow">Newsletter</span>
          <h1>Subscribers</h1>
          <p>Everyone who has joined the list from the website.</p>
        </div>
      </header>

      {error && <div className="admin-message">{error}</div>}

      <section className="admin-card">
        <div className="admin-card__head">
          <h2>All subscribers ({initialSubscribers.length})</h2>
        </div>
        {initialSubscribers.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Source</th>
                  <th>Joined</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {initialSubscribers.map((subscriber, index) => (
                  <tr key={`${subscriber.email}-${index}`}>
                    <td className="admin-table__name">{subscriber.email}</td>
                    <td>{subscriber.source || "website"}</td>
                    <td className="admin-table__sub">
                      {new Date(subscriber.createdAt).toLocaleDateString("en-NG")}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-admin btn-admin--danger btn-admin--small"
                        onClick={() => remove(subscriber.email)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty">No subscribers yet.</div>
        )}
      </section>
    </>
  );
}
