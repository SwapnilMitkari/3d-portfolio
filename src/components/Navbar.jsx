import { useCallback, useEffect, useRef, useState } from "react";

import Avatar from "./Avatar";
import { createSynth, tourBlip } from "./synth";
import { guide, navLinks, profile, tourSteps } from "../data/content";

const STEP_MS = 5000;

// The guide pill follows whichever section is in the middle of the screen.
const useActiveSection = () => {
  const [active, setActive] = useState(guide[0].id);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    guide.forEach(({ id }) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  return guide.find((item) => item.id === active) || guide[0];
};

// Mini Swapnil's guided tour: scrolls to each step, highlights it, and narrates it.
const useTour = () => {
  const [step, setStep] = useState(null);
  const [playing, setPlaying] = useState(true);
  const synthRef = useRef(null);
  const last = tourSteps.length - 1;

  const start = useCallback(() => {
    if (!synthRef.current) synthRef.current = createSynth(0.3);
    setPlaying(true);
    setStep(0);
  }, []);

  const stop = useCallback(() => {
    setStep(null);
    synthRef.current?.ctx.close();
    synthRef.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener("tour:start", start);
    return () => window.removeEventListener("tour:start", start);
  }, [start]);

  // Each step: scroll to its target, highlight it, blip.
  useEffect(() => {
    if (step === null) return undefined;
    const node = document.querySelector(tourSteps[step].target);
    if (node) {
      const tall = node.offsetHeight > window.innerHeight * 0.7;
      node.scrollIntoView({ behavior: "smooth", block: tall ? "start" : "center" });
      node.classList.add("tour-spot");
    }
    tourBlip(synthRef.current);
    return () => node?.classList.remove("tour-spot");
  }, [step]);

  // Advance every few seconds while playing; stop at the last step.
  useEffect(() => {
    if (step === null || !playing || step === last) return undefined;
    const timer = setTimeout(() => setStep((s) => Math.min(s + 1, last)), STEP_MS);
    return () => clearTimeout(timer);
  }, [step, playing, last]);

  useEffect(() => {
    if (step === null) return undefined;
    const onKey = (e) => {
      // Leave keys to the story or a case card while one of them is open.
      if (document.querySelector('[aria-modal="true"]')) return;
      if (e.key === "Escape") stop();
      if (e.key === "ArrowRight") setStep((s) => Math.min(s + 1, last));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(s - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, stop, last]);

  return { step, playing, setPlaying, setStep, start, stop, last };
};

const TourPanel = ({ tour }) => {
  const { step, playing, setPlaying, setStep, stop, start, last } = tour;
  const current = tourSteps[step];

  return (
    <div
      role="dialog"
      aria-label="Mini Swapnil's tour"
      className="tour-in absolute left-1/2 top-2 z-40 w-[min(92vw,26rem)] -translate-x-1/2 rounded-3xl bg-ink p-4 text-white shadow-2xl"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white">
          <Avatar face className="h-8 w-8" />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-xs font-semibold">
            Step {step + 1} of {tourSteps.length} · {current.title}
          </p>
          <p className="text-[11px] text-white/60">Mini Swapnil's tour</p>
        </div>
        <button type="button" onClick={stop} className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs hover:bg-white/20" aria-label="End the tour">
          ✕
        </button>
      </div>

      <p key={step} className="tour-text mt-3 text-sm leading-relaxed text-white/90" aria-live="polite">
        {current.text}
      </p>

      <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/15">
        <span
          key={`${step}-${playing}`}
          className={`block h-full bg-accent ${playing && step !== last ? "tour-progress" : step === last ? "w-full" : "w-1/2"}`}
          style={{ animationDuration: `${STEP_MS}ms` }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => setStep(Math.max(step - 1, 0))} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm hover:bg-white/20" aria-label="Previous step">
            ‹
          </button>
          {step === last ? (
            <button type="button" onClick={start} className="flex h-8 items-center justify-center rounded-full bg-white px-3 text-xs font-semibold text-ink" aria-label="Restart the tour">
              ↺ Again
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs text-ink"
              aria-label={playing ? "Pause the tour" : "Play the tour"}
            >
              {playing ? "❚❚" : "▶"}
            </button>
          )}
          <button type="button" onClick={() => setStep(Math.min(step + 1, last))} className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm hover:bg-white/20" aria-label="Next step">
            ›
          </button>
        </div>

        {current.action === "story" ? (
          <button
            type="button"
            data-cursor="play"
            onClick={() => {
              setPlaying(false);
              window.dispatchEvent(new Event("story:open"));
            }}
            className="cta-ping relative rounded-full bg-accent px-4 py-1.5 text-xs font-semibold"
          >
            ▶ Play the story
          </button>
        ) : step === last ? (
          <a href={`mailto:${profile.email}`} className="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold">
            Say hello
          </a>
        ) : null}
      </div>
    </div>
  );
};

const Navbar = () => {
  const current = useActiveSection();
  const tour = useTour();
  const touring = tour.step !== null;

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3 sm:px-10">
        <a href="#home" className="py-1.5 text-lg font-semibold tracking-tight">
          {profile.firstName[0]}.{profile.lastName}
        </a>

        <button
          type="button"
          data-cursor="tour"
          onClick={tour.start}
          className="flex min-w-0 items-center gap-3 rounded-full bg-ink py-1.5 pl-1.5 pr-3 text-left text-white shadow-lg transition hover:scale-[1.02] sm:min-w-[260px]"
          aria-label="Take the guided tour"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white">
            <Avatar face className="h-7 w-7" />
          </span>
          <span className="hidden min-w-0 flex-1 leading-tight sm:block">
            <span className="block truncate text-xs font-semibold">{current.title}</span>
            <span className="block truncate text-[11px] text-white/60">Tap for a 1-minute tour</span>
          </span>
          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold sm:hidden">Tour</span>
          <span className="guide-ring hidden h-4 w-4 shrink-0 rounded-full border-2 border-white/20 border-t-accent sm:block" aria-hidden="true" />
        </button>

        <nav className="hidden items-center gap-7 text-sm text-muted md:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-ink">
              {link.label}
            </a>
          ))}
          <a href="#contact" className="btn-dark !py-2">
            Say hello
          </a>
        </nav>

        <a href="#contact" className="btn-dark !px-4 !py-2 md:hidden">
          Hello
        </a>

        {touring && <TourPanel tour={tour} />}
      </div>
    </header>
  );
};

export default Navbar;
