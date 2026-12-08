import { business } from "@/lib/business";

export const metadata = {
  title: "Terms of Service",
  description:
    "The terms that apply to orders, appointments and use of the Attracta Couture website."
};

export default function TermsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Legal</span>
          <h1>
            The terms,
            <br />
            <em>in full.</em>
          </h1>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="legal">
            <p className="legal__updated">Last updated — November 2026</p>
            <p>
              These terms govern your use of the Attracta Couture website and any
              order placed through it. By using the site you accept these terms.
            </p>

            <h2>Orders</h2>
            <p>
              All pieces are made to order unless stated otherwise. An order is
              confirmed when you receive an email from the atelier. We may
              decline an order where a piece is unavailable, where materials
              cannot be sourced, or where payment cannot be verified.
            </p>
            <p>
              Prices are shown in Nigerian Naira (₦) and include applicable
              taxes. Shipping is complimentary on orders over ₦500,000; a flat
              rate of ₦15,000 applies below that threshold within Nigeria.
            </p>

            <h2>Making &amp; delivery</h2>
            <p>
              Ready-to-wear pieces dispatch within 5–7 working days. Bespoke
              commissions take approximately six weeks. Delivery estimates are
              provided in good faith and may vary with destination and customs.
            </p>

            <h2>Returns</h2>
            <p>
              Unworn ready-to-wear pieces may be returned within 14 days of
              delivery in original packaging. Made-to-order, bridal and bespoke
              pieces are final sale. Repairs and fit adjustments are offered at
              cost for the life of every garment.
            </p>

            <h2>Intellectual property</h2>
            <p>
              All designs, patterns, photography, text and marks on this site are
              the property of Attracta Couture. They may not be reproduced
              without written permission from the house.
            </p>

            <h2>Payments</h2>
            <p>
              Orders are paid by bank transfer. After placing an order you will
              receive the atelier&apos;s bank details and a link to upload your
              payment proof. Orders are confirmed once the payment has been
              verified by the atelier. Please use your order number as the
              transfer reference.
            </p>

            <h2>Contact</h2>
            <p>
              Questions about these terms may be sent to{" "}
              <a href={`mailto:${business.email}`}>{business.email}</a> or by post
              to {business.address}.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
