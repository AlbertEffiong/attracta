import Link from "next/link";
import { IconArrowRight } from "@/components/Icons";
import { aboutImages, values } from "@/lib/products";

export const metadata = {
  title: "Our Story",
  description:
    "Attracta Couture is an Abuja fashion house for bespoke clothing, custom tailoring and ready-to-wear collections, made with care by named artisans."
};

const NUMBERS = [
  { value: "40+", label: "Named artisans" },
  { value: "6", label: "Apprentices a year" },
  { value: "100%", label: "Traceable fabrics" },
  { value: "0", label: "Shortcuts" }
];

export default function AboutPage() {
  return (
    <>
      <section className="editorial-hero">
        <img
          className="editorial-hero__bg"
          src={aboutImages.hero}
          alt="Attracta Couture fashion campaign, photographed in Abuja"
        />
        <div className="editorial-hero__inner">
          <div className="container">
            <nav className="breadcrumb breadcrumb--light" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span className="breadcrumb__sep">/</span>
              <span aria-current="page">Our story</span>
            </nav>
            <h1>
              A house built
              <br />
              on <em>hands.</em>
            </h1>
            <div className="editorial-hero__foot">
              <span>Abuja, Nigeria</span>
              <span> Modern elegance</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container manifesto">
          <div className="manifesto__label" data-reveal>
            <span className="eyebrow">The manifesto</span>
          </div>
          <div>
            <div className="manifesto__text" data-reveal>
              <p className="dropcap">
                Attracta Couture was founded on a refusal — a refusal to accept
                that luxury must be loud, or that Nigerian craft should remain
                unnamed.
              </p>

              <p>
                We make fewer things, better. We keep the patterns, the people
                and the patience. And we believe the most elegant thing a
                garment can do is last.
              </p>
            </div>
            <p className="manifesto__sign" data-reveal>
              — Attracta O., Founder &amp; Creative Director
            </p>
          </div>
        </div>
      </section>

      <section className="section section--ivory" id="atelier">
        <div className="container split split--reverse">
          <div className="split__media" data-reveal>
            <div className="split__image">
              <img
                src={aboutImages.craft}
                alt="A garment artisan sewing fabric by hand in the Attracta atelier"
                loading="lazy"
              />
            </div>
            <div className="split__badge">
              <span>01</span>
              <span>The Abuja atelier</span>
            </div>
          </div>
          <div data-reveal style={{ "--reveal-delay": "120ms" }}>
            <span className="eyebrow">The atelier</span>
            <h2 className="split__title">
              Where the pattern
              <br />
              meets <em>the hand.</em>
            </h2>
            <p className="split__copy">
              Our atelier is tucked inside the Asokoro Ultra modern market,
              where craftsmanship takes precedence over everything else. Within its
              walls, forty skilled artisans work at dedicated benches, each
              bringing a distinct expertise to the art of clothing. From fabric
              selection and cutting to stitching, shaping and finishing, every
              hand plays a deliberate role in bringing each piece to life.
            </p>
            <p className="split__copy">
              Nothing is hurried. Every garment passes through more than sixty
              carefully executed stages over five to seven working days, with
              each artisan leaving a personal signature on the work they
              complete. True luxury is never mass-produced — it is thoughtfully
              designed, patiently crafted and finished with an uncompromising
              eye for detail.
            </p>
            <div className="split__actions">
              <Link href="/contact#appointments" className="btn">
                Visit by appointment
              </Link>
              <Link href="/lookbook" className="link-line">
                Inside the house <IconArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--ivory" id="values">
        <div className="container">
          <div className="section-head section-head--center" data-reveal>
            <span className="eyebrow">What we stand for</span>
            <h2>
              Beautiful things,
              <br />
              made <em className="serif-italic">responsibly.</em>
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

      <section className="section quote-band">
        <div className="container">
          <blockquote data-reveal>
            A garment is not a season. It is a decade of mornings — and it should
            be made by someone whose name you could learn.
            <cite>Attracta O., Founder</cite>
          </blockquote>
        </div>
      </section>

      <section className="section number-band">
        <div className="container">
          <div className="number-band__grid" data-reveal>
            {NUMBERS.map((item) => (
              <div className="number-band__item" key={item.label}>
                <div className="number-band__value">{item.value}</div>
                <div className="number-band__label">{item.label}</div>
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
                src={aboutImages.material}
                alt="Fabric selection on the cutting table at Attracta Couture"
                loading="lazy"
              />
            </div>
          </div>
          <div data-reveal style={{ "--reveal-delay": "120ms" }}>
            <span className="eyebrow">Fabric, with a paper trail</span>
            <h2 className="split__title">
              Nothing hidden,
              <br />
              <em>nothing excessive.</em>
            </h2>
            <p className="split__copy">
              Every fabric we choose has a reason to be here. We favour
              breathable cottons, linens, wool and silk from named mills, with
              linings that feel considered against the skin.
            </p>
            <p className="split__copy">
              Patterns are drafted in-house. Offcuts are reused or recycled, and
              every piece can return to the atelier for alteration or repair.
              We do not use exotic skins, and we do not make garments we cannot
              be proud of.
            </p>
            <div className="stats">
              <div>
                <div className="stat__value">03</div>
                <div className="stat__label">Named mills</div>
              </div>
              <div>
                <div className="stat__value">60+</div>
                <div className="stat__label">Steps per garment</div>
              </div>
              <div>
                <div className="stat__value">Lifetime</div>
                <div className="stat__label">Alteration service</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-split">
        <div className="cta-split__media">
          <img
            src={aboutImages.studio}
            alt="A tailor working in the Attracta Couture studio, Abuja"
            loading="lazy"
          />
        </div>
        <div className="cta-split__body">
          <span className="eyebrow">Visit the atelier</span>
          <h2>
            By appointment,
            <br />
            <em>always.</em>
          </h2>
          <p>
            Sit with our fabric library, discuss a silhouette and have your
            measurements taken by hand. Appointments are available Monday to
            Saturday, in Abuja or by video anywhere in the world.
          </p>
          <div className="split__actions">
            <Link href="/contact#appointments" className="btn btn--dark">
              Book an appointment
            </Link>
            <Link href="/shop" className="link-line">
              Shop the collection <IconArrowRight />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
