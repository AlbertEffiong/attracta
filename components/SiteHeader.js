"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { business } from "@/lib/business";
import { IconArrowRight, IconBag, IconClose, IconSearch } from "./Icons";

const NAV = [
  { label: "Shop", href: "/shop" },
  { label: "Lookbook", href: "/lookbook" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Orders", href: "/orders" }
];

const POPULAR = ["Dresses", "Tailoring", "Bridal", "Ready-to-wear", "Bespoke"];

function isActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function AnnouncementGroup({ hidden }) {
  return (
    <div className="announce__group" aria-hidden={hidden ? "true" : undefined}>
      <span>Complimentary shipping on orders over ₦500,000</span>
      <span className="announce__dot" aria-hidden="true">
        ✦
      </span>
      <span>The Atelier Collection — now available to commission</span>
      <span className="announce__dot" aria-hidden="true">
        ✦
      </span>
      <span>Bespoke and ready-to-wear, made in Abuja</span>
      <span className="announce__dot" aria-hidden="true">
        ✦
      </span>
    </div>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { count, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchInput = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = window.setTimeout(() => searchInput.current?.focus(), 150);
    return () => window.clearTimeout(timer);
  }, [searchOpen]);

  const submitSearch = (event) => {
    event.preventDefault();
    const term = query.trim();
    setSearchOpen(false);
    setQuery("");
    router.push(term ? `/shop?q=${encodeURIComponent(term)}` : "/shop");
  };

  return (
    <>
      <div className="announce">
        <div className="announce__track">
          <AnnouncementGroup />
          <AnnouncementGroup hidden />
        </div>
      </div>

      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="container header__inner">
          <div style={{ display: "flex", alignItems: "center" }}>
            <button
              type="button"
              className={`mobile-toggle${menuOpen ? " is-open" : ""}`}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
              <span />
              <span />
            </button>
            <nav className="nav-main" aria-label="Primary">
              {NAV.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link${
                    isActive(pathname, link.href) ? " is-active" : ""
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link href="/" className="brand" aria-label="Attracta Couture home">
            <span className="brand__name">ATTRACTA</span>
            <span className="brand__sub">COUTURE</span>
          </Link>

          <div className="header__actions">
            <button
              type="button"
              className="icon-btn icon-btn--desktop"
              onClick={() => setSearchOpen(true)}
              aria-label="Search the collection"
            >
              <IconSearch />
            </button>
            <Link
              href="/about"
              className="header__bag-label link-line icon-btn--desktop"
            >
              The Atelier
            </Link>
            <button
              type="button"
              className="icon-btn"
              onClick={openCart}
              aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
            >
              <IconBag />
              {count > 0 ? (
                <span className="cart-badge" aria-hidden="true">
                  {count}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-menu${menuOpen ? " is-open" : ""}`}
        id="mobile-menu"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="container mobile-menu__top">
          <Link
            href="/"
            className="brand"
            onClick={() => setMenuOpen(false)}
            aria-label="Attracta Couture home"
          >
            <span className="brand__name">ATTRACTA</span>
            <span className="brand__sub">COUTURE</span>
          </Link>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <IconClose />
          </button>
        </div>
        <div className="container mobile-menu__inner">
          <nav className="mobile-nav" aria-label="Mobile">
            {NAV.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                style={{
                  transitionDelay: menuOpen ? `${140 + index * 65}ms` : "0ms"
                }}
              >
                <span className="mobile-nav__index">0{index + 1}</span>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mobile-menu__meta">
            <div>
              Abuja Atelier
              <br />
              {business.addressLines[0]}
            </div>
            <div>
              <a href={`mailto:${business.email}`}>{business.email}</a>
              <br />
              <a href={business.phoneHref}>{business.phoneDisplay}</a>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`search-overlay${searchOpen ? " is-open" : ""}`}
        aria-hidden={!searchOpen}
        inert={!searchOpen}
      >
        <div className="container search-overlay__inner">
          <div className="search-overlay__top">
            <span className="eyebrow">Search the house</span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
            >
              <IconClose />
            </button>
          </div>
          <form className="search-form" onSubmit={submitSearch} role="search">
            <label className="sr-only" htmlFor="site-search">
              Search products
            </label>
            <input
              id="site-search"
              ref={searchInput}
              type="search"
              placeholder="Try “Aurelia”, “bridal”, “tailoring”…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
            />
            <button
              type="submit"
              className="search-submit"
              aria-label="Submit search"
            >
              <IconSearch />
            </button>
          </form>
          <div className="search-suggest">
            <div>
              <h3>Popular searches</h3>
              <div className="search-tags">
                {POPULAR.map((tag) => (
                  <Link
                    key={tag}
                    href={`/shop?q=${encodeURIComponent(tag)}`}
                    className="search-tag"
                    onClick={() => setSearchOpen(false)}
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h3>Explore</h3>
              <div className="search-links">
                <Link href="/shop" onClick={() => setSearchOpen(false)}>
                  The collection <IconArrowRight />
                </Link>
                <Link href="/lookbook" onClick={() => setSearchOpen(false)}>
                  Lookbook SS26 <IconArrowRight />
                </Link>
                <Link href="/about" onClick={() => setSearchOpen(false)}>
                  Our story <IconArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
