import Link from "next/link";
import CampaignCarousel from "@/components/CampaignCarousel";
import Countdown from "@/components/Countdown";
import InterestTabs from "@/components/InterestTabs";
import NewsletterForm from "@/components/NewsletterForm";
import ProductCard from "@/components/ProductCard";
import { IconArrowRight } from "@/components/Icons";
import {
  collections,
  hero as heroImages,
  lookbook,
  marqueeWords,
  values
} from "@/lib/products";
import { getProducts } from "@/lib/catalog";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

const SERVICES = [
  {
    number: "01",
    title: "Bespoke clothing",
    copy: "A personal pattern, your choice of fabric and a series of fittings, made only for you."
  },
  {
    number: "02",
    title: "Custom tailoring",
    copy: "Suits, shirts and separates cut to your measurements, with a considered shoulder and clean line."
  },
  {
    number: "03",
    title: "Ready-to-wear",
    copy: "Limited collections in refined silhouettes, finished with the same care as our made-to-measure work."
  },
  {
    number: "04",
    title: "Corporate outfits",
    copy: "A cohesive wardrobe for teams, with consistent fabrics, detailing and fittings across every size."
  },
  {
    number: "05",
    title: "Traditional & contemporary",
    copy: "Heritage textiles and modern cuts, from Ankara gowns to understated everyday pieces."
  },
  {
    number: "06",
    title: "Alterations & fittings",
    copy: "A lifetime of adjustments by the hands that made your garment, so it continues to fit your life."
  }
];

const TESTIMONIALS = [
  {
    quote:
      "The fitting was unhurried and precise. My suit arrived exactly as promised and feels like it was made for the room, not just for me.",
    name: "Tunde A.",
    detail: "Bespoke client, Abuja"
  },
  {
    quote:
      "I wore the Seraphine gown for three days and never once thought about it. The beading was exquisite and the fit was flawless.",
    name: "Amara N.",
    detail: "Bridal client, Abuja"
  },
  {
    quote:
      "The Cielo shirt has become the piece I reach for every week. Quiet, beautifully finished and somehow always right.",
    name: 'Nneka O.',
    detail: "Ready-to-wear client"
  }
];

function MarqueeGroup({ hidden }) {
  return (
    <div className="marquee__group" aria-hidden={hidden ? "true" : undefined}>
      {marqueeWords.map((word) => (
        <span key={word} style={{ display: "flex", alignItems: "center", gap: "2.4rem" }}>
          <span className="marquee__item">{word}</span>
          <span className="marquee__star" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );
}

export default async function HomePage() {
  const [products, content] = await Promise.all([
    getProducts(),
    getSiteContent()
  ]);
  const hero = { ...heroImages, ...content.hero };
  const houseEdit = products.filter((product) => product.featured).slice(0, 8);
  const lookPreview = [lookbook[0], lookbook[3], lookbook[5]];

  return (
    <>
      <section className="hero">
        <div className="container" style={{ position: "relative" }}>
          <div className="hero__bgword" aria-hidden="true">
            ATTRACTA
          </div>
          <div className="hero__grid">
            <div className="hero__copy" data-reveal>
              <span className="eyebrow">{hero.eyebrow}</span>
              <h1 className="hero__title">
                {hero.titleLead}
                <br />
                <em>{hero.titleEmphasis}</em>
              </h1>
              <p className="hero__lede">{hero.lede}</p>
              <div className="hero__actions">
                <Link href="/shop" className="btn btn--dark">
                  Explore the collection
                  <IconArrowRight className="btn__arrow" />
                </Link>
                <Link href="/about" className="btn">
                  Our atelier
                </Link>
              </div>
              <div className="hero__meta">
                <div>
                  Collection
                  <strong>SS26 — Quiet Hours</strong>
                </div>
                <div>
                  Atelier
                  <strong>Wuse II, Abuja</strong>
                </div>
                <div>
                  Delivery
                  <strong>Worldwide</strong>
                </div>
              </div>
            </div>

            <div
              className="hero__media"
              data-reveal
              style={{ "--reveal-delay": "160ms" }}
            >
              <div className="hero__main">
                <img
                  src={hero.mainImage}
                  alt="Model wearing Attracta Couture SS26 tailoring"
                />
              </div>
              <img
                className="hero__inset"
                src={hero.insetImage}
                alt="Tailored cotton garments in the Attracta atelier"
              />
              <svg
                className="hero__stamp"
                viewBox="0 0 120 120"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="stamp-circle"
                    d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"
                  />
                </defs>
                <text>
                  <textPath href="#stamp-circle">
                    ATTRACTA COUTURE · MADE IN ABUJA ·
                  </textPath>
                </text>
                <text
                  x="60"
                  y="67"
                  textAnchor="middle"
                  className="stamp-star"
                  style={{ fontSize: "17px" }}
                >
                  ✦
                </text>
              </svg>
              <span className="hero__caption">
                Quiet Hours — SS26 campaign
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          <MarqueeGroup />
          <MarqueeGroup hidden />
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-head" data-reveal>
            <div className="section-head__copy">
              <span className="eyebrow">The House Edit</span>
              <h2>
                Pieces we <em className="serif-italic">return to.</em>
              </h2>
              <p>
                Eight silhouettes that define the season — cut, stitched and
                finished by hand in limited runs.
              </p>
            </div>
            <Link href="/shop" className="link-line section-head__link">
              View all pieces <IconArrowRight />
            </Link>
          </div>
          <div className="product-grid">
            {houseEdit.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container">
          <div className="section-head" data-reveal>
            <div className="section-head__copy">
              <span className="eyebrow">Shop by world</span>
              <h2>
                Three worlds, <em className="serif-italic">one hand.</em>
              </h2>
            </div>
            <Link href="/shop" className="link-line section-head__link">
              The full collection <IconArrowRight />
            </Link>
          </div>
          <div className="collection-grid">
            {collections.map((collection, index) => (
              <Link
                key={collection.title}
                href={collection.href}
                className="collection-tile"
                data-reveal
                style={{ "--reveal-delay": `${index * 90}ms` }}
              >
                <img src={collection.image} alt={collection.title} loading="lazy" />
                <span className="collection-tile__index">
                  0{index + 1}
                </span>
                <div className="collection-tile__content">
                  <span className="collection-tile__sub">
                    {collection.subtitle}
                  </span>
                  <h3 className="collection-tile__title">
                    {collection.title}
                  </h3>
                  <p className="collection-tile__copy">{collection.copy}</p>
                  <span className="collection-tile__cta">Discover</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="services">
        <div className="container">
          <div className="section-head section-head--center" data-reveal>
            <div className="section-head__copy">
              <span className="eyebrow">What we do</span>
              <h2>
                A fashion house for <em className="serif-italic">every wardrobe.</em>
              </h2>
              <p>
                From the first sketch to the final fitting, each service is
                delivered with the same attention to line, fabric and finish.
              </p>
            </div>
          </div>
          <div className="service-grid" data-reveal>
            {SERVICES.map((service, index) => (
              <article
                className="service-card"
                key={service.number}
                style={{ "--reveal-delay": `${index * 60}ms` }}
              >
                <span className="service-card__number">{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CampaignCarousel slides={content.campaigns} />

      <section className="flash">
        <div className="container flash__inner">
          <div>
            <span className="eyebrow flash__eyebrow">
              The Private Sale — 72 hours
            </span>
            <h2 className="flash__title">
              The quiet <em>archive.</em>
            </h2>
            <p className="flash__copy">
              Up to 30% off a small selection of past-season pieces. Use code{" "}
              <strong>ATTRACTA10</strong> at checkout for an additional 10% off
              the archive.
            </p>
          </div>
          <div className="flash__right">
            <Countdown />
            <span className="flash__note">
              Ends 24 December · while pieces last
            </span>
            <Link href="/shop" className="btn btn--light btn--sm">
              Shop the archive <IconArrowRight className="btn__arrow" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <InterestTabs products={products} />
        </div>
      </section>

      <section className="section section--ivory">
        <div className="container">
          <div className="section-head section-head--center" data-reveal>
            <span className="eyebrow">What we stand for</span>
            <h2>
              Luxury with a <em className="serif-italic">conscience.</em>
            </h2>
          </div>
          <div className="pillars" data-reveal>
            {values.map((value) => (
              <div className="pillar" key={value.number}>
                <span className="pillar__number">{value.number}</span>
                <h3>{value.title}</h3>
                <p>{value.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="split__media" data-reveal>
            <div className="split__image">
              <img
                src={hero.aboutImage}
                alt="Inside the Attracta Couture atelier in Abuja"
                loading="lazy"
              />
            </div>
            <div className="split__badge">
              <span>10</span>
              <span>Years of making</span>
            </div>
          </div>
          <div data-reveal style={{ "--reveal-delay": "120ms" }}>
            <span className="eyebrow">The House</span>
            <h2 className="split__title">
              Made slowly,
              <br />
              <em>by hand.</em>
            </h2>
            <p className="split__copy">
              Attracta began in 2016 with a single pattern and a simple belief:
              that a garment should outlive the season it was made for. A decade
              later, every piece still passes through the hands of a named
              artisan.
            </p>
            <p className="split__copy">
              We work with traceable cottons, linens and wool from named mills,
              natural linings and low-impact finishes. No shortcuts. Only the
              slow work of making something worth keeping.
            </p>
            <div className="stats">
              <div>
                <div className="stat__value">2016</div>
                <div className="stat__label">Founded</div>
              </div>
              <div>
                <div className="stat__value">40+</div>
                <div className="stat__label">Artisans</div>
              </div>
              <div>
                <div className="stat__value">100%</div>
                <div className="stat__label">Traceable fabrics</div>
              </div>
              <div>
                <div className="stat__value">Lifetime</div>
                <div className="stat__label">Alterations</div>
              </div>
            </div>
            <div className="split__actions">
              <Link href="/about" className="btn">
                Read our story
              </Link>
              <Link href="/lookbook" className="link-line">
                The lookbook <IconArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--deep">
        <div className="container">
          <div className="section-head" data-reveal>
            <div className="section-head__copy">
              <span className="eyebrow">Lookbook — SS26</span>
              <h2>
                Quiet hours, <em className="serif-italic">in motion.</em>
              </h2>
            </div>
            <Link href="/lookbook" className="link-line section-head__link">
              Enter the lookbook <IconArrowRight />
            </Link>
          </div>
          <div className="look-grid">
            {lookPreview.map((look, index) => (
              <Link
                key={look.id}
                href="/lookbook"
                className="look-teaser"
                data-reveal
                style={{ "--reveal-delay": `${index * 90}ms` }}
              >
                <img src={look.image} alt={look.title} loading="lazy" />
                <div className="look-teaser__content">
                  <div>
                    <div className="look-teaser__season">{look.season}</div>
                    <div className="look-teaser__title">{look.title}</div>
                  </div>
                  <span className="look-teaser__arrow" aria-hidden="true">
                    <IconArrowRight />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head section-head--center" data-reveal>
            <div className="section-head__copy">
              <span className="eyebrow">In their words</span>
              <h2>
                Made for <em className="serif-italic">real life.</em>
              </h2>
            </div>
          </div>
          <div className="testimonial-grid" data-reveal>
            {TESTIMONIALS.map((testimonial, index) => (
              <blockquote
                className="testimonial-card"
                key={testimonial.name}
                style={{ "--reveal-delay": `${index * 80}ms` }}
              >
                <p>“{testimonial.quote}”</p>
                <footer>
                  <strong>{testimonial.name}</strong>
                  <span>{testimonial.detail}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="section newsletter">
        <div className="container newsletter__inner" data-reveal>
          <span className="eyebrow eyebrow--light">The inner circle</span>
          <h2 className="newsletter__title">
            Join the <em>inner circle.</em>
          </h2>
          <p className="newsletter__copy">
            First access to new collections, private fittings and atelier
            invitations. Four letters a year, written by hand.
          </p>
          <NewsletterForm />
          <p className="newsletter__note">
            No noise. Unsubscribe at any time.
          </p>
        </div>
      </section>
    </>
  );
}
