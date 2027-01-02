"use client";

import { useEffect, useRef, useState } from "react";
import { SoundOffIcon, SoundOnIcon } from "./Icons";

const TRACK_SRC = "/audio/salon-nocturne.mp3";
const QUIET_VOLUME = 0.16;

export function SiteAudio() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const mutedRef = useRef(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = QUIET_VOLUME;
    audio.loop = true;
    audio.muted = mutedRef.current;
    audio.defaultMuted = false;

    function startPlayback() {
      const current = audioRef.current;
      if (!current || mutedRef.current) return;
      current.muted = false;
      current.volume = QUIET_VOLUME;
      const attempt = current.play();
      if (attempt) void attempt.catch(() => undefined);
    }

    function unlock() {
      startPlayback();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
    }

    startPlayback();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    window.addEventListener("touchstart", unlock);

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
  }, []);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !mutedRef.current;
    mutedRef.current = nextMuted;
    audio.muted = nextMuted;
    audio.volume = QUIET_VOLUME;
    setMuted(nextMuted);
    if (!nextMuted) {
      const attempt = audio.play();
      if (attempt) void attempt.catch(() => undefined);
    }
  }

  return (
    <>
      <audio ref={audioRef} src={TRACK_SRC} loop preload="auto" data-testid="site-audio" />
      <button
        type="button"
        className="chat-fab btn btn-primary"
        onClick={toggle}
        aria-pressed={!muted}
        aria-label={muted ? "Unmute salon music" : "Mute salon music"}
        data-testid="audio-toggle"
      >
        {muted ? <SoundOffIcon /> : <SoundOnIcon />}
      </button>
    </>
  );
}
