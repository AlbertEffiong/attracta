import Link from "next/link";

const SHOP_LINKS = [
  { label: "Women's fashion", href: "/shop?q=Women" },
  { label: "Men's fashion", href: "/shop?q=Men" },
  { label: "The Bridal Room", href: "/shop?category=bridal" },
  { label: "Bespoke commissions", href: "/shop?category=bespoke" },
  { label: "All pieces", href: "/shop" }
];

const HOUSE_LINKS = [
  { label: "Our story", href: "/about" },
  { label: "The atelier", href: "/about#atelier" },
  { label: "Lookbook SS26", href: "/lookbook" },
  { label: "Our values", href: "/about#values" },
  { label: "Contact the house", href: "/contact" }
];

const CARE_LINKS = [
  { label: "Client care", href: "/contact" },
  { label: "Shipping & returns", href: "/contact#shipping" },
  { label: "Care & repair", href: "/contact#care" },
  { label: "Size guide", href: "/contact#sizing" },
  { label: "Bespoke appointments", href: "/contact#appointments" }
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <div className="footer__brand-name">ATTRACTA</div>
            <div className="footer__brand-sub">Couture · Abuja</div>
            <p className="footer__copy">
              Bespoke clothing, tailoring and ready-to-wear, made slowly in
              Abuja. Traceable fabrics, named makers, and garments designed to
              be kept for decades.
            </p>
            <p className="footer__address">
              18 Ahmadu Bello Way, Wuse II, Abuja, FCT
            </p>
            <div className="footer__socials">
              <a
                className="footer__social"
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                IG
              </a>
              <a
                className="footer__social"
                href="https://www.pinterest.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Pinterest"
              >
                PT
              </a>
              <a
                className="footer__social"
                href="https://www.tiktok.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
              >
                TT
              </a>
            </div>
          </div>

          <div className="footer__col">
            <h4>Shop</h4>
            <div className="footer__links">
              {SHOP_LINKS.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="footer__col">
            <h4>The House</h4>
            <div className="footer__links">
              {HOUSE_LINKS.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="footer__col">
            <h4>Client Care</h4>
            <div className="footer__links">
              {CARE_LINKS.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="footer__giant" aria-hidden="true">
          ATTRACTA
        </div>

        <div className="footer__bottom">
          <span>© 2026 Attracta Couture. All rights reserved.</span>
          <div className="footer__bottom-links">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Client care</Link>
          </div>
          <div className="footer__pay" aria-label="Accepted payments">
            <span>VISA</span>
            <span>MASTERCARD</span>
            <span>VERVE</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
