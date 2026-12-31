import { useCallback, useEffect, useRef, useState } from "react";
import HabitCard from "./HabitCard";
import Reveal from "./Reveal";
import canDraw3d from "./canDraw3d";
import * as sound from "../machine/sound";
import { askTurn, dropTurn, takeTurn } from "./soundTurn";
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

// Heard only while the cards have the sound turn: it is dropped when they leave the screen.
const play = (name, ...rest) => askTurn("cards", sound.quiet) && sound.wake() && sound[name](...rest);

const Habits = () => {
  const [open, setOpen] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [auto, setAuto] = useState(false); // plays by itself while on screen, until the visitor takes over
  const [size, setSize] = useState(() => plan(1200));
  const [metal, setMetal] = useState(false); // true once the real 3D cards are drawn over the flat ones
  const soundOn = sound.useSound();
  const stage = useRef(null);
  const canvas = useRef(null);
  const slots = useRef([]);
  // p: 0 in the wallet, 1 in front. yaw: how far it's turned, in degrees, heading for `to`. bob: the little bounce on landing.
  const live = useRef({ cards: habits.map((_, i) => ({ p: i === 0 ? 1 : 0, yaw: 0, spin: 0, to: 0, tip: 0, bob: 0, hop: 0 })), tilt: [0, 0], aim: [0, 0], frame: 0, drag: null, loud: false, seen: false, metal: null, dt: 0 });
  const want = useRef({});
  want.current = { open, flipped, size };

  // Every card moves along one path: up out of the wallet, across to the front, then over.
  const draw = useCallback(() => {
    const { size: z } = want.current;
    const L = live.current;
    const poses = L.cards.map((c, i) => {
      const y0 = z.top + i * z.step;
      const rise = ease(clamp(c.p / 0.36));
      const go = ease(clamp((c.p - 0.3) / 0.7));
      const up = z.side ? Math.min(y0, z.pocket - z.slotH - 8) : z.openY;
      const x = mix(z.left, z.openX, go);
      const y = mix(mix(y0, up, rise), z.openY, go) + c.bob;
      const turn = Math.sin(go * Math.PI);
      const [tx, ty] = c.p > 0.985 ? L.tilt : [0, 0];
      const scale = mix(SLOT, 1, go) * (1 + 0.035 * Math.abs(Math.sin((c.yaw * Math.PI) / 180)));
      const spin = turn * 7 + c.bob * 0.12;
      const yaw = c.yaw + tx * 9 + turn * 26;
      const tip = -ty * 7 + c.tip;
      const order = c.p > 0.9 ? 30 + i : i + 1;
      // The wallet is shorter than the cards, so the part that would stick out below it is trimmed.
      const low = go > 0 ? 0 : Math.max(0, y + z.slotH - z.bottom + 12) / SLOT;
      const el = slots.current[i];
      const state = `${x},${y},${yaw},${tip},${scale},${z.card}`;
      if (el && c.drawn !== state) {
        c.drawn = state; // only cards that are moving are redrawn
        el.style.clipPath = low ? `inset(-40px -40px ${low}px -40px)` : "";
        el.style.zIndex = order;
        el.style.transform = `translate(${x}px, ${y}px) scale(${scale}) rotate(${spin}deg)`;
        el.firstChild.style.transform = `perspective(1500px) rotateX(${tip}deg) rotateY(${yaw}deg)`;
        el.firstChild.style.setProperty("--shine", `${50 + tx * 60 + (1 - go) * 40}%`);
      }
      // The same place for the 3D card, measured from its centre.
      const a = (spin * Math.PI) / 180, hw = (z.card * scale) / 2, hh = hw * RATIO;
      return { x: x + hw * Math.cos(a) - hh * Math.sin(a), y: y + hw * Math.sin(a) + hh * Math.cos(a), scale, spin, tip, yaw, order, floor: go > 0 ? 1e5 : z.bottom - 12 };
    });
    L.metal?.render(poses, L.tilt, z.card / CARD, L.dt);
  }, []);

  const run = useCallback(() => {
    const L = live.current;
    if (L.frame) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    L.dt = 0;
    const tick = (now) => {
      const raw = (now - last) / 1000;
      const dt = still ? 9 : Math.min(0.05, raw);
      last = now;
      const { open: on } = want.current;
      let busy = Boolean(L.drag);
      // A spring: pulls towards `to`, and overshoots a touch, so the card has weight.
      const spring = (c, key, speed, to, pull, drag) => {
        if (c[key] === to && !c[speed]) return;
        busy = true;
        if (still) {
          c[key] = to;
          c[speed] = 0;
          return;
        }
        for (let k = 0; k < 4; k++) {
          c[speed] += ((to - c[key]) * pull - c[speed] * drag) * (dt / 4);
          c[key] += c[speed] * (dt / 4);
        }
        if (Math.abs(to - c[key]) < 0.05 && Math.abs(c[speed]) < 0.6) {
          c[key] = to;
          c[speed] = 0;
        }
      };
      L.cards.forEach((c, i) => {
        const to = i === on ? 1 : 0;
        if (c.p !== to) {
          const d = dt * 1.05;
          c.p = Math.abs(to - c.p) <= d ? to : c.p + Math.sign(to - c.p) * d;
          busy = true;
          if (c.p === 1 && !still) {
            c.hop = 90; // it lands
            if (L.loud && L.seen) play("clink");
          }
        }
        if (L.drag?.card !== c) {
          const side = Math.round(c.yaw / 180);
          spring(c, "yaw", "spin", c.to, 62, 10.5);
          if (L.loud && L.seen && Math.round(c.yaw / 180) !== side) play("tick", 1.2);
          if (c.yaw === c.to && Math.abs(c.to) >= 360) c.yaw = c.to = c.to % 360;
          if (c.tip) {
            c.tip = Math.abs(c.tip) < 0.05 ? 0 : c.tip * Math.exp(-dt * 7);
            busy = true;
          }
        }
        spring(c, "bob", "hop", 0, 260, 15);
      });
      L.aim.forEach((to, i) => {
        const d = to - L.tilt[i];
        L.tilt[i] = Math.abs(d) < 0.002 ? to : L.tilt[i] + d * Math.min(1, dt * 9);
        if (L.tilt[i] !== to) busy = true;
      });
      L.dt = raw;
      draw();
      L.frame = busy ? requestAnimationFrame(tick) : 0;
    };
    L.frame = requestAnimationFrame(tick);
  }, [draw]);

  // Which way up each card should end: a card always turns on in the direction it was last turned.
  useEffect(() => {
    live.current.cards.forEach((c, i) => {
      const back = i === open && flipped;
      if (Math.abs(Math.round(c.to / 180)) % 2 !== (back ? 1 : 0)) c.to += 180 * (back || c.to < 0 ? 1 : -1);
    });
  }, [open, flipped]);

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
    const ears = new IntersectionObserver(
      ([entry]) => {
        live.current.seen = entry.isIntersecting;
        if (!entry.isIntersecting) dropTurn("cards");
      },
      { threshold: 0.3 }
    );
    ears.observe(stage.current);
    return () => {
      ro.disconnect();
      io.disconnect();
      ears.disconnect();
      dropTurn("cards");
    };
  }, []);

  // The metal cards are a separate download. It starts once the visitor is a couple of screens away;
  // until it's ready, or where 3D isn't available, the flat cards are used.
  useEffect(() => {
    const L = live.current;
    let gone = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        if (!canDraw3d()) return;
        const lost = () => {
          L.metal = null;
          setMetal(false);
        };
        import("../cards/stage.js")
          .then(({ createCards }) => createCards({ canvas: canvas.current, habits, onLost: lost }))
          .then((m) => {
            if (gone) return m.destroy();
            sound.prepare();
            L.metal = m;
            if (window.__m3test) window.__cards = m;
            setMetal(true);
            return undefined;
          })
          .catch(lost);
      },
      { rootMargin: "1400px 0px" }
    );
    const moved = () => {
      window.removeEventListener("scroll", moved);
      if (!gone) io.observe(stage.current);
    };
    if (window.scrollY > 0) moved();
    else window.addEventListener("scroll", moved, { passive: true });
    return () => {
      gone = true;
      window.removeEventListener("scroll", moved);
      io.disconnect();
      L.metal?.destroy();
      L.metal = null;
    };
  }, []);
  useEffect(() => {
    if (!metal) return;
    live.current.metal?.fit(stage.current.clientWidth, size.height);
    run();
  }, [metal, size, run]);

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
  const takeOver = () => {
    setAuto(null);
    clearTimeout(turnLater.current);
    live.current.loud = true;
    takeTurn("cards", sound.quiet);
    sound.start();
  };
  const choose = (i) => {
    takeOver();
    if (i === open) return setFlipped((f) => !f);
    play("slide");
    setFlipped(false);
    setOpen(i);
    turnLater.current = setTimeout(() => setFlipped(true), 1700);
    return undefined;
  };

  // Grab the open card and turn it by hand. Let go, and it swings on to the nearest side.
  const dragged = useRef(false);
  const grab = (e, i) => {
    dragged.current = false;
    if (i !== open || e.button) return;
    const L = live.current;
    const c = L.cards[i];
    const from = { x: e.clientX, y: e.clientY, yaw: c.yaw };
    let last = [e.clientX, performance.now()];
    let speed = 0;
    const move = (m) => {
      const dx = m.clientX - from.x;
      if (!L.drag) {
        if (Math.abs(dx) < 6 || want.current.open !== i) return;
        takeOver();
        dragged.current = true;
        from.x = m.clientX;
        from.yaw = c.yaw;
        c.spin = 0;
        L.drag = { card: c };
        stage.current.classList.add("is-held");
        run();
        return;
      }
      const now = performance.now();
      const perPx = 200 / size.card;
      speed = mix(speed, ((m.clientX - last[0]) * perPx * 1000) / Math.max(4, now - last[1]), 0.5);
      last = [m.clientX, now];
      const side = Math.round(c.yaw / 180);
      c.yaw = from.yaw + dx * perPx;
      c.tip = clamp((from.y - m.clientY) * 0.12, -20, 20);
      if (Math.round(c.yaw / 180) !== side) play("tick", 1.2);
    };
    const drop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
      if (!L.drag) return;
      setTimeout(() => (dragged.current = false), 60); // the click that ends a drag is not a click
      L.drag = null;
      stage.current?.classList.remove("is-held");
      if (performance.now() - last[1] > 90) speed = 0;
      c.spin = clamp(speed, -900, 900);
      const side = Math.round((c.yaw + c.spin * 0.2) / 180);
      c.to = side * 180;
      setFlipped(Math.abs(side) % 2 === 1);
      run();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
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

      <div ref={stage} className={`habit-stage mt-6 ${metal ? "is-metal" : ""}`} data-metal={metal ? "on" : "off"} style={{ height: size.height }} onPointerMove={(e) => e.pointerType === "mouse" && aim(e)} onPointerLeave={rest}>
        <span className="habit-shadow" style={{ left: size.openX + size.card * 0.06, width: size.card * 0.88, top: size.openY + size.card * RATIO - 14, height: 46 }} aria-hidden="true" />
        <canvas ref={canvas} className="habit-canvas" aria-hidden="true" />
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
              onPointerDown={(e) => grab(e, i)}
              onDragStart={(e) => e.preventDefault()}
              onClick={() => !dragged.current && choose(i)}
            >
              <HabitCard habit={h} index={i} total={habits.length} />
            </button>
          ))}
        </div>
        <div className="habit-wallet px-7 pb-6 pt-7" style={{ left: size.left - 18, width: size.slotW + 36, top: size.pocket, height: size.bottom - size.pocket }}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-serif text-2xl italic leading-tight">Pick a card.</p>
              <p className="mt-0.5 text-[13px] text-white/75">Then grab it and turn it.</p>
            </div>
            <button
              type="button"
              aria-pressed={soundOn}
              className="-mr-1 -mt-1 min-h-[2.25rem] rounded-full px-3 font-mono text-[11px] text-white/75 transition hover:text-white"
              onClick={() => sound.setOn(!soundOn)}
            >
              Sound {soundOn ? "on" : "off"}
            </button>
          </div>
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
