"use client";

import Image from "next/image";
import { useEffect, useRef, type PointerEvent } from "react";
import { gallery } from "@/lib/salon";
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from "./Icons";

type GalleryDialogProps = {
  index: number;
  onClose: () => void;
  onIndex: (index: number) => void;
};

function slotFor(offset: number) {
  if (offset === 0) return "is-front";
  if (offset === 1) return "is-stack-1";
  if (offset === 2) return "is-stack-2";
  if (offset === 3) return "is-stack-3";
  if (offset === -1) return "is-prev";
  return "is-away";
}

export function GalleryDialog({ index, onClose, onIndex }: GalleryDialogProps) {
  const total = gallery.length;
  const current = gallery[index];
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  function go(direction: number) {
    onIndex((index + direction + total) % total);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    swipeStart.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    go(dx < 0 ? 1 : -1);
  }

  function onPointerCancel() {
    swipeStart.current = null;
  }

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onIndex((index + 1) % total);
      if (event.key === "ArrowLeft") onIndex((index - 1 + total) % total);
    }

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [index, onClose, onIndex, total]);

  return (
    <div className="gallery-dialog" role="dialog" aria-modal="true" aria-label="Salon gallery" data-testid="gallery-dialog">
      <button type="button" className="gallery-backdrop" aria-label="Close gallery" onClick={onClose} />
      <div className="gallery-stage">
        <button type="button" className="gallery-close" onClick={onClose} aria-label="Close gallery">
          <CloseIcon />
          Close
        </button>
        <button
          type="button"
          className="gallery-arrow gallery-arrow-prev"
          aria-label="Previous photo"
          onClick={() => go(-1)}
        >
          <ArrowLeftIcon />
        </button>
        <div
          className="gallery-deck"
          data-testid="gallery-deck"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
        >
          {gallery.map((item, itemIndex) => {
            let offset = itemIndex - index;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;
            return (
              <figure key={item.src} className={`gallery-card ${slotFor(offset)}`}>
                <Image src={item.src} alt={item.alt} fill className="object-cover" sizes="(max-width: 700px) 78vw, 420px" />
              </figure>
            );
          })}
        </div>
        <button
          type="button"
          className="gallery-arrow gallery-arrow-next"
          aria-label="Next photo"
          onClick={() => go(1)}
        >
          <ArrowRightIcon />
        </button>
        <p className="gallery-caption">
          {current.caption}
          <span>
            {index + 1} / {total}
          </span>
        </p>
      </div>
    </div>
  );
}
