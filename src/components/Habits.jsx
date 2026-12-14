import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import { habits, habitsQuote } from "../data/content";

const range = (n) => Array.from({ length: n }, (_, i) => i);

// Small looping illustration for each habit.
const Art = ({ type }) => {
  if (type === "scan")
    // A lens sweeping over failed payments, one of them turning out to be the real cause
    return (
      <div className="relative flex h-full items-center justify-center gap-3 overflow-hidden">
        {["ERR 01", "ERR 02", "ROOT", "ERR 04"].map((code) => (
          <span key={code} className={`rounded-lg px-3 py-2 font-mono text-xs ${code === "ROOT" ? "bg-accent text-white" : "bg-surface text-muted ring-1 ring-line"}`}>
            {code}
          </span>
        ))}
        <span className="habit-scan absolute left-[18%] h-16 w-16 rounded-full border-4 border-ink bg-white/30" aria-hidden="true" />
      </div>
    );

  if (type === "bars")
    // RICE scores filling in for each request
    return (
      <div className="flex h-full flex-col justify-center gap-3 px-10">
        {["Reach", "Impact", "Confidence", "Effort"].map((label, i) => (
          <div key={label} className="flex items-center gap-3">
            <span className="w-24 font-mono text-xs text-muted">{label}</span>
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-surface ring-1 ring-line">
              <span className="habit-bar block h-full rounded-full bg-accent" style={{ "--i": i, width: `${60 + i * 10}%` }} />
            </span>
          </div>
        ))}
      </div>
    );

  if (type === "veg")
    // QuickFarm: organic vegetables dropping into a delivery basket, customers counting up
    return (
      <div className="flex h-full items-center justify-center gap-8 px-6">
        <div className="relative flex h-36 w-36 flex-col items-center justify-end">
          {["🥕", "🥬", "🍅", "🌽"].map((veg, i) => (
            <span key={veg} className="veg-drop absolute top-0 text-2xl" style={{ "--i": i, left: `${12 + i * 20}%` }}>
              {veg}
            </span>
          ))}
          <div className="relative z-10 w-full rounded-b-3xl rounded-t-md border-4 border-ink bg-[#d9a066] py-2 text-center font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
            QuickFarm
          </div>
        </div>
        <div className="text-center">
          <p className="text-3xl font-semibold tracking-tight text-ink">180</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">customers · 3 weeks</p>
          <p className="mt-2 rounded-full bg-[#d9fdd3] px-2 py-0.5 text-[10px] font-semibold text-green-800">Organic · at your door</p>
        </div>
      </div>
    );

  if (type === "chat")
    // A banking chat on WhatsApp: the customer asks, the bank answers, done
    return (
      <div className="flex h-full flex-col justify-center gap-2 px-10">
        {[
          ["me", "Hi! Can I open an FD here?"],
          ["bank", "Sure. How much, and for how long?"],
          ["me", "1 lakh, 1 year"],
          ["bank", "Done ✓ Your FD is open."],
        ].map(([who, text], i) => (
          <span
            key={text}
            className={`story-pop max-w-[80%] rounded-2xl px-3 py-1.5 text-xs ${who === "me" ? "self-end rounded-br-sm bg-[#d9fdd3] text-ink" : "self-start rounded-bl-sm bg-surface text-ink ring-1 ring-line"}`}
            style={{ animationDelay: `${0.4 + i * 0.6}s` }}
          >
            {text}
          </span>
        ))}
      </div>
    );

  if (type === "tool")
    // An internal tool given a consumer-grade finish, with branch teams lighting up
    return (
      <div className="flex h-full items-center justify-center gap-6 px-6">
        <div className="w-40 rounded-xl bg-surface p-3 shadow ring-1 ring-line">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Employee view</p>
          <p className="mt-1 text-sm font-semibold">Customer context</p>
          <div className="mt-2 grid gap-1">
            {range(3).map((i) => (
              <span key={i} className="habit-bar block h-1.5 rounded-full bg-accent/70" style={{ "--i": i, width: `${90 - i * 20}%` }} />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {range(9).map((i) => (
            <span key={i} className="story-light h-4 w-4 rounded" style={{ "--i": i }} />
          ))}
        </div>
      </div>
    );

  // Maintenance cost shrinking as the monitoring framework kicks in
  return (
    <div className="flex h-full flex-col justify-center gap-3 px-10">
      <span className="font-mono text-xs text-muted">Maintenance cost</span>
      <span className="h-4 overflow-hidden rounded-full bg-surface ring-1 ring-line">
        <span className="habit-shrink block h-full rounded-full bg-accent" />
      </span>
      <span className="flex justify-between font-mono text-[10px] text-muted">
        <span>before</span>
        <span>after · −72%</span>
      </span>
    </div>
  );
};

const Habits = () => {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false); // cycles once the section is on screen, until the visitor takes over
  const ref = useRef(null);
  const tabs = useRef([]);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const io = new IntersectionObserver(([entry]) => setAuto((on) => (on === null ? null : entry.isIntersecting)), { threshold: 0.25 });
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto) return undefined;
    const t = setInterval(() => setActive((n) => (n + 1) % habits.length), 4000);
    return () => clearInterval(t);
  }, [auto]);

  // Any hover, click or key press hands control to the visitor for good.
  const choose = (i) => {
    setAuto(null);
    setActive(i);
  };
  const onKey = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + habits.length) % habits.length;
    choose(next);
    tabs.current[next]?.focus();
  };

  const habit = habits[active];
  return (
    <section id="habits" className="section !pt-10">
      <Reveal className="grid gap-6 md:grid-cols-[auto_1fr] md:items-end md:gap-12">
        <div>
          <p className="eyebrow">How I work</p>
          <h3 className="title">
            Six <em>habits.</em>
          </h3>
        </div>
        <blockquote className="max-w-2xl border-l-4 border-accent pl-5 md:justify-self-end">
          <p className="font-serif text-xl italic leading-snug">"{habitsQuote}"</p>
          <footer className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-muted">From my LinkedIn · each habit below comes with the number it moved</footer>
        </blockquote>
      </Reveal>

      <div ref={ref} className="mt-8 grid gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div role="tablist" aria-label="Six habits" aria-orientation="vertical" className="flex flex-col gap-1.5" onKeyDown={onKey}>
          {habits.map((h, i) => {
            const on = i === active;
            return (
              <button
                key={h.title}
                ref={(el) => (tabs.current[i] = el)}
                type="button"
                role="tab"
                id={`habit-tab-${i}`}
                aria-selected={on}
                aria-controls="habit-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => choose(i)}
                onMouseEnter={() => choose(i)}
                className={`relative grid grid-cols-[2.25rem_1fr_auto] items-center gap-3 overflow-hidden rounded-2xl border px-4 py-3 text-left transition-colors ${
                  on ? "border-ink bg-surface text-ink shadow-sm before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-accent before:content-['']" : "border-line bg-paper/60 text-ink hover:border-ink"
                }`}
              >
                <span className="font-serif text-2xl italic leading-none text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[15px] font-semibold leading-snug">
                  {h.title}
                  {h.tag && <span className={`ml-2 whitespace-nowrap rounded-full bg-accent-soft text-accent2 px-2 py-0.5 align-middle font-mono text-[10px] font-medium uppercase tracking-wide`}>{h.tag}</span>}
                </span>
                <span className={`whitespace-nowrap font-mono text-xs ${on ? "text-ink" : "text-muted"}`}>{h.metric}</span>
                {/* While it cycles on its own, a thin bar shows when it moves on. */}
                {on && auto && <span key={`bar-${i}`} className="habit-timer absolute bottom-0 left-0 h-0.5 bg-accent" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        <div
          id="habit-panel"
          role="tabpanel"
          aria-labelledby={`habit-tab-${active}`}
          className="flex flex-col overflow-hidden rounded-3xl border border-line bg-surface"
        >
          <div key={`art-${active}`} className="caption-in h-44 border-b border-line bg-paper" aria-hidden="true">
            <Art type={habit.art} />
          </div>
          <div key={`text-${active}`} className="caption-in flex flex-1 flex-col p-6">
            {habit.tag && <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em] text-accent2">{habit.tag} · QuickFarm</p>}
            <h4 className="text-xl font-semibold leading-snug tracking-tight">{habit.title}</h4>
            <p className="mt-2 flex-1 leading-relaxed text-muted">{habit.body}</p>
            <p className="mt-4 flex items-baseline gap-3 border-t border-line pt-4">
              <span className="whitespace-nowrap text-4xl font-semibold tracking-tight">{habit.metric}</span>
              <span className="text-sm text-muted">{habit.metricLabel}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Habits;
