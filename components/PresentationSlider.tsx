"use client";

import { useEffect, useRef, useState } from "react";
import { presentationServices } from "@/lib/presentation";
import { ArrowLeftIcon, ArrowRightIcon } from "./Icons";

function perViewFor(width: number) {
  if (width >= 1024) return 3;
  if (width >= 768) return 2;
  return 1;
}

export function PresentationSlider() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(3);
  const maxIndex = Math.max(0, presentationServices.length - perView);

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
    <div className="presentation-slider mt-16" data-testid="presentation-slider" data-per-view={perView}>
      <div className="presentation-slider-bar">
        <p className="text-sm text-[var(--muted)]">
          {index + 1}–{Math.min(index + perView, presentationServices.length)} of {presentationServices.length}
        </p>
        <div className="presentation-slider-controls">
          <button
            type="button"
            className="presentation-slider-btn"
            aria-label="Previous aesthetics service"
            data-testid="presentation-prev"
            disabled={index <= 0}
            onClick={() => scrollTo(index - 1)}
          >
            <ArrowLeftIcon />
          </button>
          <button
            type="button"
            className="presentation-slider-btn"
            aria-label="Next aesthetics service"
            data-testid="presentation-next"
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
        aria-label="Aesthetics and PMU services"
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
        {presentationServices.map((service) => (
          <article key={service.name} className="card presentation-card presentation-slide overflow-hidden">
            <img src={service.image} alt={service.name} />
            <div className="p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent-2)]">Newly added</p>
              <h3 className="display mt-3 text-3xl">{service.name}</h3>
              <p className="mt-3 text-[var(--muted)]">{service.detail}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
