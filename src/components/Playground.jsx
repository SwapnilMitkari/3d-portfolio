import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import useBackToClose from "./useBackToClose";

import BrandLogo, { logosFor } from "./BrandLogo";
import ExperimentScene from "./ExperimentScene";
import Reveal from "./Reveal";
import PhoneStack from "./PhoneStack";
import { experiments } from "../data/experiments";

// The three phones fanned out in the hero card.
const featured = ["split", "gate", "spice"].map((scene) => experiments.find((e) => e.scene === scene));
const fan = ["-rotate-6 translate-y-6", "z-10 -mx-6 scale-105", "rotate-6 translate-y-6"];

const rows = [
  ["What", "what"],
  ["Why", "why"],
  ["UX", "ux"],
];

const ConceptSheet = ({ concept, onClose }) => {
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
        aria-labelledby="concept-title"
        className="relative grid max-h-[92vh] w-full min-w-0 max-w-3xl overflow-y-auto rounded-t-3xl bg-surface shadow-2xl sm:rounded-3xl md:grid-cols-[auto_1fr]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center p-8" style={{ background: concept.soft }}>
          <div className="phone phone-lg">
            <ExperimentScene scene={concept.scene} />
          </div>
        </div>
        <div className="p-7 sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              {logosFor[concept.brand] ? <BrandLogo id={concept.brand} /> : <span className="h-2.5 w-2.5 rounded-full" style={{ background: concept.tint }} />}
              Concept for {concept.brand}
            </p>
            <button ref={closeRef} type="button" onClick={onClose} className="rounded-full border border-line px-3 py-1 text-sm hover:border-ink">
              Close ✕
            </button>
          </div>
          <h3 id="concept-title" className="mt-3 text-3xl font-semibold tracking-tight">
            {concept.title}
          </h3>
          <dl className="mt-6 grid gap-5">
            {rows.map(([label, key]) => (
              <div key={key}>
                <dt className={`font-mono text-[11px] uppercase tracking-[0.18em] ${key === "ux" ? "text-accent" : "text-muted"}`}>
                  {key === "ux" ? "How the UX changes" : label}
                </dt>
                <dd className={`mt-1 leading-relaxed ${key === "ux" ? "text-lg font-medium" : "text-muted"}`}>{concept[key]}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-xs text-muted">Speculative practice. Not affiliated with {concept.brand}.</p>
        </div>
      </article>
    </div>
  );
};

const Playground = () => {
  const [open, setOpen] = useState(null);
  const [peek, setPeek] = useState(null); // the concept under the pointer plays on the middle phone
  const close = useCallback(() => setOpen(null), []);

  // On phones, stories open this section's popups while the section itself is hidden.
  useEffect(() => {
    const on = (e) => setOpen(experiments.find((x) => x.brand === e.detail?.brand) || null);
    window.addEventListener("concept:open", on);
    return () => window.removeEventListener("concept:open", on);
  }, []);

  return (
    <section id="playground" className="section">
      <Reveal className="overflow-hidden rounded-[2rem] bg-ink text-white">
        <div className="grid items-center gap-6 p-6 sm:gap-10 sm:p-12 lg:grid-cols-[1fr_1.05fr]">
          <div className="min-w-0">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/50">On the side · Playground</p>
            <div className="mt-4 flex items-center gap-4 sm:mt-5 sm:block">
              <h3 className="min-w-0 flex-1 text-[2.3rem] font-semibold leading-none tracking-tight sm:text-6xl">
                Eight everyday apps, and what they <em className="font-serif font-normal text-accent">still miss.</em>
              </h3>
            </div>
            <p className="mt-4 max-w-lg leading-relaxed text-white/70 sm:mt-6 sm:text-lg">
              <span className="sm:hidden">Small everyday pains these apps still miss, and how I would fix them.</span>
              <span className="hidden sm:inline">Concept screens for apps I use every day. Each one is a small pain these apps still miss, like the wrong pickup gate or a hidden EMI fee, and what I would change as their product manager.</span>
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5 font-mono text-xs sm:mt-8 sm:gap-2">
              {["What it is", "Why it matters", "How the UX changes"].map((label, i) => (
                <span key={label} className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] sm:px-3 sm:text-xs ${i === 2 ? "bg-accent" : "border border-white/25"}`}>
                  {label}
                </span>
              ))}
            </div>
          </div>
          {/* The same three phones on every screen. Phones get them scaled down, under the text. */}
          <div className="flex min-w-0 justify-center pb-8 pt-2 max-sm:-my-14 max-sm:scale-[0.62] max-[379px]:-my-16 max-[379px]:scale-[0.54]" aria-hidden="true">
            {featured.map((e, i) => (
              <div key={e.scene} className={fan[i]}>
                <div className="phone">
                  <ExperimentScene key={i === 1 ? peek || e.scene : e.scene} scene={i === 1 && peek ? peek : e.scene} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <PhoneStack
          label="Eight concepts"
          dark
          className="px-7 pb-7 sm:p-0"
          gap="gap-3 sm:gap-px"
          grid="sm:grid sm:grid-cols-4 sm:bg-white/10"
        >
          {experiments.map((e) => (
            <button
              key={e.brand}
              type="button"
              data-cursor="open"
              data-track="Concept opened"
              data-track-label={e.brand}
              onClick={() => setOpen(e)}
              onMouseEnter={() => setPeek(e.scene)}
              onFocus={() => setPeek(e.scene)}
              className="group flex h-full w-full flex-col rounded-2xl bg-white/[0.06] p-5 text-left transition hover:bg-white/[0.1] focus-visible:bg-white/[0.1] focus-visible:outline-none sm:rounded-none sm:bg-ink sm:hover:bg-[#1c1c1c]"
            >
              <span className="flex h-6 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/50">
                {logosFor[e.brand] ? (
                  <BrandLogo id={e.brand} size="sm" />
                ) : (
                  <span className="h-2 w-2 rounded-full ring-1 ring-white/40" style={{ background: e.tint }} />
                )}
                {!logosFor[e.brand] && <span>{e.brand}</span>}
              </span>
              <span className="mt-3 font-semibold leading-snug">{e.title}</span>
              <span className="mt-2 flex-1 text-xs leading-relaxed text-white/55">{e.why}</span>
              <span className="mt-4 text-sm font-medium text-white/80 group-hover:text-white">See the concept →</span>
            </button>
          ))}
        </PhoneStack>
      </Reveal>
      <p className="mt-3 text-xs text-muted">Speculative practice. Not affiliated with any of these brands. Logos belong to their companies.</p>

      {open && createPortal(<ConceptSheet concept={open} onClose={close} />, document.body)}
    </section>
  );
};

export default Playground;
