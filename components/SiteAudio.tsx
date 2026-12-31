"use client";

import { useEffect, useRef, useState } from "react";
import { SoundOffIcon, SoundOnIcon } from "./Icons";

const TRACK_SRC = "/audio/salon-nocturne.mp3";
const QUIET_VOLUME = 0.16;

export function SiteAudio() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = true;
    audio.defaultMuted = true;
    audio.volume = QUIET_VOLUME;
    audio.loop = true;
    const attempt = audio.play();
    if (attempt) void attempt.catch(() => undefined);
  }, []);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !muted;
    audio.muted = nextMuted;
    audio.volume = QUIET_VOLUME;
    setMuted(nextMuted);
    if (!nextMuted) {
      const attempt = audio.play();
      if (attempt) void attempt.catch(() => setMuted(true));
    }
  }

  return (
    <>
      <audio ref={audioRef} src={TRACK_SRC} loop muted preload="none" data-testid="site-audio" />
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
