"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { catalogPdf, serviceCategories } from "@/lib/salon";
import { ArrowLeftIcon, ArrowRightIcon, CatalogIcon } from "./Icons";
import { useVisibleTrackHeight } from "./useVisibleTrackHeight";

function perViewFor(width: number) {
  if (width >= 1024) return 3;
  if (width >= 768) return 2;
  return 1;
}

export function CatalogSlider() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(3);
  const maxIndex = Math.max(0, serviceCategories.length - perView);
  useVisibleTrackHeight(trackRef, index, perView);

  useEffect(() => {
    function update() {
      setPerView(perViewFor(window.innerWidth));
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    setIndex((current) => Math.min(current, maxIndex));
  }, [maxIndex]);

  function scrollTo(next: number) {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.min(maxIndex, Math.max(0, next));
    const slide = track.children[clamped] as HTMLElement | undefined;
    if (!slide) return;
    const left = slide.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
    track.scrollTo({ left, behavior: "smooth" });
    setIndex(clamped);
  }

  function onScroll() {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.children) as HTMLElement[];
    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;
    slides.forEach((slide, slideIndex) => {
      const distance = Math.abs(slide.offsetLeft - track.offsetLeft - track.scrollLeft);
      if (distance < best) {
        best = distance;
        nearest = slideIndex;
      }
    });
    setIndex(Math.min(nearest, maxIndex));
  }

  return (
    <div className="presentation-slider mt-10" data-testid="catalog-slider" data-per-view={perView}>
      <div className="presentation-slider-bar">
        <p className="text-sm text-[var(--muted)]">
          {index + 1}–{Math.min(index + perView, serviceCategories.length)} of {serviceCategories.length}
        </p>
        <div className="presentation-slider-controls">
          <button
            type="button"
            className="presentation-slider-btn"
            aria-label="Previous catalog service"
            data-testid="catalog-prev"
            disabled={index <= 0}
            onClick={() => scrollTo(index - 1)}
          >
            <ArrowLeftIcon />
          </button>
          <button
            type="button"
            className="presentation-slider-btn"
            aria-label="Next catalog service"
            data-testid="catalog-next"
            disabled={index >= maxIndex}
            onClick={() => scrollTo(index + 1)}
          >
            <ArrowRightIcon />
          </button>
        </div>
      </div>
      <div
        ref={trackRef}
        className="presentation-track"
        tabIndex={0}
        role="region"
        aria-label="Salon catalog services"
        onScroll={onScroll}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            scrollTo(index + 1);
          }
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            scrollTo(index - 1);
          }
        }}
      >
        {serviceCategories.map((category) => (
          <article key={category.name} className="presentation-card presentation-slide catalog-slide">
            <div className="presentation-card-media">
              <Image
                src={category.image}
                alt={category.imageAlt}
                fill
                sizes="(max-width: 767px) 86vw, (max-width: 1023px) 44vw, 24rem"
              />
            </div>
            <div className="presentation-card-copy slider-card-copy">
              <p className="slider-kicker slider-kicker-gold">Salon catalog</p>
              <h3 className="display slider-title">{category.name}</h3>
              <p className="slider-detail">{category.detail}</p>
              <ul className="catalog-items">
                {category.items.map((item) => (
                  <li key={item.bookingName}>{item.name}</li>
                ))}
              </ul>
              <a
                className="btn btn-primary catalog-open"
                href={catalogPdf}
                target="_blank"
                rel="noreferrer"
                data-testid="open-catalog-card"
              >
                <CatalogIcon />
                Open catalogue
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
