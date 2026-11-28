import { useEffect, useRef, useState } from "react";

import PaymentFlow from "./PaymentFlow";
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
            className={`story-dot h-3 w-3 rounded-full ${type === "fail" && i % 5 === 2 ? "story-fail" : "bg-ink/20"}`}
            style={{ "--i": i }}
          />
        ))}
      </div>
    );

  if (type === "log")
    return (
      <div className="story-type w-full max-w-sm overflow-hidden whitespace-nowrap rounded-xl bg-ink px-5 py-4 font-mono text-sm text-white/80">
        <span className="text-green-400">txn</span> 4812 · <span className="text-accent">status: FAILED</span>
      </div>
    );

  if (type === "person")
    return (
      <div className="relative flex h-32 items-center justify-center">
        <span className="story-shake h-5 w-5 rounded-full bg-accent" />
        <span className="absolute left-1/2 top-0 -translate-x-1/2">
          <span className="story-pop block whitespace-nowrap rounded-2xl border border-line bg-surface px-3 py-1.5 text-sm">where did my money go?</span>
        </span>
      </div>
    );

  if (type === "trace")
    return (
      <div className="w-full max-w-md">
        <PaymentFlow />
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
        <span className="text-ink/30 line-through decoration-accent decoration-4">18%</span>
        <span className="story-pop text-accent">12%</span>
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

  // The current progress segment drives the story: when its fill animation ends, move on.
  const next = () => setIndex((i) => Math.min(i + 1, last));

  const scene = story[index];
  const isEnd = scene.art === "end";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Who was it built for? A 40-second story"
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

        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-2">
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
