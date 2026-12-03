"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IconCheck } from "@/components/Icons";

export const dynamic = "force-dynamic";

export default function CheckoutCompletePage() {
  const [status, setStatus] = useState("verifying");
  const [reference, setReference] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("reference") || params.get("trxref") || "";
    setReference(ref);
    if (!ref) {
      setStatus("error");
      return;
    }
    fetch(`/api/payments/verify?reference=${encodeURIComponent(ref)}`, {
      method: "GET",
      credentials: "include"
    })
      .then((response) => response.json())
      .then((data) => {
        setStatus(data.status === "success" ? "success" : "failed");
      })
      .catch(() => setStatus("error"));
  }, []);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">Checkout</span>
            <h1>
              {status === "success" ? (
                <>
                  Payment
                  <br />
                  <em>confirmed.</em>
                </>
              ) : status === "failed" || status === "error" ? (
                <>
                  Payment
                  <br />
                  <em>not completed.</em>
                </>
              ) : (
                <>
                  Confirming
                  <br />
                  <em>your payment.</em>
                </>
              )}
            </h1>
          </div>
          <p className="page-hero__copy">
            {status === "verifying"
              ? "Please wait while we confirm your payment with the bank."
              : status === "success"
                ? "Thank you. Your order has been marked as paid and sent to the atelier."
                : "We could not confirm your payment. If you were charged, contact the atelier with your reference."}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ textAlign: "center" }}>
          {status === "success" ? (
            <span className="order-success__icon">
              <IconCheck />
            </span>
          ) : null}
          {reference ? (
            <div className="order-success__id">Reference {reference}</div>
          ) : null}
          <div className="order-success__actions" style={{ justifyContent: "center" }}>
            <Link href="/shop" className="btn btn--dark">
              Continue shopping
            </Link>
            <Link href="/" className="btn">
              Return home
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}