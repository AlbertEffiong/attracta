import Link from "next/link";
import { IconArrowRight } from "@/components/Icons";
import { lookbook } from "@/lib/products";
import LookbookClient from "./LookbookClient";

export const metadata = {
  title: "Lookbook SS26",
  description:
    "Quiet Hours — the Attracta Couture SS26 lookbook. An editorial study in red, ivory and considered tailoring, shot in Abuja."
};

export default function LookbookPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">Lookbook — SS26</span>
            <h1>
              Quiet hours,
              <br />
              <em>in motion.</em>
            </h1>
          </div>
          <p className="page-hero__copy">
            Shot over three mornings in Abuja and in the quiet of the atelier.
            Photographed by Ayo Bankole, styled by the house, and worn without
            hurry.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <LookbookClient />
        </div>
      </section>

      <section className="section section--ivory quote-band">
        <div className="container">
          <blockquote data-reveal>
            The quietest things in a room are usually the ones made with the
            most care.
            <cite>The House — SS26 show notes</cite>
          </blockquote>
        </div>
      </section>

      <section className="cta-split">
        <div className="cta-split__media">
          <img src={lookbook[4].image} alt={lookbook[4].title} loading="lazy" />
        </div>
        <div className="cta-split__body">
          <span className="eyebrow">Wear the story</span>
          <h2>
            Seen in the
            <br />
            <em>lookbook.</em>
          </h2>
          <p>
            Every silhouette in Quiet Hours is available to order, in limited
            runs, from the collection. Ready-to-wear pieces dispatch in five to
            seven working days; bespoke commissions are made through private
            fittings.
          </p>
          <div className="split__actions">
            <Link href="/shop" className="btn btn--dark">
              Shop the collection
            </Link>
            <Link href="/about" className="link-line">
              Our story <IconArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
