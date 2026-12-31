"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  clientVideos,
  gallery,
  googleReviewVideo,
  reviewHighlights,
  reviews,
} from "@/lib/salon";
import { GalleryDialog } from "./GalleryDialog";
import { ArrowLeftIcon, ArrowRightIcon, ImagesIcon, ReviewPauseIcon, ReviewPlayIcon } from "./Icons";
import { Reveal } from "./Reveal";

const DESKTOP_VIDEO_ROW = 3;
const DESKTOP_GALLERY_PREVIEW = 3;
const MOBILE_GALLERY_PREVIEW = 2;

function scrollTrack(
  track: HTMLDivElement | null,
  slideSelector: string,
  direction: number,
  behavior: ScrollBehavior = "smooth",
) {
  if (!track) return;
  const slide = track.querySelector<HTMLElement>(slideSelector);
  const amount = (slide?.offsetWidth ?? track.clientWidth) + 16;
  track.scrollBy({ left: direction * amount, behavior });
}

export function ClientFeel() {
  const [active, setActive] = useState<string | null>(null);
  const [reviewVideoOn, setReviewVideoOn] = useState(false);
  const [reviewPaused, setReviewPaused] = useState(true);
  const [youtubePaused, setYoutubePaused] = useState(false);
  const [youtubeStarted, setYoutubeStarted] = useState(false);
  const youtubeStartedRef = useRef(false);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const reviewTrack = useRef<HTMLDivElement>(null);
  const videoTrack = useRef<HTMLDivElement>(null);
  const reviewVideoRef = useRef<HTMLVideoElement>(null);
  const youtubeRef = useRef<HTMLIFrameElement>(null);
  const visibleGallery = gallery.slice(0, DESKTOP_GALLERY_PREVIEW);
  const videoCount = 1 + clientVideos.length;
  const videosUseDesktopSlider = videoCount > DESKTOP_VIDEO_ROW;

  useEffect(() => {
    const video = reviewVideoRef.current;
    if (!video) return;
    video.playsInline = true;
    video.setAttribute("playsinline", "true");
    video.setAttribute("webkit-playsinline", "true");
    video.controls = false;
  }, []);

  function scrollReviews(direction: number) {
    scrollTrack(reviewTrack.current, ".review-slide", direction);
  }

  function scrollVideos(direction: number) {
    const instant = window.matchMedia("(max-width: 767px)").matches;
    scrollTrack(videoTrack.current, ".video-slide", direction, instant ? "auto" : "smooth");
  }

  function commandYoutube(func: "playVideo" | "pauseVideo") {
    youtubeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args: [] }),
      "https://www.youtube-nocookie.com",
    );
  }

  function pauseReviewVideo() {
    const video = reviewVideoRef.current;
    if (!video) return;
    video.pause();
    setReviewPaused(true);
  }

  function playReviewVideo() {
    const video = reviewVideoRef.current;
    setActive(null);
    setYoutubePaused(false);
    setReviewVideoOn(true);
    setReviewPaused(false);
    if (!video) return;
    video.playsInline = true;
    video.setAttribute("playsinline", "true");
    video.setAttribute("webkit-playsinline", "true");
    const attempt = video.play();
    if (attempt) void attempt.catch(() => setReviewPaused(true));
  }

  function playClientVideo(id: string) {
    pauseReviewVideo();
    setReviewVideoOn(false);
    setYoutubePaused(false);
    setYoutubeStarted(false);
    youtubeStartedRef.current = false;
    setActive(id);
  }

  function toggleReviewVideo() {
    const video = reviewVideoRef.current;
    if (!video) return;
    if (video.paused) playReviewVideo();
    else pauseReviewVideo();
  }

  function toggleClientVideo() {
    if (!active) return;
    if (youtubePaused) {
      commandYoutube("playVideo");
      setYoutubePaused(false);
    } else {
      commandYoutube("pauseVideo");
      setYoutubePaused(true);
    }
  }

  useEffect(() => {
    if (!active) return;

    function readState(data: unknown): number | null {
      if (!data || typeof data !== "object") return null;
      const payload = data as { event?: string; info?: number | { playerState?: number } };
      if (payload.event === "onStateChange" && typeof payload.info === "number") return payload.info;
      if (payload.info && typeof payload.info === "object" && typeof payload.info.playerState === "number") {
        return payload.info.playerState;
      }
      return null;
    }

    function onMessage(event: MessageEvent) {
      if (event.origin !== "https://www.youtube-nocookie.com" && event.origin !== "https://www.youtube.com") return;
      let data: unknown = event.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (data && typeof data === "object" && (data as { event?: string }).event === "onError") {
        youtubeStartedRef.current = false;
        setYoutubeStarted(false);
        return;
      }
      const state = readState(data);
      if (state === 1) {
        youtubeStartedRef.current = true;
        setYoutubeStarted(true);
        setYoutubePaused(false);
      }
      if (state === 2) setYoutubePaused(true);
    }

    function listen() {
      youtubeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
        "https://www.youtube-nocookie.com",
      );
      commandYoutube("playVideo");
    }

    window.addEventListener("message", onMessage);
    const iframe = youtubeRef.current;
    iframe?.addEventListener("load", listen);
    listen();
    const retry = window.setInterval(listen, 700);
    const stopRetry = window.setTimeout(() => window.clearInterval(retry), 6000);
    const giveUp = window.setTimeout(() => {
      if (!youtubeStartedRef.current) {
        setActive(null);
        setYoutubeStarted(false);
      }
    }, 7000);

    return () => {
      window.removeEventListener("message", onMessage);
      iframe?.removeEventListener("load", listen);
      window.clearInterval(retry);
      window.clearTimeout(stopRetry);
      window.clearTimeout(giveUp);
    };
  }, [active]);

  function showMoreGallery() {
    const previewCount = window.matchMedia("(max-width: 767px)").matches
      ? MOBILE_GALLERY_PREVIEW
      : DESKTOP_GALLERY_PREVIEW;
    setGalleryIndex(previewCount);
  }

  return (
    <section id="clients" className="section">
      <div className="shell">
        <Reveal>
          <p className="kicker">What clients feel</p>
          <h2 className="display mt-3 text-5xl md:text-6xl">The room, in their words.</h2>
          <p className="mt-4 max-w-2xl text-[var(--muted)]">
            Quotes below are from the public listing. Client videos, including a Google Maps
            review video, are in the section below.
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
                <div className="review-video-frame">
                  <video
                    ref={reviewVideoRef}
                    className="review-video"
                    src={googleReviewVideo.src}
                    playsInline
                    preload="none"
                    controls={false}
                    onPlay={() => {
                      setReviewVideoOn(true);
                      setReviewPaused(false);
                    }}
                    onPause={() => setReviewPaused(true)}
                    onEnded={() => {
                      setReviewVideoOn(false);
                      setReviewPaused(true);
                    }}
                  />
                  {!reviewVideoOn && (
                    <button
                      type="button"
                      className="review-video-play"
                      data-testid="video-thumb"
                      onClick={playReviewVideo}
                    >
                      <Image
                        src={googleReviewVideo.poster}
                        alt={googleReviewVideo.title}
                        fill
                        sizes="(max-width: 767px) 86vw, 24rem"
                        className="object-cover object-[center_28%]"
                      />
                      <span className="review-video-badge" aria-hidden="true">
                        <ReviewPlayIcon />
                      </span>
                      <span className="sr-only">Play review video</span>
                    </button>
                  )}
                  {reviewVideoOn && (
                    <button
                      type="button"
                      className="review-video-control"
                      data-testid="review-video-toggle"
                      aria-label={reviewPaused ? "Play review video" : "Pause review video"}
                      onClick={toggleReviewVideo}
                    >
                      {reviewPaused ? <ReviewPlayIcon /> : <ReviewPauseIcon />}
                    </button>
                  )}
                </div>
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
                    <div className="client-video-frame">
                      <iframe
                        ref={youtubeRef}
                        className={`client-video-player${youtubeStarted ? "" : " is-waiting"}`}
                        src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&controls=0&modestbranding=1&rel=0&playsinline=1&disablekb=1&fs=0&iv_load_policy=3&enablejsapi=1&origin=${typeof window === "undefined" ? "" : window.location.origin}`}
                        title={video.title}
                        allow="autoplay; encrypted-media"
                      />
                      {!youtubeStarted && (
                        <button
                          type="button"
                          className="client-video-thumb review-video-play"
                          data-testid="video-thumb"
                          onClick={() => playClientVideo(video.id)}
                        >
                          <Image
                            src={video.poster}
                            alt={video.title}
                            fill
                            sizes="(max-width: 767px) 86vw, 24rem"
                            className="object-cover"
                          />
                          <span className="review-video-badge" aria-hidden="true">
                            <ReviewPlayIcon />
                          </span>
                          <span className="sr-only">Play client video</span>
                        </button>
                      )}
                      {youtubeStarted && (
                        <button
                          type="button"
                          className="review-video-control"
                          data-testid="client-video-toggle"
                          aria-label={youtubePaused ? "Play client video" : "Pause client video"}
                          onClick={toggleClientVideo}
                        >
                          {youtubePaused ? <ReviewPlayIcon /> : <ReviewPauseIcon />}
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="client-video-thumb"
                      data-testid="video-thumb"
                      onClick={() => playClientVideo(video.id)}
                    >
                      <Image
                        src={video.poster}
                        alt={video.title}
                        fill
                        sizes="(max-width: 767px) 86vw, 24rem"
                        className="object-cover"
                      />
                      <span className="review-video-badge" aria-hidden="true">
                        <ReviewPlayIcon />
                      </span>
                      <span className="sr-only">Play client video</span>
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
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 767px) 46vw, 24rem"
                      className="object-cover"
                    />
                  </span>
                  <span className="mt-2 block text-left text-xs text-[var(--muted)]">{item.caption}</span>
                </button>
              </Reveal>
            ))}
          </div>
          {gallery.length > MOBILE_GALLERY_PREVIEW && (
            <button
              type="button"
              className="btn btn-primary mt-6"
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
