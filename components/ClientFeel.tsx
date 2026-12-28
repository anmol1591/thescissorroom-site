"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  clientVideos,
  gallery,
  googleReviewVideo,
  reviewHighlights,
  reviews,
  salon,
} from "@/lib/salon";
import { GalleryDialog } from "./GalleryDialog";
import { ArrowLeftIcon, ArrowRightIcon, ImagesIcon, PlayIcon } from "./Icons";
import { Reveal } from "./Reveal";

const DESKTOP_VIDEO_ROW = 3;
const DESKTOP_GALLERY_PREVIEW = 3;
const MOBILE_GALLERY_PREVIEW = 2;

function scrollTrack(track: HTMLDivElement | null, slideSelector: string, direction: number) {
  if (!track) return;
  const slide = track.querySelector<HTMLElement>(slideSelector);
  const amount = (slide?.offsetWidth ?? track.clientWidth) + 16;
  track.scrollBy({ left: direction * amount, behavior: "smooth" });
}

export function ClientFeel({
  rating = salon.rating,
  reviewCount = salon.reviewCount,
}: {
  rating?: number;
  reviewCount?: number;
}) {
  const [active, setActive] = useState<string | null>(null);
  const [reviewVideoOn, setReviewVideoOn] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [galleryExpanded, setGalleryExpanded] = useState(false);
  const reviewTrack = useRef<HTMLDivElement>(null);
  const videoTrack = useRef<HTMLDivElement>(null);
  const galleryRestTrack = useRef<HTMLDivElement>(null);
  const visibleGallery = gallery.slice(0, DESKTOP_GALLERY_PREVIEW);
  const restGallery = gallery.slice(MOBILE_GALLERY_PREVIEW);
  const videoCount = 1 + clientVideos.length;
  const videosUseDesktopSlider = videoCount > DESKTOP_VIDEO_ROW;

  function scrollReviews(direction: number) {
    scrollTrack(reviewTrack.current, ".review-slide", direction);
  }

  function scrollVideos(direction: number) {
    scrollTrack(videoTrack.current, ".video-slide", direction);
  }

  function scrollGalleryRest(direction: number) {
    scrollTrack(galleryRestTrack.current, ".gallery-rest-slide", direction);
  }

  function showMoreGallery() {
    if (window.matchMedia("(max-width: 767px)").matches) {
      setGalleryExpanded(true);
      return;
    }
    setGalleryIndex(DESKTOP_GALLERY_PREVIEW);
  }

  return (
    <section id="clients" className="section">
      <div className="shell">
        <Reveal>
          <p className="kicker">What clients feel</p>
          <h2 className="display mt-3 text-5xl md:text-6xl">The room, in their words.</h2>
          <p className="mt-4 max-w-2xl text-[var(--muted)]">
            {rating} from {reviewCount} Google reviews. Quotes below are from the public
            listing. Client videos, including a Google Maps review video, are in the section below.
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

        <div className="review-board mt-10">
          <div className="review-track" ref={reviewTrack} data-testid="review-track">
            {reviews.map((review) => (
              <article key={review.name} className="card review-slide h-full p-6">
                <p className="text-[var(--accent-2)]">★★★★★</p>
                <p className="mt-4 text-lg leading-relaxed">“{review.quote}”</p>
                <p className="mt-5 font-semibold">{review.name}</p>
                <p className="text-sm text-[var(--muted)]">{review.meta}</p>
              </article>
            ))}
          </div>
          <div className="review-slider-nav">
            <button type="button" className="btn btn-ghost" onClick={() => scrollReviews(-1)} aria-label="Previous review">
              <ArrowLeftIcon />
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => scrollReviews(1)} aria-label="Next review">
              <ArrowRightIcon />
            </button>
          </div>
        </div>

        <div
          className={`mt-12${videosUseDesktopSlider ? " video-board-slider" : ""}`}
          data-testid="client-videos"
          data-video-count={videoCount}
          data-desktop-slider={videosUseDesktopSlider ? "true" : "false"}
        >
          <Reveal>
            <p className="kicker">Client videos</p>
            <h3 className="display mt-3 text-4xl">Hear from the chair.</h3>
          </Reveal>
          <div className="video-track mt-6" ref={videoTrack} data-testid="video-track">
            <Reveal className="video-slide">
              <article className="card overflow-hidden" data-testid="google-review-video">
                {reviewVideoOn ? (
                  <video
                    className="review-video"
                    src={googleReviewVideo.src}
                    poster={googleReviewVideo.poster}
                    controls
                    autoPlay
                    playsInline
                  />
                ) : (
                  <button
                    type="button"
                    className="review-video-play"
                    data-testid="video-thumb"
                    onClick={() => setReviewVideoOn(true)}
                  >
                    <Image
                      src={googleReviewVideo.poster}
                      alt={googleReviewVideo.title}
                      fill
                      sizes="(max-width: 767px) 86vw, 30vw"
                      className="object-cover object-[center_28%]"
                    />
                    <span className="absolute inset-0 grid place-items-center bg-black/35 text-white">
                      <span className="inline-flex items-center gap-2">
                        <PlayIcon />
                        Play review video
                      </span>
                    </span>
                  </button>
                )}
                <div className="p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">Google review video</p>
                  <h3 className="mt-2 text-lg font-semibold">{googleReviewVideo.title}</h3>
                  <p className="text-sm text-[var(--muted)]">{googleReviewVideo.meta}</p>
                </div>
              </article>
            </Reveal>
            {clientVideos.map((video) => (
              <Reveal key={video.id} className="video-slide">
                <article className="card overflow-hidden" data-testid="client-video-card">
                  {active === video.id ? (
                    <iframe
                      className="client-video-player"
                      src={`https://www.youtube.com/embed/${video.id}?autoplay=1`}
                      title={video.title}
                      allow="autoplay; encrypted-media"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      className="client-video-thumb"
                      data-testid="video-thumb"
                      onClick={() => setActive(video.id)}
                    >
                      <Image
                        src={video.poster}
                        alt={video.title}
                        fill
                        sizes="(max-width: 767px) 86vw, 30vw"
                        className="object-cover"
                      />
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
          <div className="video-slider-nav" data-testid="video-slider-nav">
            <button type="button" className="btn btn-ghost" onClick={() => scrollVideos(-1)} aria-label="Previous video">
              <ArrowLeftIcon />
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => scrollVideos(1)} aria-label="Next video">
              <ArrowRightIcon />
            </button>
          </div>
        </div>

        <div className="mt-12">
          <Reveal>
            <p className="kicker">Gallery</p>
            <h3 className="display mt-3 text-4xl">Open a photo.</h3>
          </Reveal>
          <div className="gallery-preview mt-6" data-testid="gallery-preview">
            {visibleGallery.map((item, index) => (
              <Reveal key={item.src} delay={index * 40} className="gallery-preview-item">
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
          {galleryExpanded && restGallery.length > 0 && (
            <div className="gallery-rest mt-6" data-testid="gallery-rest">
              <div className="gallery-rest-track" ref={galleryRestTrack} data-testid="gallery-rest-track">
                {restGallery.map((item, index) => {
                  const galleryItemIndex = index + MOBILE_GALLERY_PREVIEW;
                  return (
                    <button
                      key={item.src}
                      type="button"
                      className="gallery-thumb gallery-rest-slide"
                      onClick={() => setGalleryIndex(galleryItemIndex)}
                      data-testid="gallery-rest-thumb"
                    >
                      <span className="relative block aspect-[3/4] overflow-hidden rounded-2xl">
                        <Image src={item.src} alt={item.alt} fill className="object-cover" />
                      </span>
                      <span className="mt-2 block text-left text-xs text-[var(--muted)]">{item.caption}</span>
                    </button>
                  );
                })}
              </div>
              <div className="gallery-rest-nav">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => scrollGalleryRest(-1)}
                  aria-label="Previous gallery photo"
                >
                  <ArrowLeftIcon />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => scrollGalleryRest(1)}
                  aria-label="Next gallery photo"
                >
                  <ArrowRightIcon />
                </button>
              </div>
            </div>
          )}
          {gallery.length > MOBILE_GALLERY_PREVIEW && (
            <button
              type="button"
              className={`btn btn-primary mt-6${galleryExpanded ? " gallery-more-expanded" : ""}`}
              onClick={showMoreGallery}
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
