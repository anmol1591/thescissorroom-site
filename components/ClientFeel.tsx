"use client";

import Image from "next/image";
import { useState } from "react";
import {
  clientVideos,
  gallery,
  reviewHighlights,
  reviews,
  salon,
} from "@/lib/salon";
import { GalleryDialog } from "./GalleryDialog";
import { ImagesIcon, PlayIcon } from "./Icons";
import { Reveal } from "./Reveal";

export function ClientFeel({
  rating = salon.rating,
  reviewCount = salon.reviewCount,
}: {
  rating?: number;
  reviewCount?: number;
}) {
  const [active, setActive] = useState<string | null>(null);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const visibleGallery = gallery.slice(0, 3);

  return (
    <section id="clients" className="section">
      <div className="shell">
        <Reveal>
          <p className="kicker">What clients feel</p>
          <h2 className="display mt-3 text-5xl md:text-6xl">The room, in their words.</h2>
          <p className="mt-4 max-w-2xl text-[var(--muted)]">
            {rating} from {reviewCount} Google reviews. Quotes below are from the public
            listing. Client videos come from the salon’s YouTube channel, which Google search links
            to this business.
          </p>
        </Reveal>

        <div className="mt-8 overflow-hidden">
          <div className="marquee">
            {[...reviewHighlights, ...reviewHighlights].map((line, index) => (
              <span
                key={line + index}
                className="rounded-full border px-4 py-2 text-sm"
                style={{ borderColor: "var(--line)" }}
              >
                {line}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {reviews.map((review, index) => (
            <Reveal key={review.name} delay={index * 70}>
              <article className="card h-full p-6">
                <p className="text-[var(--accent-2)]">★★★★★</p>
                <p className="mt-4 text-lg leading-relaxed">“{review.quote}”</p>
                <p className="mt-5 font-semibold">{review.name}</p>
                <p className="text-sm text-[var(--muted)]">{review.meta}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {clientVideos.map((video) => (
            <Reveal key={video.id}>
              <article className="card overflow-hidden">
                {active === video.id ? (
                  <iframe
                    className="aspect-video w-full"
                    src={`https://www.youtube.com/embed/${video.id}?autoplay=1`}
                    title={video.title}
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    className="relative block aspect-video w-full"
                    onClick={() => setActive(video.id)}
                  >
                    <Image src={video.poster} alt={video.title} fill className="object-cover" />
                    <span className="absolute inset-0 grid place-items-center bg-black/35 text-white">
                      <span className="inline-flex items-center gap-2">
                        <PlayIcon />
                        Play client video
                      </span>
                    </span>
                  </button>
                )}
                <div className="p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">YouTube · client video</p>
                  <h3 className="mt-2 text-lg font-semibold">{video.title}</h3>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-12">
          <Reveal>
            <p className="kicker">Gallery</p>
            <h3 className="display mt-3 text-4xl">Open a photo.</h3>
          </Reveal>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
            {visibleGallery.map((item, index) => (
              <Reveal key={item.src} delay={index * 40}>
                <button
                  type="button"
                  className="gallery-thumb"
                  onClick={() => setGalleryIndex(index)}
                  data-testid="gallery-thumb"
                >
                  <span className="relative block aspect-[3/4] overflow-hidden rounded-2xl">
                    <Image src={item.src} alt={item.alt} fill className="object-cover" />
                  </span>
                  <span className="mt-2 block text-left text-xs text-[var(--muted)]">{item.caption}</span>
                </button>
              </Reveal>
            ))}
          </div>
          {gallery.length > 3 && (
            <button
              type="button"
              className="btn btn-primary mt-6"
              onClick={() => setGalleryIndex(3)}
              data-testid="gallery-more"
            >
              <ImagesIcon />
              Show more
            </button>
          )}
        </div>
      </div>
      {galleryIndex !== null && (
        <GalleryDialog
          index={galleryIndex}
          onClose={() => setGalleryIndex(null)}
          onIndex={setGalleryIndex}
        />
      )}
    </section>
  );
}
