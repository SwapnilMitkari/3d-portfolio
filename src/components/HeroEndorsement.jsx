import { useEffect, useState } from "react";
import { recommendations } from "../data/content";
import { Face, headline } from "./Recommendations";

// The most senior voice first; the strip rotates through all of them.
const order = ["Nikhil Puri", "Tirth Shah", "Sachin Singh"];
const people = [...recommendations].sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));

const HeroEndorsement = () => {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % people.length), 4500);
    return () => clearInterval(t);
  }, [paused]);

  const p = people[i];
  return (
    <a
      href="#people"
      data-track="Hero endorsement clicked"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="group mt-3 flex animate-rise items-center gap-3 rounded-2xl border border-line bg-surface p-3 transition hover:border-ink max-sm:pr-14 sm:max-w-xl sm:gap-4 sm:p-4"
    >
      <span className="flex shrink-0 -space-x-3" aria-hidden="true">
        {people.map((q, n) => (
          <span key={q.name} className={`rounded-full ring-2 transition ${n === i ? "z-10 ring-accent" : "ring-surface"}`}>
            <Face person={q} size="h-9 w-9 sm:h-10 sm:w-10" />
          </span>
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="sr-only">Recommended by {people.map((q) => `${q.name}, ${headline(q)}`).join("; ")}. Read their recommendations.</span>
        <span key={p.name} className="caption-in block" aria-hidden="true">
          <span className="block text-sm font-medium leading-snug text-ink sm:text-[15px]">“{p.short}”</span>
          <span className="mt-0.5 block truncate text-xs text-muted">
            <span className="font-semibold text-ink">{p.name}</span> · {headline(p)}
          </span>
        </span>
      </span>
      <span className="hidden shrink-0 text-xs font-semibold text-accent2 group-hover:underline sm:block" aria-hidden="true">
        3 recommendations ↓
      </span>
    </a>
  );
};

export default HeroEndorsement;
