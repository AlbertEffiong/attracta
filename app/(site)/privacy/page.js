import { business } from "@/lib/business";

export const metadata = {
  title: "Privacy Policy",
  description:
    "How Attracta Couture collects, uses and protects your personal information."
};

export default function PrivacyPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Legal</span>
          <h1>
            Privacy,
            <br />
            <em>plainly.</em>
          </h1>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="legal">
            <p className="legal__updated">Last updated — November 2026</p>
            <p>
              Attracta Couture respects your privacy. This policy explains what
              we collect when you visit the site, write to the atelier or place
              an order, and how that information is used and protected.
            </p>

            <h2>What we collect</h2>
            <ul>
              <li>
                Contact details you provide — name, email address, phone number
                and delivery address.
              </li>
              <li>
                Order information — the pieces, sizes and colours you select,
                and any notes you leave at checkout.
              </li>
              <li>
                Correspondence — the content of notes sent through our contact
                form or by email.
              </li>
              <li>
                Newsletter preferences — your email address and the date you
                joined the inner circle.
              </li>
            </ul>

            <h2>How we use it</h2>
            <p>
              We use your information to confirm and fulfil orders, arrange
              delivery, answer enquiries, provide care and repair, and — only if
              you have asked us to — send occasional letters about new
              collections, private sales and atelier events.
            </p>
            <p>
              We do not sell, rent or trade your personal information. We share
              it only with the delivery partners and payment processors needed
              to complete your order, and only to the extent required.
            </p>

            <h2>How we store it</h2>
            <p>
              Order, contact and newsletter records are stored securely and
              retained only as long as needed for client care, legal and
              accounting purposes. You may ask us to delete your details at any
              time by writing to{" "}
              <a href={`mailto:${business.email}`}>{business.email}</a>.
            </p>

            <h2>Cookies</h2>
            <p>
              This site uses local storage to remember the contents of your bag
              between visits. We do not use advertising cookies or third-party
              trackers. Clearing your browser storage removes your saved bag.
            </p>

            <h2>Your rights</h2>
            <p>
              You may request a copy of the information we hold about you, ask us
              to correct it, or ask us to delete it. Write to{" "}
              <a href={`mailto:${business.email}`}>{business.email}</a> and we
              will respond within 30 days.
            </p>

            <h2>Contact</h2>
            <p>
              {business.name}, {business.address}.
              <br />
              <a href={`mailto:${business.email}`}>{business.email}</a>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
