import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import useBackToClose from "./useBackToClose";

import PayRoute from "./PayRoute";
import BrandLogo from "./BrandLogo";
import { createSynth, playPayFilmSound, playTileTicks } from "./synth";
import { askTurn, dropTurn, takeTurn } from "./soundTurn";
import Reveal from "./Reveal";
import PhoneStack from "./PhoneStack";
import { blueprint, blueprintAlways, paymentOverviews, paymentsHero, paymentSystems } from "../data/payments";

const pad = (n) => String(n).padStart(2, "0");

const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\//, "");
const FILM_MS = 5000;
const GRID_MS = 4200;
const flags = { India: "🇮🇳", China: "🇨🇳", Brazil: "🇧🇷", Kenya: "🇰🇪", Global: "🌐", USA: "🇺🇸", CN: "🇨🇳", UK: "🇬🇧", EU: "🇪🇺", SG: "🇸🇬", TH: "🇹🇭", ID: "🇮🇩", JP: "🇯🇵", SE: "🇸🇪", AU: "🇦🇺" };

// The section opener: one tap at a Mumbai chai stall freezes time, then the same
// two seconds play out in 15 countries, each its own way. Every tile opens its system.
const PayFilm = ({ onSystem, onOverview }) => {
  const videoRef = useRef(null);
  const boxRef = useRef(null);
  const [phase, setPhase] = useState("film");
  const [t, setT] = useState(0);
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(false);
  const [near, setNear] = useState(false);
  const [covered, setCovered] = useState(false);
  const [sound, setSound] = useState(false);
  const synthRef = useRef(null);

  const quiet = useCallback(() => synthRef.current?.hush(), []);

  // Sound only starts after a tap (browsers require it) and stops when turned off or unmounted.
  const toggleSound = () => {
    if (sound) {
      dropTurn("payfilm");
      synthRef.current?.hush();
      synthRef.current?.ctx.close();
      synthRef.current = null;
      setSound(false);
      return;
    }
    synthRef.current = createSynth(0.5);
    setSound(Boolean(synthRef.current));
    if (synthRef.current) takeTurn("payfilm", quiet);
    if (synthRef.current && phase === "film" && videoRef.current) {
      videoRef.current.currentTime = 0;
      playPayFilmSound(synthRef.current);
    }
  };
  useEffect(
    () => () => {
      dropTurn("payfilm");
      synthRef.current?.hush();
      synthRef.current?.ctx.close();
    },
    [],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    // Fetch the film only when the reader is getting close, not on first load.
    const soon = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "800px 0px" });
    io.observe(box);
    soon.observe(box);
    return () => {
      io.disconnect();
      soon.disconnect();
    };
  }, []);

  // On screen isn't enough: a payment sheet, the story film or the chat can sit on top of the card,
  // and the tab can be in the background. Check what is actually showing at the card's centre.
  useEffect(() => {
    if (!visible) {
      setCovered(false);
      return undefined;
    }
    const check = () => {
      const box = boxRef.current?.getBoundingClientRect();
      if (!box || document.hidden) return setCovered(true);
      // Sample a few points across the part of the card that is on screen. The sticky navbar or a
      // small floating button can sit over one of them; a sheet or full-screen popup covers them all.
      const y0 = Math.max(box.top, 0);
      const y1 = Math.min(box.bottom, window.innerHeight);
      const x0 = Math.max(box.left, 0);
      const x1 = Math.min(box.right, window.innerWidth);
      if (y1 <= y0 || x1 <= x0) return setCovered(true);
      const shown = [0.2, 0.5, 0.8].some((fy) =>
        [0.25, 0.75].some((fx) => {
          const el = document.elementFromPoint(x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy);
          return el && boxRef.current.contains(el);
        }),
      );
      setCovered(!shown);
    };
    check();
    const id = setInterval(check, 500);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, [visible]);
  const active = visible && !covered;

  // Film, then the grid, then back to the film. Off screen or covered, everything rests.
  useEffect(() => {
    const video = videoRef.current;
    if (still) {
      setPhase("grid");
      return;
    }
    if (!active) {
      video?.pause();
      dropTurn("payfilm");
      return;
    }
    if (phase === "film") {
      if (video) {
        video.currentTime = 0;
        video.play().catch(() => setPhase("grid"));
        if (synthRef.current && askTurn("payfilm", quiet)) playPayFilmSound(synthRef.current);
      }
      return;
    }
    if (synthRef.current && askTurn("payfilm", quiet)) playTileTicks(synthRef.current, paymentSystems.length + paymentOverviews.length);
    const id = setTimeout(() => setPhase("film"), GRID_MS);
    return () => clearTimeout(id);
  }, [phase, active, still, quiet]);

  const tiles = [
    ...paymentSystems.map((s) => ({ key: s.id, logo: s.id, name: s.name, flag: flags[s.country], open: () => onSystem(s.id) })),
    ...paymentOverviews.map((o) => ({ key: o.name, logo: o.name, name: o.name, flag: flags[o.code], open: () => onOverview(o) })),
  ];
  // UPI first: the story starts at home.
  tiles.sort((x, y) => (y.key === "upi") - (x.key === "upi"));

  const caption = t < 1.6 ? "Everything stopped." : "Except the money.";

  return (
    <div>
    <div ref={boxRef} className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black sm:aspect-video">
      {!still && (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${phase === "film" ? "opacity-100" : "opacity-0"}`}
          src={near ? asset("/film/payments.mp4") : undefined}
          poster={near ? asset("/film/payments-poster.webp") : undefined}
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
          onEnded={() => setPhase("grid")}
        />
      )}

      {!still && (
        <button
          type="button"
          onClick={toggleSound}
          className="absolute right-2 top-2 z-10 flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur hover:bg-black/75 sm:right-3 sm:top-3"
          aria-pressed={sound}
          aria-label={sound ? "Turn sound off" : "Turn sound on"}
        >
          {sound ? "🔊 Sound on" : "🔇 Tap for sound"}
        </button>
      )}

      {phase === "film" && !still && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-16 sm:pb-6">
          <p key={caption} className="caption-in text-center text-xl font-semibold tracking-tight text-white [text-shadow:0_1px_12px_rgba(0,0,0,.6)] sm:text-3xl">
            {caption === "Except the money." ? (
              <>
                Except the <em className="font-serif font-medium text-[#ff6b70]">money.</em>
              </>
            ) : (
              caption
            )}
          </p>
        </div>
      )}

      {phase === "grid" && (
        <div className="absolute inset-0 flex flex-col bg-ink p-3 sm:p-5">
          <p className="caption-in text-center text-[11px] font-semibold tracking-tight min-[380px]:text-xs sm:text-xl">
            One tap. 15 countries. <em className="font-serif font-medium text-[#ff6b70]">15 different journeys.</em>
          </p>
          <div className="mt-2 grid min-h-0 flex-1 grid-cols-5 gap-1.5 sm:mt-4 sm:gap-2">
            {tiles.map((tile, i) => (
              <button
                key={tile.key}
                type="button"
                data-cursor="open"
                onClick={tile.open}
                className={`tile-ding group relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg border p-1 text-center transition hover:border-accent sm:rounded-xl ${i === 0 ? "border-accent bg-accent/15" : "border-white/10 bg-white/[0.04]"}`}
                style={{ "--i": i }}
                aria-label={`Open ${tile.name}`}
              >
                <span className="text-lg leading-none sm:text-2xl">{tile.flag}</span>
                <span className="hidden w-full truncate text-xs font-medium text-white/80 sm:block">{tile.name}</span>
                <span className="tile-tick absolute right-1 top-1 flex h-3 w-3 items-center justify-center rounded-full bg-accent text-[7px] text-white sm:h-4 sm:w-4 sm:text-[9px]" aria-hidden="true">✓</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
    <p className="mt-2 text-center font-mono text-[10px] text-white/45">{phase === "grid" ? "Tap any country to see how it moves money ↓" : "One tap at a chai stall in Mumbai"}</p>
    </div>
  );
};

// One shared shell for every pop-up in this section.
const Sheet = ({ labelId, onClose, children, wide = true }) => {
  useBackToClose(onClose);
  const closeRef = useRef(null);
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

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <article
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        className={`relative max-h-[92vh] w-full min-w-0 overflow-y-auto rounded-t-3xl bg-paper shadow-2xl sm:rounded-3xl ${wide ? "max-w-4xl" : "max-w-lg"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pointer-events-none sticky top-0 z-10 flex justify-end p-3 sm:p-4">
          <button ref={closeRef} type="button" onClick={onClose} className="pointer-events-auto rounded-full border border-line bg-surface px-3 py-1 text-sm shadow-sm hover:border-ink">
            Close ✕
          </button>
        </div>
        <div className="px-5 pb-8 sm:px-10 sm:pb-10">{children}</div>
      </article>
    </div>
  );
};

const Label = ({ n, children }) => (
  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
    {n} · {children}
  </p>
);

const CaseSheet = ({ system, onClose }) => {
  const s = system;
  let part = 0;
  const next = () => pad(++part);
  return (
    <Sheet labelId={`pay-${s.id}`} onClose={onClose}>
      <header className="rounded-3xl bg-ink p-6 text-white sm:p-9">
        <BrandLogo id={s.id} size="lg" className="mb-5" />
        <div className="flex flex-wrap gap-2 font-mono text-[11px]">
          {[s.country, `Launched ${s.year}`, s.owner].map((t) => (
            <span key={t} className="rounded-md bg-white/10 px-2 py-1">
              {t}
            </span>
          ))}
          <span className="rounded-md bg-accent px-2 py-1">● Deep dive</span>
        </div>
        <h3 id={`pay-${s.id}`} className="mt-5 text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {s.hook}
        </h3>
        <p className="mt-4 leading-relaxed text-white/70">{s.summary}</p>
      </header>

      <div className="mt-6 grid gap-2 rounded-2xl bg-accent-soft p-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">Explain it like I'm new</p>
        <p className="font-serif text-xl italic leading-snug">{s.eli5}</p>
      </div>

      <section className="mt-12">
        <Label n={next()}>Who is involved</Label>
        <h4 className="mt-2 text-2xl font-semibold tracking-tight">
          Five players, one <em className="font-serif font-normal text-accent">payment.</em>
        </h4>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {s.players.map(([who, what]) => (
            <div key={who} className="rounded-2xl border border-line bg-surface p-4">
              <p className="font-semibold">{who}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{what}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <Label n={next()}>One payment, step by step</Label>
        <h4 className="mt-2 text-2xl font-semibold tracking-tight">{s.stepsTitle}</h4>
        <ol className="mt-5 divide-y divide-line">
          {s.steps.map(([title, body, where], i) => (
            <li key={title} className="flex gap-4 py-4">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs text-white ${i === s.steps.length - 1 ? "bg-ink" : "bg-accent"}`}>{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className="font-semibold">{title}</p>
                  <span className="rounded-full border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-muted">{where}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <Label n={next()}>When something goes wrong</Label>
        <h4 className="mt-2 text-2xl font-semibold tracking-tight">{s.wrongTitle}</h4>
        <p className="mt-2 leading-relaxed text-muted">{s.wrongIntro}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {s.wrong.map(([title, body]) => (
            <div key={title} className="rounded-2xl border border-line bg-surface p-4">
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-3xl bg-ink p-6 text-white sm:p-9">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/50">{next()} · The system design underneath</p>
        <h4 className="mt-2 text-2xl font-semibold tracking-tight">
          {s.ideas.length} ideas that make {s.name} <em className="font-serif font-normal text-accent">work.</em>
        </h4>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {s.ideas.map(([title, body, tag]) => (
            <div key={title} className="rounded-2xl bg-white/[0.06] p-4">
              <p className="font-semibold">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-white/70">{body}</p>
              <span className="mt-3 inline-block rounded bg-accent px-2 py-0.5 font-mono text-[10px]">{tag}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <Label n={next()}>What a product manager takes from it</Label>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {s.lessons.map(([title, body], i) => (
            <div key={title} className="rounded-2xl border border-line bg-surface p-4">
              <p className="font-serif text-2xl italic text-accent">{pad(i + 1)}</p>
              <p className="mt-1 font-semibold">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-line bg-surface p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">● {next()} · What changed in 2026</p>
        <ul className="mt-3 grid gap-3">
          {s.changed.map(([when, what, source]) => (
            <li key={what} className="grid gap-1 sm:grid-cols-[5.5rem_1fr]">
              <span className="w-fit rounded-full bg-paper px-2 py-0.5 font-mono text-[10px]">{when}</span>
              <span>
                <span className="text-sm">{what}</span>
                <span className="block font-mono text-[10px] text-muted">Source: {source}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {s.sat ? (
        <section className="mt-6 grid gap-6 rounded-3xl bg-accent p-6 text-white sm:grid-cols-[1fr_auto] sm:items-center sm:p-9">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/70">Where I sat in this system</p>
            <p className="mt-2 text-xl font-semibold leading-snug sm:text-2xl">{s.sat.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-white/85">{s.sat.body}</p>
          </div>
          <div className="rounded-2xl bg-white/15 p-5">
            <p className="text-4xl font-semibold tracking-tight">{s.sat.metric}</p>
            <p className="mt-1 text-xs text-white/80">{s.sat.metricLabel}</p>
          </div>
        </section>
      ) : (
        <section className="mt-6 rounded-2xl bg-accent-soft p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">Compared with UPI</p>
          <p className="mt-2 leading-relaxed">{s.compare}</p>
        </section>
      )}
    </Sheet>
  );
};

const BlueprintSheet = ({ onClose }) => (
  <Sheet labelId="pay-blueprint" onClose={onClose}>
    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">The blueprint</p>
    <h3 id="pay-blueprint" className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
      Every payment, in every country, goes through the same eight <em className="font-serif font-normal text-accent">steps.</em>
    </h3>
    <p className="mt-3 leading-relaxed text-muted">Learn these once and every case becomes easy to read: what happens in plain words, then the system design idea that makes it work.</p>
    <ol className="mt-8 grid gap-3">
      {blueprint.map((step, i) => (
        <li key={step.title} className="grid gap-4 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-[3rem_1fr_1.4fr]">
          <span className="font-serif text-4xl italic text-accent">{pad(i + 1)}</span>
          <div>
            <p className="text-lg font-semibold">{step.title}</p>
            <p className="mt-1 text-sm leading-relaxed">{step.plain}</p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Under the hood</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{step.hood}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {step.tags.map((t) => (
                <span key={t} className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[10px] text-accent">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </li>
      ))}
    </ol>
    <div className="mt-4 rounded-2xl bg-ink p-5 text-white">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">Running underneath all eight steps</p>
      <p className="mt-2 text-sm leading-relaxed">{blueprintAlways.text}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {blueprintAlways.tags.map((t) => (
          <span key={t} className="rounded-full border border-white/20 px-2 py-0.5 font-mono text-[10px]">
            {t}
          </span>
        ))}
      </div>
    </div>
  </Sheet>
);

const OverviewSheet = ({ item, onClose }) => (
  <Sheet labelId="pay-overview" onClose={onClose} wide={false}>
    <BrandLogo id={item.name} size="lg" className="mb-4" />
    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
      {item.code} · {item.year} · Overview
    </p>
    <h3 id="pay-overview" className="mt-2 text-3xl font-semibold tracking-tight">
      {item.name}
    </h3>
    <p className="mt-1 text-sm text-accent">{item.owner}</p>
    <p className="mt-4 text-lg leading-relaxed">{item.text}</p>
    <p className="mt-6 text-sm text-muted">It follows the same eight steps as every other system. The six deep dives show them in full.</p>
  </Sheet>
);

const Payments = () => {
  const [open, setOpen] = useState(null);
  const [overview, setOverview] = useState(null);
  const [showBlueprint, setShowBlueprint] = useState(false);
  const close = useCallback(() => setOpen(null), []);
  const closeOverview = useCallback(() => setOverview(null), []);
  const closeBlueprint = useCallback(() => setShowBlueprint(false), []);
  const openSystem = useCallback((id) => setOpen(paymentSystems.find((s) => s.id === id)), []);

  // On phones, stories open this section's popups while the section itself is hidden.
  useEffect(() => {
    const on = (e) => openSystem(e.detail?.id);
    window.addEventListener("payments:open", on);
    return () => window.removeEventListener("payments:open", on);
  }, [openSystem]);

  useEffect(() => {
    const on = (e) => setOverview(paymentOverviews.find((o) => o.name === e.detail?.name) || null);
    window.addEventListener("payments:overview", on);
    return () => window.removeEventListener("payments:overview", on);
  }, []);

  return (
    <section id="payments" className="section !pt-10">
      <Reveal data-tour="payments" className="overflow-hidden rounded-[2rem] bg-ink text-white">
        <div className="p-3 pb-0 sm:p-5 sm:pb-0">
          <PayFilm onSystem={openSystem} onOverview={setOverview} />
        </div>
        <div className="grid items-center gap-6 p-6 sm:gap-10 sm:p-12">
          <div className="min-w-0">
            <div className="flex flex-wrap gap-1.5 font-mono text-xs sm:gap-2">
              {paymentsHero.tags.map((t, i) => (
                <span key={t} className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] sm:px-3 sm:text-xs ${i === 0 ? "bg-accent" : "border border-white/25"}`}>
                  {i === 0 && "● "}
                  {t}
                </span>
              ))}
            </div>
            <h3 className="mt-5 text-[2.6rem] font-semibold leading-none tracking-tight sm:mt-6 sm:text-7xl">
              How payments work, <em className="font-serif font-normal text-accent">globally.</em>
            </h3>
            <p className="mt-4 max-w-xl leading-relaxed text-white/70 sm:mt-6 sm:text-lg">
              <span className="sm:hidden">{paymentsHero.short}</span>
              <span className="hidden sm:inline">{paymentsHero.intro}</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-2 sm:mt-8 sm:gap-3">
              <button type="button" data-cursor="open" onClick={() => openSystem("upi")} className="rounded-full bg-accent px-5 py-2.5 sm:px-6 sm:py-3 text-sm font-medium transition hover:bg-white hover:text-ink">
                Start with UPI →
              </button>
              <button type="button" data-cursor="open" onClick={() => setShowBlueprint(true)} className="rounded-full border border-white/30 px-5 py-2.5 sm:px-6 sm:py-3 text-sm font-medium transition hover:bg-white hover:text-ink">
                <span className="sm:hidden">The 8 steps</span>
                <span className="hidden sm:inline">The 8 steps of any payment</span>
              </button>
            </div>
          </div>
        </div>

        <PhoneStack
          label="Six deep dives"
          dark
          className="px-7 pb-7 sm:p-0"
          gap="gap-3 sm:gap-px"
          grid="sm:grid sm:grid-cols-3 sm:bg-white/10 lg:grid-cols-6"
        >
          {paymentSystems.map((s) => (
            <button
              key={s.id}
              type="button"
              data-cursor="open"
              data-track="Payment system opened"
              data-track-label={s.name}
              onClick={() => setOpen(s)}
              className="group flex h-full w-full flex-col rounded-2xl bg-white/[0.06] p-5 text-left transition hover:bg-white/[0.1] focus-visible:bg-white/[0.1] focus-visible:outline-none sm:rounded-none sm:bg-ink sm:hover:bg-[#1c1c1c]"
            >
              <BrandLogo id={s.id} size="sm" className="self-start" />
              <PayRoute id={s.id} />
              <span className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-white/50">
                {s.country} · {s.year}
              </span>
              <span className="mt-1 text-lg font-semibold leading-tight">{s.name}</span>
              <span className="mt-1 flex-1 text-xs leading-relaxed text-white/55">{s.card}</span>
              <span className="mt-4 text-2xl font-semibold tracking-tight text-accent">{s.big}</span>
              <span className="text-[11px] text-white/50">{s.bigLabel}</span>
              <span className="mt-3 text-sm font-medium text-white/80 group-hover:text-white">Open →</span>
            </button>
          ))}
        </PhoneStack>
      </Reveal>

      <Reveal className="mt-5 rounded-3xl border border-line bg-surface p-6 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xl font-semibold">Nine more systems</p>
          <p className="text-sm text-muted">Each opens a one-page summary</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {paymentOverviews.map((o) => (
            <button key={o.name} type="button" onClick={() => setOverview(o)} className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-paper px-3 py-2 font-mono text-xs transition hover:border-accent hover:text-accent">
              <BrandLogo id={o.name} size="sm" className="-my-1 -ml-1.5 !h-6 !rounded-full !px-1.5 [&_img]:!h-3.5" />
              {o.code} · {o.name}
            </button>
          ))}
        </div>
      </Reveal>

      {open && createPortal(<CaseSheet system={open} onClose={close} />, document.body)}
      {overview && createPortal(<OverviewSheet item={overview} onClose={closeOverview} />, document.body)}
      {showBlueprint && <BlueprintSheet onClose={closeBlueprint} />}
    </section>
  );
};

export default Payments;
