import { useEffect, useRef, useState } from "react";

import Archive from "./Archive";
import Reveal from "./Reveal";
import { path } from "../data/content";

// Official logos where we have them; trademarks belong to their owners.
const orgLogos = {
  "Masters' Union": { file: "mastersunion.png", alt: "Masters' Union University" },
  "RBL Bank": { file: "rbl.png", alt: "RBL Bank, Emirates NBD" },
  QuickFarm: { file: "quickfarm.png", alt: "QuickFarm, Fresh & Organic", round: true },
  "PICT, Pune": { file: "pict.jpg", alt: "Pune Institute of Computer Technology", round: true },
};

const Logo = ({ org, className = "" }) => {
  const logo = orgLogos[org];
  if (!logo) return <Mark org={org} />;
  return (
    <span className={`flex h-12 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-line ${logo.round ? "w-12 p-0.5" : "w-[7.5rem] px-2.5"} ${className}`}>
      <img src={`${import.meta.env.BASE_URL}logos/${logo.file}`} alt={logo.alt} loading="lazy" decoding="async" className={`max-h-full w-auto object-contain ${logo.round ? "h-full rounded-full" : "h-7"}`} />
    </span>
  );
};

// Text badge for organisations without a logo file.
const Mark = ({ org }) => {
  const initials = org
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink font-mono text-sm font-medium text-white" aria-hidden="true">
      {initials}
    </span>
  );
};

// Oldest first, so the line climbs left to right: from college to now.
const climb = [...path].sort((a, b) => a.since - b.since);
const last = climb.length - 1;

// The staircase: each stop sits one step up and to the right. Drawn at the real pixel width.
const H = 200;
const pointY = (i) => 180 - i * 18;

const Path = () => {
  const ref = useRef(null);
  const boxRef = useRef(null);
  const [width, setWidth] = useState(1000);
  const [active, setActive] = useState(0);
  const [started, setStarted] = useState(false);
  const [auto, setAuto] = useState(true);

  // Start the climb when the section comes into view. Reduced motion lands straight on "now".
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActive(last);
      setAuto(false);
      setStarted(true);
      return undefined;
    }
    const node = ref.current;
    if (!node) return undefined;
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setStarted(true), { threshold: 0.35 });
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // One step up every 0.9 seconds, stopping at the top.
  useEffect(() => {
    if (!started || !auto || active >= last) return undefined;
    const timer = setTimeout(() => setActive((i) => i + 1), active === 0 ? 700 : 900);
    return () => clearTimeout(timer);
  }, [started, auto, active]);

  useEffect(() => {
    const node = boxRef.current;
    if (!node) return undefined;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(node);
    return () => ro.disconnect();
  }, []);

  const pointX = (i) => (width * (i + 0.5)) / climb.length;
  const stairs = climb.map((_, i) => (i === 0 ? `M ${pointX(0)} ${pointY(0)}` : `H ${pointX(i)} V ${pointY(i)}`)).join(" ");

  const choose = (i) => {
    setAuto(false);
    setActive(i);
  };

  const step = climb[active];
  const progress = started ? (active / last) * 100 : 0;

  return (
    <section id="path" className="section">
      <Reveal className="grid gap-6 md:grid-cols-2 md:items-end">
        <div>
          <p className="eyebrow">Nearly six years</p>
          <h3 className="title">
            The <em>path.</em>
          </h3>
        </div>
        <p className="text-lg text-muted md:max-w-md md:justify-self-end">
          A startup of my own, then nearly six years at one bank, from trainee to AVP. Now back in the classroom. The titles changed. The work kept getting closer to the customer.
        </p>
      </Reveal>

      <div ref={ref} className="mt-6">
        <div ref={boxRef} className="relative" style={{ height: H }}>
          <svg viewBox={`0 0 ${width} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <path d={stairs} fill="none" stroke="currentColor" strokeWidth="2" className="text-line" />
            <path
              d={stairs}
              pathLength="100"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              className="text-accent transition-[stroke-dashoffset] duration-700 ease-out"
              style={{ strokeDasharray: 100, strokeDashoffset: 100 - progress }}
            />
          </svg>

          <ol className="absolute inset-0" aria-label="Career path, oldest first">
            {climb.map((s, i) => {
              const reached = started && i <= active;
              const isActive = started && i === active;
              return (
                <li key={s.role} className="absolute" style={{ left: pointX(i), top: pointY(i) }}>
                  {/* A small target centred on the stop; the label floats above it, clear of the line. */}
                  <button
                    type="button"
                    onClick={() => choose(i)}
                    onMouseEnter={() => choose(i)}
                    onFocus={() => choose(i)}
                    aria-pressed={isActive}
                    aria-label={`${Math.floor(s.since / 100)} ${s.short}: ${s.role}, ${s.org}, ${s.period}`}
                    className="group absolute left-0 top-0 flex h-11 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                  >
                    <span className="pointer-events-none absolute bottom-[calc(50%+14px)] left-1/2 w-max -translate-x-1/2 text-center" aria-hidden="true">
                      <span className={`block font-mono text-[11px] leading-tight transition-colors ${isActive ? "text-accent" : "text-muted"}`}>{Math.floor(s.since / 100)}</span>
                      <span className={`mt-0.5 block whitespace-nowrap text-xs font-semibold leading-tight transition-colors lg:text-sm ${reached ? "text-ink" : "text-ink/40"}`}>{s.short}</span>
                    </span>
                    <span
                      className={`block rounded-full border-2 transition-all duration-300 ${
                        isActive ? "h-5 w-5 border-accent bg-accent shadow-[0_0_0_6px_rgba(225,38,45,0.15)]" : reached ? "h-3.5 w-3.5 border-accent bg-surface" : "h-3.5 w-3.5 border-line bg-surface group-hover:border-ink"
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* The stop the line has reached, in one card. */}
        <div key={step.role} className="caption-in mt-2 grid items-center gap-4 rounded-3xl border border-line bg-surface p-5 md:grid-cols-[auto_1fr_1.4fr_auto] md:gap-6 md:p-6">
          <Logo org={step.org} />
          <div>
            <p className="text-lg font-semibold leading-tight">{step.org}</p>
            <p className="mt-1 text-sm font-medium text-accent2">{step.role}</p>
          </div>
          <p className="text-sm leading-relaxed text-muted">{step.note}</p>
          <span className={`justify-self-start whitespace-nowrap rounded-full px-3 py-1 font-mono text-xs md:justify-self-end ${step.now ? "bg-accent-soft text-accent" : "bg-paper text-muted ring-1 ring-line"}`}>
            {step.now && "● "}
            {step.period}
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="font-mono text-[11px] text-muted">
            {active + 1} / {climb.length} · hover or tap any step
          </p>
          <Archive />
        </div>
      </div>
    </section>
  );
};

export default Path;
