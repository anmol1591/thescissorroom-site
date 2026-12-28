"use client";

import { useLayoutEffect, type RefObject } from "react";

export function useVisibleTrackHeight(
  trackRef: RefObject<HTMLDivElement | null>,
  index: number,
  perView: number,
) {
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const update = () => {
      const slides = Array.from(track.children) as HTMLElement[];
      if (!slides.length) return;

      const trackRect = track.getBoundingClientRect();
      let max = 0;
      for (const slide of slides) {
        const rect = slide.getBoundingClientRect();
        const overlaps = rect.right > trackRect.left + 2 && rect.left < trackRect.right - 2;
        if (overlaps) max = Math.max(max, slide.offsetHeight);
      }

      if (max <= 0) {
        const visible = slides.slice(index, Math.min(slides.length, index + perView));
        max = Math.max(0, ...visible.map((slide) => slide.offsetHeight));
      }

      const styles = getComputedStyle(track);
      const padding = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
      const next = `${Math.ceil(max + padding)}px`;
      if (track.style.height !== next) track.style.height = next;
    };

    update();
    const observer = new ResizeObserver(update);
    Array.from(track.children).forEach((child) => observer.observe(child));
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      track.style.height = "";
    };
  }, [trackRef, index, perView]);
}
