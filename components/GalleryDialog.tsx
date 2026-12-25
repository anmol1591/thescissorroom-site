"use client";

import Image from "next/image";
import { useEffect } from "react";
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
          onClick={() => onIndex((index - 1 + total) % total)}
        >
          <ArrowLeftIcon />
        </button>
        <div className="gallery-deck">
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
          onClick={() => onIndex((index + 1) % total)}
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
