import { useCallback, useEffect, useRef, useState } from "react";
import HabitCard from "./HabitCard";
import Reveal from "./Reveal";
import { habits, habitsQuote } from "../data/content";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

const CARD = 560; // a full-size card, in pixels
const RATIO = 22.05 / 35;
const SLOT = 0.8; // cards in the wallet are drawn a little smaller

// Where everything goes for a given width: wallet beside the open card on a laptop, below it on a tablet.
const plan = (w) => {
  const side = w >= 860;
  const card = side ? Math.min(CARD, (w - 100) / 1.84) : Math.min(CARD, w - 40);
  const k = card / CARD;
  const slotW = card * SLOT;
  const slotH = slotW * RATIO;
  const step = 43 * k;
  const top = side ? 34 : card * RATIO + 60;
  const left = side ? 26 : (w - slotW) / 2;
  const pocket = top + step * 5 + 47 * k;
  const bottom = pocket + Math.max(158, 178 * k);
  const openX = side ? (left + slotW + 26 + w - card) / 2 + 6 : (w - card) / 2;
  return { side, card, slotW, slotH, step, top, left, pocket, bottom, height: bottom + 14, openX, openY: side ? (bottom - card * RATIO) / 2 : 12 };
};

const Habits = () => {
  const [open, setOpen] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [auto, setAuto] = useState(false); // plays by itself while on screen, until the visitor takes over
  const [size, setSize] = useState(() => plan(1200));
  const stage = useRef(null);
  const slots = useRef([]);
  const live = useRef({ cards: habits.map((_, i) => ({ p: i === 0 ? 1 : 0, f: 0 })), tilt: [0, 0], aim: [0, 0], frame: 0 });
  const want = useRef({});
  want.current = { open, flipped, size };

  // Every card moves along one path: up out of the wallet, across to the front, then over.
  const draw = useCallback(() => {
    const { size: z } = want.current;
    const L = live.current;
    L.cards.forEach((c, i) => {
      const el = slots.current[i];
      if (!el) return;
      // Only cards that are moving are redrawn.
      const state = `${c.p},${c.f},${z.card},${z.left},${c.p > 0.985 ? L.tilt : ""}`;
      if (c.drawn === state) return;
      c.drawn = state;
      const y0 = z.top + i * z.step;
      const rise = ease(clamp(c.p / 0.36));
      const go = ease(clamp((c.p - 0.3) / 0.7));
      const up = z.side ? Math.min(y0, z.pocket - z.slotH - 8) : z.openY;
      const x = mix(z.left, z.openX, go);
      const y = mix(mix(y0, up, rise), z.openY, go);
      const turn = Math.sin(go * Math.PI);
      const front = c.p > 0.985;
      const [tx, ty] = front ? L.tilt : [0, 0];
      // The wallet is shorter than the cards, so the part that would stick out below it is trimmed.
      const low = go > 0 ? 0 : Math.max(0, y + z.slotH - z.bottom + 12) / SLOT;
      el.style.clipPath = low ? `inset(-40px -40px ${low}px -40px)` : "";
      el.style.zIndex = c.p > 0.9 ? 30 + i : i + 1;
      el.style.transform = `translate(${x}px, ${y}px) scale(${mix(SLOT, 1, go)}) rotate(${turn * 7}deg)`;
      el.firstChild.style.transform = `perspective(1500px) rotateX(${-ty * 7}deg) rotateY(${180 * ease(c.f) + tx * 9 + turn * 26}deg)`;
      el.firstChild.style.setProperty("--shine", `${50 + tx * 60 + (1 - go) * 40}%`);
    });
  }, []);

  const run = useCallback(() => {
    const L = live.current;
    if (L.frame) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    const tick = (now) => {
      const dt = still ? 9 : Math.min(0.05, (now - last) / 1000);
      last = now;
      const { open: on, flipped: over } = want.current;
      let busy = false;
      const move = (c, key, to, speed) => {
        if (c[key] === to) return;
        const d = dt * speed;
        c[key] = Math.abs(to - c[key]) <= d ? to : c[key] + Math.sign(to - c[key]) * d;
        busy = true;
      };
      L.cards.forEach((c, i) => {
        const mine = i === on;
        move(c, "f", mine && over ? 1 : 0, 1.7);
        move(c, "p", mine ? 1 : 0, 1.05);
      });
      L.aim.forEach((to, i) => {
        const d = to - L.tilt[i];
        L.tilt[i] = Math.abs(d) < 0.002 ? to : L.tilt[i] + d * Math.min(1, dt * 9);
        if (L.tilt[i] !== to) busy = true;
      });
      draw();
      L.frame = busy ? requestAnimationFrame(tick) : 0;
    };
    L.frame = requestAnimationFrame(tick);
  }, [draw]);

  useEffect(() => {
    run();
  }, [open, flipped, size, run]);
  useEffect(() => {
    const L = live.current;
    return () => {
      cancelAnimationFrame(L.frame);
      L.frame = 0;
    };
  }, []);

  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => entry.contentRect.width > 0 && setSize(plan(entry.contentRect.width)));
    ro.observe(stage.current);
    const io = new IntersectionObserver(([entry]) => setAuto((on) => (on === null ? null : entry.isIntersecting)), { threshold: 0.45 });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(null);
    io.observe(stage.current);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  // On its own: show the name, turn over, give time to read, then the next card.
  useEffect(() => {
    if (!auto) return undefined;
    const timer = flipped
      ? setTimeout(() => {
          setFlipped(false);
          setOpen((n) => (n + 1) % habits.length);
        }, 6500)
      : setTimeout(() => setFlipped(true), 2300);
    return () => clearTimeout(timer);
  }, [auto, flipped, open]);

  // Any click or key press hands control to the visitor for good. A new card shows its name, then turns over.
  const turnLater = useRef(0);
  useEffect(() => () => clearTimeout(turnLater.current), []);
  const choose = (i) => {
    setAuto(null);
    clearTimeout(turnLater.current);
    if (i === open) return setFlipped((f) => !f);
    setFlipped(false);
    setOpen(i);
    turnLater.current = setTimeout(() => setFlipped(true), 1700);
    return undefined;
  };
  const step = (d) => choose((open + d + habits.length) % habits.length);
  const onKey = (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = (open + d + habits.length) % habits.length;
    choose(next);
    slots.current[next]?.focus({ preventScroll: true });
  };

  const aim = (e) => {
    const r = stage.current.getBoundingClientRect();
    live.current.aim = [clamp((e.clientX - r.left - size.openX) / size.card, 0, 1) * 2 - 1, clamp((e.clientY - r.top - size.openY) / (size.card * RATIO), 0, 1) * 2 - 1];
    run();
  };
  const rest = () => {
    live.current.aim = [0, 0];
    run();
  };

  const habit = habits[open];
  const arrow = "flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-lg transition hover:border-white hover:bg-white hover:text-ink";
  return (
    <section id="habits" className="section !pt-8">
      <Reveal className="grid gap-6 md:grid-cols-[auto_1fr] md:items-end md:gap-12">
        <div>
          <p className="eyebrow">How I work</p>
          <h3 className="title">
            Six <em>habits.</em>
          </h3>
        </div>
        <blockquote className="max-w-2xl border-l-4 border-accent pl-5 md:justify-self-end">
          <p className="font-serif text-xl italic leading-snug">"{habitsQuote}"</p>
          <footer className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-muted">From my LinkedIn · each card below carries the number it moved</footer>
        </blockquote>
      </Reveal>

      <div ref={stage} className="habit-stage mt-6" style={{ height: size.height }} onPointerMove={(e) => e.pointerType === "mouse" && aim(e)} onPointerLeave={rest}>
        <span className="habit-shadow" style={{ left: size.openX + size.card * 0.06, width: size.card * 0.88, top: size.openY + size.card * RATIO - 14, height: 46 }} aria-hidden="true" />
        <div role="group" aria-label="Six habits, as credit cards" onKeyDown={onKey}>
          {habits.map((h, i) => (
            <button
              key={h.title}
              ref={(el) => (slots.current[i] = el)}
              type="button"
              className="habit-slot"
              style={{ fontSize: size.card / 35 }}
              aria-label={i === open ? `${h.title} Turn the card over` : `${h.title} Take this card out`}
              aria-pressed={i === open}
              onClick={() => choose(i)}
            >
              <HabitCard habit={h} index={i} total={habits.length} />
            </button>
          ))}
        </div>
        <div className="habit-wallet px-7 pb-6 pt-7" style={{ left: size.left - 18, width: size.slotW + 36, top: size.pocket, height: size.bottom - size.pocket }}>
          <p className="font-serif text-2xl italic leading-tight">Pick a card.</p>
          <div className="flex items-center gap-2.5">
            <button type="button" className={arrow} aria-label="Previous card" onClick={() => step(-1)}>
              ←
            </button>
            <button type="button" className={arrow} aria-label="Next card" onClick={() => step(1)}>
              →
            </button>
            <button type="button" className="ml-auto min-h-[2.75rem] rounded-full border border-white/30 px-4 text-sm font-medium transition hover:border-white hover:bg-white hover:text-ink" onClick={() => choose(open)}>
              Turn it over
            </button>
          </div>
        </div>
        {/* The open card in plain words, for screen readers. */}
        <p className="sr-only" aria-live={auto ? "off" : "polite"}>
          {habit.title} {habit.body} {habit.metric} {habit.metricLabel}
        </p>
      </div>
    </section>
  );
};

export default Habits;
