import { useEffect, useRef, useState } from "react";

import { createStorySound } from "./storySound";
import { story } from "../data/content";

const SCENE_MS = 5000;
const range = (n) => Array.from({ length: n }, (_, i) => i);

// One illustration per scene. A single red dot is the customer throughout.
const Art = ({ type }) => {
  if (type === "crowd" || type === "fail")
    return (
      <div className="grid grid-cols-10 gap-3">
        {range(40).map((i) => (
          <span
            key={i}
            className={`story-dot h-3 w-3 rounded-full ${type === "fail" && i === 23 ? "story-fail story-shake" : "bg-ink/20"}`}
            style={{ "--i": i }}
          />
        ))}
      </div>
    );

  if (type === "log")
    return (
      <div className="story-type w-full max-w-sm overflow-hidden whitespace-nowrap rounded-xl bg-ink px-5 py-4 font-mono text-sm text-white/80">
        <span className="text-green-400">weekly report</span> · <span className="text-accent">drop-off ▲ 3.2%</span>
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

  if (type === "back")
    return (
      <svg viewBox="0 0 240 110" className="h-32 w-auto" aria-hidden="true">
        <path d="M30 80 C 80 10, 160 10, 210 80" fill="none" stroke="#E4E1DB" strokeWidth="3" strokeDasharray="6 6" />
        <path d="M210 80 C 160 140, 80 140, 30 80" pathLength="100" className="story-return" fill="none" stroke="#e1262d" strokeWidth="3" strokeLinecap="round" />
        <circle cx="210" cy="80" r="8" fill="#111" />
        <circle cx="30" cy="80" r="8" className="story-arrive" />
      </svg>
    );

  if (type === "result")
    return (
      <p className="flex items-baseline gap-4 text-6xl font-semibold tracking-tight sm:text-7xl">
        <span className="text-ink/30 line-through decoration-accent decoration-4">5 steps</span>
        <span className="story-pop text-accent">1 tap</span>
      </p>
    );

  return <span className="story-pulse h-4 w-4 rounded-full bg-accent" />;
};

const StoryPlayer = ({ onClose }) => {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const closeRef = useRef(null);
  const last = story.length - 1;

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

  // The current progress segment drives the story: when its fill animation ends, move on.
  const next = () => setIndex((i) => Math.min(i + 1, last));

  const scene = story[index];
  const isEnd = scene.art === "end";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Who was it built for? A ${story.length * 5}-second story`}
        className="relative flex aspect-[3/4] w-full max-w-3xl sm:aspect-[4/3] flex-col rounded-3xl bg-surface p-6 shadow-2xl sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex gap-1.5">
          {story.map((item, i) => (
            <span key={item.art} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
              <span
                className={`block h-full bg-accent ${i < index ? "w-full" : "w-0"} ${i === index ? "story-progress" : ""}`}
                style={{ animationDuration: `${SCENE_MS}ms`, animationPlayState: playing ? "running" : "paused" }}
                onAnimationEnd={i === index ? next : undefined}
              />
            </span>
          ))}
        </div>

        <div key={index} className="story-scene flex flex-1 flex-col items-center justify-center gap-10 text-center">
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
              <a href="#work" onClick={onClose} className="rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-ink">
                See the case files →
              </a>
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
