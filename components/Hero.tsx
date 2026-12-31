"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { salon } from "@/lib/salon";
import { CalendarIcon, ChatIcon, PlayIcon } from "./Icons";

const YOUTUBE_HOST = "https://www.youtube-nocookie.com";

function readPlayerState(data: unknown): number | null {
  if (!data || typeof data !== "object") return null;
  const payload = data as {
    event?: string;
    info?: number | { playerState?: number; currentTime?: number };
  };
  if (payload.event === "onStateChange" && typeof payload.info === "number") return payload.info;
  if (payload.info && typeof payload.info === "object") {
    if (typeof payload.info.playerState === "number") return payload.info.playerState;
    if (typeof payload.info.currentTime === "number" && payload.info.currentTime > 0.2) return 1;
  }
  return null;
}

export function Hero() {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [playerOn, setPlayerOn] = useState(false);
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
      const iframe = frameRef.current;
      if (!iframe) return;
      iframe.style.setProperty("width", `${sizedWidth}px`, "important");
      iframe.style.setProperty("height", `${sizedHeight}px`, "important");
    }

    coverHero();
    window.addEventListener("resize", coverHero);
    return () => window.removeEventListener("resize", coverHero);
  }, [playerOn, ready]);

  useEffect(() => {
    let cancelled = false;
    let idleId = 0;
    let timeoutId = 0;
    let frameId = 0;

    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    function schedulePlayer() {
      if (cancelled) return;
      if (idleWindow.requestIdleCallback) {
        idleId = idleWindow.requestIdleCallback(() => {
          if (!cancelled) setPlayerOn(true);
        }, { timeout: 2200 });
      } else {
        timeoutId = window.setTimeout(() => {
          if (!cancelled) setPlayerOn(true);
        }, 1200);
      }
    }

    // Wait until the reception photo has had a chance to paint.
    frameId = window.requestAnimationFrame(() => {
      frameId = window.requestAnimationFrame(schedulePlayer);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
      if (idleId) idleWindow.cancelIdleCallback?.(idleId);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    if (!playerOn) return;

    function command(func: string) {
      frameRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func, args: [] }),
        YOUTUBE_HOST,
      );
    }

    function onMessage(event: MessageEvent) {
      if (event.origin !== YOUTUBE_HOST) return;
      let data: unknown = event.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      const state = readPlayerState(data);
      if (state === 0) command("playVideo");
      // Keep the reception photo visible until the video is actually playing.
      if (state === 1) setReady(true);
    }

    function listen() {
      frameRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "listening", id: 1, channel: "widget" }),
        YOUTUBE_HOST,
      );
      command("mute");
      command("playVideo");
    }

    window.addEventListener("message", onMessage);
    const iframe = frameRef.current;
    iframe?.addEventListener("load", listen);
    const retry = window.setInterval(listen, 800);
    const stopRetry = window.setTimeout(() => window.clearInterval(retry), 8000);
    return () => {
      window.removeEventListener("message", onMessage);
      iframe?.removeEventListener("load", listen);
      window.clearInterval(retry);
      window.clearTimeout(stopRetry);
    };
  }, [playerOn]);

  return (
    <section id="top" className="hero relative isolate min-h-[100dvh] overflow-hidden">
      <div className={`hero-video${ready ? " is-ready" : ""}`}>
        <Image
          src="/images/listing-reception.jpg"
          alt="Reception at The Scissor Room"
          fill
          priority
          sizes="100vw"
          className="kenburns object-cover"
        />
        <div className="hero-player" aria-hidden="true">
          {playerOn ? (
            <iframe
              ref={frameRef}
              src={`${YOUTUBE_HOST}/embed/${salon.heroVideoId}?autoplay=1&mute=1&loop=1&playlist=${salon.heroVideoId}&controls=0&modestbranding=1&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&enablejsapi=1&origin=${window.location.origin}`}
              title="Salon background video"
              allow="autoplay; encrypted-media"
              tabIndex={-1}
            />
          ) : null}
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
      </div>
    </section>
  );
}
