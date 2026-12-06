import { useCallback, useEffect, useRef, useState } from "react";
import useBackToClose from "./useBackToClose";

import BrandLogo, { logosFor } from "./BrandLogo";
import ExperimentScene from "./ExperimentScene";
import Reveal from "./Reveal";
import Swipe from "./Swipe";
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
  const close = useCallback(() => setOpen(null), []);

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
              {/* Phones: one live screen beside the headline, at about half size. */}
              <div className="h-[10.5rem] w-[5.8rem] shrink-0 -rotate-3 sm:hidden" aria-hidden="true">
                <div className="phone origin-top-left scale-[0.55]">
                  <ExperimentScene scene="split" />
                </div>
              </div>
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
          <div className="hidden min-w-0 justify-center pb-8 pt-2 sm:flex" aria-hidden="true">
            {featured.map((e, i) => (
              <div key={e.scene} className={fan[i]}>
                <div className="phone">
                  <ExperimentScene scene={e.scene} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <Swipe
          label="Eight concepts"
          dark
          className="px-7 pb-7 sm:p-0"
          bleed="-mx-7 px-7 scroll-px-7"
          gap="gap-3 sm:gap-px"
          item="w-[66%]"
          grid="sm:grid sm:grid-cols-4 sm:bg-white/10"
        >
          {experiments.map((e) => (
            <button
              key={e.brand}
              type="button"
              data-cursor="open"
              onClick={() => setOpen(e)}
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
        </Swipe>
      </Reveal>
      <p className="mt-3 text-xs text-muted">Speculative practice. Not affiliated with any of these brands. Logos belong to their companies.</p>

      {open && <ConceptSheet concept={open} onClose={close} />}
    </section>
  );
};

export default Playground;
