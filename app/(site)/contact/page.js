import { aboutImages } from "@/lib/products";
import { business } from "@/lib/business";
import ContactClient from "./ContactClient";

export const metadata = {
  title: "Contact the House",
  description:
    "Write to the Attracta Couture atelier in Asokoro, Abuja. Bespoke appointments, bridal consultations, order enquiries and client care."
};

const FAQS = [
  {
    id: "shipping",
    question: "When will my order arrive?",
    answer:
      "Made-to-order pieces are dispatched within 5–7 working days. Delivery within Abuja takes 1–2 days; elsewhere in Nigeria 2–4 days; international delivery 5–10 days. Complimentary shipping applies to orders over ₦500,000."
  },
  {
    id: "care",
    question: "Can you repair or alter my garment?",
    answer:
      "Yes — for life. Every Attracta garment can return to the atelier for alterations, repairs or re-finishing at cost. Write to us with your order number and a photograph, and we will arrange a fitting or collection."
  },
  {
    id: "sizing",
    question: "How do I find my size?",
    answer:
      "Our ready-to-wear pieces run from XS to XXL and are cut true to size. Each product page includes garment measurements, and our atelier is happy to take your measurements by video before you order."
  },
  {
    id: "appointments",
    question: "How do bespoke commissions work?",
    answer:
      "Begin with a private fitting at our Asokoro atelier or by video. We draft a personal pattern, select fabric and detailing together, then build your garment through a series of fittings over six weeks. Bespoke commissions start at ₦650,000 and include lifetime alterations."
  },
  {
    id: "returns",
    question: "What is your returns policy?",
    answer:
      "Unworn, ready-to-wear pieces may be returned within 14 days of delivery in their original packaging. Made-to-order, bridal and bespoke pieces are final sale, but we will always work with you to achieve the right fit."
  }
];

export default function ContactPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">Client care</span>
            <h1>
              Let&apos;s talk,
              <br />
              <em>quietly.</em>
            </h1>
          </div>
          <p className="page-hero__copy">
            Whether it is a fitting, a commission or a question about care, a
            real person at the atelier will answer. We reply within one working
            day.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-layout">
          <div data-reveal>
            <span className="eyebrow">Write to the house</span>
            <h2
              style={{
                marginTop: "1rem",
                fontSize: "clamp(2.2rem, 4vw, 3.4rem)",
                marginBottom: "2rem"
              }}
            >
              A note to <em className="serif-italic">the atelier.</em>
            </h2>
            <ContactClient />
          </div>

          <aside className="contact-aside" data-reveal>
            <div className="contact-aside__image">
              <img
                src={aboutImages.portrait}
                alt="Inside the Attracta Couture atelier"
                loading="lazy"
              />
            </div>
            <div className="contact-block" id="appointments">
              <h3>The atelier</h3>
              <p>
                {business.addressLines[0]}
                <br />
                {business.addressLines[1]}
                <br />
                {business.addressLines[2]}
              </p>
            </div>
            <div className="contact-block">
              <h3>Hours</h3>
              <p>
                Monday – Friday, 10:00 – 18:00
                <br />
                Saturday by appointment
                <br />
                Sunday closed
              </p>
            </div>
            <div className="contact-block">
              <h3>Write &amp; call</h3>
              <p>
                <a href={`mailto:${business.email}`}>{business.email}</a>
                <br />
                <a href={business.phoneHref}>{business.phoneDisplay}</a>
                <br />
                <a href={business.instagram.href} target="_blank" rel="noreferrer">
                  Instagram {business.instagram.handle}
                </a>
                <br />
                <a href={business.tiktok.href} target="_blank" rel="noreferrer">
                  TikTok {business.tiktok.handle}
                </a>
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container">
          <div className="section-head" data-reveal>
            <div className="section-head__copy">
              <span className="eyebrow">Questions, answered</span>
              <h2>
                The finer <em className="serif-italic">details.</em>
              </h2>
            </div>
            <p className="section-head__link">
              If your question is not here, write to us — we will answer
              personally.
            </p>
          </div>
          <div className="contact-faq" data-reveal>
            {FAQS.map((faq) => (
              <details className="faq-item" id={faq.id} key={faq.id}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
