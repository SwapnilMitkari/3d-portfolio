import { useEffect, useRef, useState } from "react";

import useBackToClose from "./useBackToClose";
import { film } from "../data/content";

const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\//, "");
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// The one-minute film: a day at the counter, with sound.
const StoryPlayer = ({ onClose }) => {
  const videoRef = useRef(null);
  const closeRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(film.seconds);
  const [ended, setEnded] = useState(false);
  useBackToClose(onClose);

  // Opening the player is a tap, so the film may start with its music.
  // If the browser still refuses sound, it plays muted and the button says so.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.play().catch(() => {
      video.muted = true;
      setMuted(true);
      video.play().catch(() => setPlaying(false));
    });
  }, []);

  // Switching apps, locking the phone or hiding the tab pauses the film.
  useEffect(() => {
    const onHide = () => document.hidden && videoRef.current?.pause();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onHide);
    };
  }, []);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === " " && e.target === document.body) {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      if (video.ended) video.currentTime = 0;
      video.play().catch(() => {});
    } else video.pause();
  };

  const replay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setEnded(false);
    video.play().catch(() => {});
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const seek = (e) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Number(e.target.value);
    setTime(video.currentTime);
  };

  const caption = film.captions.find((c) => time >= c.start && time < c.end);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-3 backdrop-blur-sm sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`A day at the counter, a ${film.seconds}-second film`}
        className="relative w-full max-w-5xl min-w-0 overflow-hidden rounded-3xl bg-ink shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-video w-full">
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src={asset(film.src)}
            poster={asset(film.poster)}
            playsInline
            preload="auto"
            onClick={toggle}
            onPlay={() => {
              setPlaying(true);
              setEnded(false);
            }}
            onPause={() => setPlaying(false)}
            onEnded={() => setEnded(true)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || film.seconds)}
          />
        </div>

        {/* The captions are part of the picture; this repeats them for screen readers. */}
        <div aria-live="polite" className="sr-only">
          {caption && !ended && caption.text}
        </div>

        {ended && (
          <div className="absolute inset-x-0 top-0 bottom-[3.75rem] z-10 flex flex-col items-center justify-center gap-3 bg-black/70 px-5 text-center text-white sm:gap-4">
            <p className="max-w-2xl text-lg font-semibold leading-snug tracking-tight sm:text-4xl">
              That was a day at the counter. The numbers in it are real.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button type="button" onClick={replay} className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-ink sm:py-2">
                ↺ Watch again
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setTimeout(() => document.getElementById("work")?.scrollIntoView({ behavior: "smooth" }), 80);
                }}
                className="rounded-full border border-white/40 px-4 py-1.5 text-sm font-medium hover:border-white sm:py-2"
              >
                See the case files →
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 px-3 py-3 text-white sm:gap-3 sm:px-5">
          <button type="button" onClick={ended ? replay : toggle} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sm text-ink" aria-label={playing ? "Pause" : "Play"}>
            {playing ? "❚❚" : "▶"}
          </button>
          <button type="button" onClick={toggleSound} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 text-sm hover:border-white" aria-pressed={!muted} aria-label={muted ? "Turn sound on" : "Turn sound off"}>
            {muted ? "🔇" : "🔊"}
          </button>
          <input
            type="range"
            min="0"
            max={duration}
            step="0.1"
            value={Math.min(time, duration)}
            onChange={seek}
            aria-label="Seek"
            className="film-seek min-w-0 flex-1"
            style={{ "--p": `${(Math.min(time, duration) / duration) * 100}%` }}
          />
          <span className="hidden shrink-0 font-mono text-xs text-white/75 min-[400px]:inline">
            {clock(time)} / {clock(duration)}
          </span>
          <button ref={closeRef} type="button" onClick={onClose} className="shrink-0 rounded-full border border-white/25 px-3 py-1.5 text-sm hover:border-white">
            Close ✕
          </button>
        </div>
      </div>
    </div>
  );
};

export default StoryPlayer;
