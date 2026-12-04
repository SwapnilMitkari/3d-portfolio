import { useCallback, useEffect, useRef, useState } from "react";
import useBackToClose from "./useBackToClose";

import BrandLogo from "./BrandLogo";
import Reveal from "./Reveal";
import Swipe from "./Swipe";
import { blueprint, blueprintAlways, globeArcs, globePins, paymentOverviews, paymentsHero, paymentSystems } from "../data/payments";

const pad = (n) => String(n).padStart(2, "0");

// A hand-drawn style globe with payment arcs between the six deep dives.
// It holds the spot for the illustration that will be generated later.
const Globe = ({ onPick }) => {
  const at = Object.fromEntries(globePins.map((p) => [p.id, p]));
  return (
    <svg viewBox="85 40 370 340" className="h-auto w-full" role="img" aria-label="A globe with payment routes between India, China, Brazil, Kenya, the USA and the card networks">
      <defs>
        <radialGradient id="globe-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#E1262D" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#E1262D" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="260" cy="210" r="200" fill="url(#globe-glow)" />
      <g className="globe-spin" fill="none" stroke="#fff" strokeOpacity="0.16">
        <ellipse cx="260" cy="210" rx="52" ry="150" />
        <ellipse cx="260" cy="210" rx="105" ry="150" />
        <ellipse cx="260" cy="135" rx="132" ry="22" />
        <ellipse cx="260" cy="285" rx="132" ry="22" />
        <line x1="110" y1="210" x2="410" y2="210" />
      </g>
      <circle cx="260" cy="210" r="150" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" />
      {globeArcs.map(([a, b], i) => {
        const p = at[a];
        const q = at[b];
        const mx = (p.x + q.x) / 2;
        const my = Math.min(p.y, q.y) - 45;
        return <path key={`${a}-${b}`} d={`M${p.x} ${p.y} Q${mx} ${my} ${q.x} ${q.y}`} fill="none" stroke="#E1262D" strokeWidth="1.6" strokeDasharray="5 5" className="globe-arc" style={{ animationDelay: `${i * -0.6}s` }} />;
      })}
      {globePins.map((p, i) => (
        <g key={p.id} className="cursor-pointer" onClick={() => onPick(p.id)}>
          <circle cx={p.x} cy={p.y} r="12" fill="#E1262D" opacity="0.25" className="globe-ping" style={{ animationDelay: `${i * 0.4}s`, transformOrigin: `${p.x}px ${p.y}px` }} />
          <circle cx={p.x} cy={p.y} r="6" fill={p.id === "upi" ? "#E1262D" : "#fff"} stroke="#111" strokeWidth="2" />
          <text x={p.x + 10} y={p.y - 9} fill="#fff" fontSize="12" fontFamily="JetBrains Mono, monospace">
            {p.label}
          </text>
        </g>
      ))}
    </svg>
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

  return (
    <section id="payments" className="section !pt-10">
      <Reveal data-tour="payments" className="overflow-hidden rounded-[2rem] bg-ink text-white">
        <div className="grid items-center gap-6 p-6 sm:gap-10 sm:p-12 lg:grid-cols-[1.1fr_1fr]">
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
          <div className="mx-auto w-full min-w-0 max-w-[19rem] rounded-3xl border border-white/10 bg-white/[0.03] p-2 sm:max-w-none sm:p-3">
            <Globe onPick={openSystem} />
            <p className="px-3 pb-2 text-center font-mono text-[10px] text-white/45">Tap a city to open its case</p>
          </div>
        </div>

        <Swipe
          label="Six deep dives"
          dark
          className="px-7 pb-7 sm:p-0"
          bleed="-mx-7 px-7 scroll-px-7"
          gap="gap-3 sm:gap-px"
          item="w-[62%]"
          grid="sm:grid sm:grid-cols-3 sm:bg-white/10 lg:grid-cols-6"
        >
          {paymentSystems.map((s) => (
            <button
              key={s.id}
              type="button"
              data-cursor="open"
              onClick={() => setOpen(s)}
              className="group flex h-full w-full flex-col rounded-2xl bg-white/[0.06] p-5 text-left transition hover:bg-white/[0.1] focus-visible:bg-white/[0.1] focus-visible:outline-none sm:rounded-none sm:bg-ink sm:hover:bg-[#1c1c1c]"
            >
              <BrandLogo id={s.id} size="sm" className="self-start" />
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
        </Swipe>
      </Reveal>

      <Reveal className="mt-5 rounded-3xl border border-line bg-surface p-6 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xl font-semibold">Nine more on the map</p>
          <p className="text-sm text-muted">Each opens a one-page summary</p>
        </div>
        <div className="no-scrollbar -mx-6 mt-4 flex gap-2 overflow-x-auto px-6 sm:mx-0 sm:flex-wrap sm:px-0">
          {paymentOverviews.map((o) => (
            <button key={o.name} type="button" onClick={() => setOverview(o)} className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-paper px-3 py-2 font-mono text-xs transition hover:border-accent hover:text-accent">
              <BrandLogo id={o.name} size="sm" className="-my-1 -ml-1.5 !h-6 !rounded-full !px-1.5 [&_img]:!h-3.5" />
              {o.code} · {o.name}
            </button>
          ))}
        </div>
      </Reveal>

      {open && <CaseSheet system={open} onClose={close} />}
      {overview && <OverviewSheet item={overview} onClose={closeOverview} />}
      {showBlueprint && <BlueprintSheet onClose={closeBlueprint} />}
    </section>
  );
};

export default Payments;
