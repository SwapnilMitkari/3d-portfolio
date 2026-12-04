import { useEffect, useRef, useState } from "react";

import Avatar from "./Avatar";
import useBackToClose from "./useBackToClose";
import { createStorySound } from "./storySound";
import { story } from "../data/content";

const SCENE_MS = 5000;
const range = (n) => Array.from({ length: n }, (_, i) => i);

const Pan = () => (
  <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
    <path d="M20 16 q4 -5 0 -10 M28 16 q4 -5 0 -10 M36 16 q4 -5 0 -10" fill="none" stroke="#a3a3a3" strokeWidth="2.5" strokeLinecap="round" className="story-steam" />
    <circle cx="28" cy="38" r="16" fill="#111" />
    <rect x="42" y="35" width="20" height="6" rx="3" fill="#111" />
    <circle cx="28" cy="38" r="7" fill="#F2C230" />
  </svg>
);

const Quill = () => (
  <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
    <path d="M50 6 C30 10 18 26 16 46 L22 46 C28 30 38 20 50 6 Z" fill="#e1262d" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M16 46 L12 58" stroke="#111" strokeWidth="3" strokeLinecap="round" />
    <path d="M24 56 Q34 50 44 56" fill="none" stroke="#111" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

const Horseshoe = () => (
  <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
    <path d="M14 54 L14 30 A18 18 0 0 1 50 30 L50 54" fill="none" stroke="#111" strokeWidth="9" strokeLinecap="round" />
    {[[14, 38], [14, 48], [50, 38], [50, 48], [22, 18], [42, 18]].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#fff" />
    ))}
  </svg>
);

// One illustration per scene.
const Art = ({ type }) => {
  if (type === "intro")
    return (
      <div className="story-pop avatar-bob">
        <Avatar className="h-36 w-auto" />
      </div>
    );

  if (type === "fail")
    // A crowd, and the one person who is hurting
    return (
      <div className="grid grid-cols-10 gap-3">
        {range(40).map((i) => (
          <span key={i} className={`story-dot h-3 w-3 rounded-full ${i === 23 ? "story-fail story-shake" : "bg-ink/20"}`} style={{ "--i": i }} />
        ))}
      </div>
    );

  if (type === "person")
    return (
      <div className="relative flex h-32 items-center justify-center">
        <span className="story-shake h-5 w-5 rounded-full bg-accent" />
        <span className="absolute left-1/2 top-0 -translate-x-1/2">
          <span className="story-pop block whitespace-nowrap rounded-2xl border border-line bg-surface px-3 py-1.5 text-sm">why is this so hard?</span>
        </span>
      </div>
    );

  if (type === "pile")
    // Patches piling up on a screen instead of fixing the cause
    return (
      <div className="relative h-40 w-64 rounded-2xl border-2 border-ink bg-paper">
        {["Tooltip", "FAQ link", "Banner", "Pop-up", "Another banner"].map((label, i) => (
          <span
            key={label}
            className="story-pop absolute rounded-lg bg-surface px-3 py-1.5 text-xs font-medium shadow ring-1 ring-line"
            style={{ animationDelay: `${0.3 + i * 0.7}s`, left: `${8 + (i % 3) * 26}%`, top: `${10 + i * 15}%`, rotate: `${(i % 2 ? 1 : -1) * (3 + i)}deg` }}
          >
            {label}
          </span>
        ))}
      </div>
    );

  if (type === "trace")
    // Asking why, step by step, until the root cause lights up
    return (
      <div className="relative flex w-full max-w-md items-start justify-between px-1">
        <div className="absolute left-3 right-3 top-[7px] h-0.5 bg-line" />
        {[0, 1, 2].map((i) => (
          <span key={i} className="flow-dot" style={{ "--i": i }} />
        ))}
        {["Pain", "Why?", "Why?", "Root cause"].map((label, i) => (
          <div key={`${label}-${i}`} className="relative flex flex-col items-center gap-2">
            <span className="flow-node" style={{ "--i": i }} />
            <span className="text-xs font-medium">{label}</span>
          </div>
        ))}
      </div>
    );

  if (type === "darpan")
    // Branches lighting up one after another, then the wait time collapses
    return (
      <div className="flex flex-col items-center gap-6">
        <div className="grid grid-cols-10 gap-2">
          {range(20).map((i) => (
            <span key={i} className="story-light h-4 w-4 rounded" style={{ "--i": i }} />
          ))}
        </div>
        <p className="flex items-baseline gap-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          <span className="text-ink/30 line-through decoration-accent decoration-4">3 days</span>
          <span className="story-pop text-accent" style={{ animationDelay: "2.6s" }}>
            4 hours
          </span>
        </p>
      </div>
    );

  if (type === "tap")
    // A Pay button pressed, and the payment failing
    return (
      <div className="flex flex-col items-center gap-5">
        <span className="story-tap rounded-full bg-ink px-10 py-3 text-lg font-semibold text-white">Pay</span>
        <span className="story-pop rounded-full bg-red-500 px-4 py-1.5 text-sm font-semibold text-white" style={{ animationDelay: "0.9s" }}>
          Payment failed ✕
        </span>
      </div>
    );

  if (type === "result")
    return (
      <p className="flex items-baseline gap-4 text-6xl font-semibold tracking-tight sm:text-7xl">
        <span className="text-ink/30 line-through decoration-accent decoration-4">5 steps</span>
        <span className="story-pop text-accent">1 tap</span>
      </p>
    );

  if (type === "life")
    // Cook, poet, rider
    return (
      <div className="flex items-end gap-8">
        {[
          ["Cook", <Pan key="pan" />],
          ["Poet", <Quill key="quill" />],
          ["Rider", <Horseshoe key="shoe" />],
        ].map(([label, icon], i) => (
          <span key={label} className="story-pop flex flex-col items-center gap-2" style={{ animationDelay: `${0.3 + i * 0.7}s` }}>
            {icon}
            <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted">{label}</span>
          </span>
        ))}
      </div>
    );

  return <span className="story-pulse h-4 w-4 rounded-full bg-accent" />;
};

const StoryPlayer = ({ onClose }) => {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const closeRef = useRef(null);
  const last = story.length - 1;
  useBackToClose(onClose);

  // Switching apps, locking the phone or hiding the tab pauses the story and its sound.
  useEffect(() => {
    const onHide = () => document.hidden && setPlaying(false);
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
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Sound: one cue per scene, paused with the story, stopped when it closes.
  const soundRef = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const [hasSound, setHasSound] = useState(false);

  useEffect(() => {
    soundRef.current = createStorySound();
    setHasSound(Boolean(soundRef.current));
    return () => soundRef.current?.close();
  }, []);

  useEffect(() => {
    soundRef.current?.play(story[index].art);
  }, [index]);

  useEffect(() => {
    if (!soundRef.current) return;
    if (playing) soundRef.current.resume();
    else soundRef.current.pause();
  }, [playing]);

  useEffect(() => {
    soundRef.current?.setMuted(!soundOn);
  }, [soundOn]);

  // An invisible timer drives the story, so it plays like one continuous video.
  // It pauses with the story; when it runs out, the next scene starts.
  const next = () => setIndex((i) => Math.min(i + 1, last));

  const scene = story[index];
  const isEnd = scene.art === "end";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Who was it built for? A ${story.length * 5}-second story`}
        className="relative flex aspect-[3/4] w-full min-w-0 max-w-3xl flex-col rounded-3xl bg-surface p-6 shadow-2xl sm:aspect-[4/3] sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <span
          key={index}
          className="story-progress pointer-events-none absolute h-px w-0 opacity-0"
          style={{ animationDuration: `${SCENE_MS}ms`, animationPlayState: playing ? "running" : "paused" }}
          onAnimationEnd={next}
          aria-hidden="true"
        />

        <div key={`scene-${index}`} className="story-scene flex flex-1 flex-col items-center justify-center gap-10 text-center">
          {!isEnd && <Art type={scene.art} />}
          <p className={isEnd ? "max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl" : "max-w-lg text-2xl font-semibold tracking-tight sm:text-3xl"}>
            {scene.text} <em className="font-serif font-normal text-accent">{scene.em}</em>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {index === last ? (
              <button
                type="button"
                onClick={() => {
                  setIndex(0);
                  setPlaying(true);
                }}
                className="btn-dark !py-2"
              >
                ↺ Watch again
              </button>
            ) : (
              <button type="button" onClick={() => setPlaying((p) => !p)} className="btn-dark !py-2">
                {playing ? "❚❚ Pause" : "▶ Play"}
              </button>
            )}
            {hasSound && (
              <button
                type="button"
                onClick={() => setSoundOn((on) => !on)}
                className="rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-ink"
                aria-pressed={soundOn}
              >
                {soundOn ? "🔊 Sound on" : "🔇 Sound off"}
              </button>
            )}
            {index === last && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setTimeout(() => document.getElementById("work")?.scrollIntoView({ behavior: "smooth" }), 80);
                }}
                className="rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-ink"
              >
                See the case files →
              </button>
            )}
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="rounded-full border border-line px-3 py-1.5 text-sm hover:border-ink">
            Close ✕
          </button>
        </div>
      </div>
    </div>
  );
};

export default StoryPlayer;
