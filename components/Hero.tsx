"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { salon } from "@/lib/salon";
import { CalendarIcon, ChatIcon, PlayIcon } from "./Icons";

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.controls = false;
    video.setAttribute("playsinline", "true");
    video.setAttribute("webkit-playsinline", "true");

    function markPlaying() {
      const current = videoRef.current;
      if (!current) return;
      // Keep the reception photo visible until frames are actually playing.
      if (!current.paused && current.currentTime > 0.05) {
        setReady(true);
      }
    }

    function tryPlay() {
      const current = videoRef.current;
      if (!current) return;
      const attempt = current.play();
      if (attempt) void attempt.catch(() => setReady(false));
    }

    video.addEventListener("playing", markPlaying);
    video.addEventListener("timeupdate", markPlaying);
    video.addEventListener("loadeddata", markPlaying);
    video.addEventListener("error", () => setReady(false));
    tryPlay();
    const poll = window.setInterval(markPlaying, 200);
    const stopPoll = window.setTimeout(() => window.clearInterval(poll), 8000);

    return () => {
      video.removeEventListener("playing", markPlaying);
      video.removeEventListener("timeupdate", markPlaying);
      video.removeEventListener("loadeddata", markPlaying);
      window.clearInterval(poll);
      window.clearTimeout(stopPoll);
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
          sizes="100vw"
          className="kenburns object-cover"
        />
        <div className="hero-player" aria-hidden="true">
          <video
            ref={videoRef}
            src="/videos/hero-ambience.mp4"
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            controls={false}
            disablePictureInPicture
            disableRemotePlayback
          />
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
