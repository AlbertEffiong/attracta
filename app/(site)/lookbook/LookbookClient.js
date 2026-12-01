"use client";

import { useCallback, useEffect, useState } from "react";
import { lookbook } from "@/lib/products";
import { IconArrowLeft, IconArrowRight, IconClose } from "@/components/Icons";

export default function LookbookClient() {
  const [activeIndex, setActiveIndex] = useState(null);

  const close = useCallback(() => setActiveIndex(null), []);
  const move = useCallback((direction) => {
    setActiveIndex((current) => {
      if (current === null) return current;
      return (current + direction + lookbook.length) % lookbook.length;
    });
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, close, move]);

  const active = activeIndex === null ? null : lookbook[activeIndex];

  return (
    <>
      <div className="lookbook-grid">
        {lookbook.map((look, index) => (
          <button
            key={look.id}
            type="button"
            className={`lookbook-item lookbook-item--${look.size}`}
            onClick={() => setActiveIndex(index)}
            aria-label={`Open ${look.title} from the lookbook`}
            data-reveal
            style={{ "--reveal-delay": `${(index % 3) * 80}ms` }}
          >
            <img src={look.image} alt={look.title} loading="lazy" />
            <span className="lookbook-item__caption">
              <span>
                <span className="lookbook-item__season">{look.season}</span>
                <span className="lookbook-item__title">{look.title}</span>
              </span>
              <span aria-hidden="true">↗</span>
            </span>
          </button>
        ))}
      </div>

      {active ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${active.title} — lookbook image`}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <button
            type="button"
            className="lightbox__close"
            onClick={close}
            aria-label="Close lookbook"
          >
            <IconClose />
          </button>
          <button
            type="button"
            className="lightbox__nav lightbox__nav--prev"
            onClick={() => move(-1)}
            aria-label="Previous image"
          >
            <IconArrowLeft />
          </button>
          <figure className="lightbox__figure">
            <img className="lightbox__img" src={active.image} alt={active.title} />
            <figcaption className="lightbox__caption">
              <div>
                <div className="lightbox__title">{active.title}</div>
                <div className="lightbox__meta">
                  {active.season} — {active.note}
                </div>
              </div>
              <div className="lightbox__meta">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(lookbook.length).padStart(2, "0")}
              </div>
            </figcaption>
          </figure>
          <button
            type="button"
            className="lightbox__nav lightbox__nav--next"
            onClick={() => move(1)}
            aria-label="Next image"
          >
            <IconArrowRight />
          </button>
        </div>
      ) : null}
    </>
  );
}
