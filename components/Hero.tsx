"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { salon } from "@/lib/salon";
import { CalendarIcon, ChatIcon, PlayIcon } from "./Icons";
import { PhoneLink } from "./PhoneLink";

type YTPlayer = {
  destroy: () => void;
  mute: () => void;
  playVideo: () => void;
  setSize?: (width: number, height: number) => void;
};

type YTNamespace = {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      playerVars: Record<string, string | number>;
      events: {
        onReady: (event: { target: YTPlayer }) => void;
        onError: () => void;
        onStateChange: (event: { data: number; target: YTPlayer }) => void;
      };
    },
  ) => YTPlayer;
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function Hero({
  rating = salon.rating,
  reviewCount = salon.reviewCount,
}: {
  rating?: number;
  reviewCount?: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function coverHero() {
      const hero = document.querySelector(".hero");
      if (!hero) return;
      const { width, height } = hero.getBoundingClientRect();
      const ratio = 16 / 9;
      let nextWidth = width;
      let nextHeight = height;
      if (width / height > ratio) nextHeight = width / ratio;
      else nextWidth = height * ratio;
      const sizedWidth = Math.ceil(nextWidth);
      const sizedHeight = Math.ceil(nextHeight);
      playerRef.current?.setSize?.(sizedWidth, sizedHeight);
      const iframe = document.querySelector<HTMLIFrameElement>(".hero-player iframe");
      if (!iframe) return;
      iframe.style.setProperty("width", `${sizedWidth}px`, "important");
      iframe.style.setProperty("height", `${sizedHeight}px`, "important");
    }

    coverHero();
    window.addEventListener("resize", coverHero);
    return () => window.removeEventListener("resize", coverHero);
  }, [ready]);

  useEffect(() => {
    let player: YTPlayer | null = null;
    let cancelled = false;

    function mountPlayer() {
      if (cancelled || !hostRef.current || !window.YT?.Player || player) return;
      player = new window.YT.Player(hostRef.current, {
        videoId: salon.heroVideoId,
        playerVars: {
          autoplay: 1,
          mute: 1,
          loop: 1,
          playlist: salon.heroVideoId,
          controls: 0,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          iv_load_policy: 3,
          disablekb: 1,
          fs: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            playerRef.current = event.target;
            event.target.mute();
            event.target.playVideo();
            if (!cancelled) setReady(true);
          },
          onError: () => {
            if (!cancelled) setReady(false);
          },
          onStateChange: (event) => {
            if (event.data === 0) event.target.playVideo();
          },
        },
      });
    }

    if (window.YT?.Player) {
      mountPlayer();
    } else {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        mountPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      playerRef.current = null;
      player?.destroy();
    };
  }, []);

  return (
    <section id="top" className="hero relative isolate min-h-[100dvh] overflow-hidden">
      <div className={`hero-video${ready ? " is-ready" : ""}`}>
        <Image
          src="/images/listing-reception.jpg"
          alt="Reception at The Scissor Room"
          fill
          priority
          className="kenburns object-cover"
        />
        <div className="hero-player" aria-hidden="true">
          <div ref={hostRef} />
        </div>
        <div className="absolute inset-0" style={{ background: "var(--hero-overlay)" }} />
      </div>

      <div className="shell relative z-10 flex h-full min-h-[100dvh] flex-col justify-end pb-28 pt-28 md:justify-center md:pb-16">
        <p className="kicker reveal in">Zirakpur · Pooja Plazzio</p>
        <h1 className="display mt-4 max-w-3xl text-6xl leading-[0.9] md:text-8xl">
          The Scissor Room
        </h1>
        <p className="hero-copy mt-5 max-w-xl text-lg">
          {salon.tagline} Open daily, 9 AM–10 PM.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a className="btn btn-primary" href="#book">
            <CalendarIcon />
            Book a visit
          </a>
          <a className="btn btn-ghost" href={salon.whatsapp} target="_blank" rel="noreferrer">
            <ChatIcon />
            WhatsApp
          </a>
          <a
            className="btn btn-ghost"
            href={`https://www.youtube.com/watch?v=${salon.heroVideoId}`}
            target="_blank"
            rel="noreferrer"
          >
            <PlayIcon />
            Watch the salon
          </a>
        </div>
        <div className="hero-copy mt-10 flex flex-wrap gap-6 text-sm">
          <span>
            {rating} · {reviewCount} Google reviews
          </span>
          <PhoneLink className="whitespace-nowrap" />
        </div>
      </div>
    </section>
  );
}
