"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { campaignSlides } from "@/lib/products";
import { IconArrowLeft, IconArrowRight } from "./Icons";

export default function CampaignCarousel({ slides = campaignSlides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = slides.length;

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % total);
    }, 6800);
    return () => window.clearInterval(timer);
  }, [paused, total]);

  const goTo = (next) => setIndex((next + total) % total);

  return (
    <section
      className="campaign"
      aria-label="Seasonal campaigns"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="campaign__viewport">
        {slides.map((slide, slideIndex) => (
          <div
            key={slide.title}
            className={`campaign__slide${
              slideIndex === index ? " is-active" : ""
            }`}
            aria-hidden={slideIndex !== index}
          >
            <div className="campaign__media">
              <img
                src={slide.image}
                alt={slide.eyebrow}
                loading={slideIndex === 0 ? "eager" : "lazy"}
              />
            </div>
            <div className="campaign__body">
              <span className="eyebrow eyebrow--light campaign__eyebrow">
                {slide.eyebrow}
              </span>
              <h2 className="campaign__title">{slide.title}</h2>
              <p className="campaign__copy">{slide.copy}</p>
              <Link className="btn btn--light" href={slide.href}>
                {slide.cta}
                <IconArrowRight className="btn__arrow" />
              </Link>
            </div>
          </div>
        ))}
        <span className="campaign__count" aria-hidden="true">
          0{index + 1} / 0{total}
        </span>
      </div>

      <div className="campaign__controls">
        <div className="campaign__dots" role="tablist" aria-label="Campaigns">
          {slides.map((slide, dotIndex) => (
            <button
              key={slide.eyebrow}
              type="button"
              role="tab"
              aria-selected={dotIndex === index}
              aria-label={`Go to ${slide.eyebrow}`}
              className={`campaign__dot${
                dotIndex === index ? " is-active" : ""
              }`}
              onClick={() => setIndex(dotIndex)}
            />
          ))}
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            type="button"
            className="campaign__arrow"
            onClick={() => goTo(index - 1)}
            aria-label="Previous campaign"
          >
            <IconArrowLeft />
          </button>
          <button
            type="button"
            className="campaign__arrow"
            onClick={() => goTo(index + 1)}
            aria-label="Next campaign"
          >
            <IconArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
