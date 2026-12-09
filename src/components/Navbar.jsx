import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import Avatar from "./Avatar";
import { createSynth, tourBlip } from "./synth";
import { guide, navLinks, profile, tourSteps } from "../data/content";
import { isPhone } from "./StoryMode";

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
// It pauses whenever the visitor does something else: opens a popup or the story, switches apps,
// locks the phone, or scrolls on their own.
const useTour = () => {
  const [step, setStep] = useState(null);
  const [playing, setPlaying] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const synthRef = useRef(null);
  const last = tourSteps.length - 1;

  const start = useCallback(() => {
    // On phones the long sections live in stories, so the tour is the stories.
    if (isPhone()) {
      window.dispatchEvent(new CustomEvent("stories:open"));
      return;
    }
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

  // Scroll the step's target so it starts just below the tour panel, never underneath it.
  const scrollToStep = useCallback((index, smooth = true) => {
    const node = document.querySelector(tourSteps[index].target);
    if (!node) return null;
    const header = document.querySelector("header")?.getBoundingClientRect();
    const panel = document.querySelector("[data-tour-panel]")?.getBoundingClientRect();
    const docked = panel && panel.top > window.innerHeight / 2; // phone: panel sits at the bottom
    const cover = Math.max(header?.bottom || 0, !docked && panel ? panel.bottom : 0) + 12;
    const floor = (docked ? panel.top : window.innerHeight) - 12;
    const rect = node.getBoundingClientRect();
    const room = floor - cover;
    // Short targets sit in the middle of the free space; tall ones start at its top.
    const offset = rect.height < room ? cover + (room - rect.height) / 2 : cover;
    window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - offset), behavior: smooth ? "smooth" : "auto" });
    return node;
  }, []);

  // Each step: scroll to its target, highlight it, blip.
  useEffect(() => {
    if (step === null) return undefined;
    // Wait a frame so the panel has its final size for this step's text.
    let node = null;
    const frame = requestAnimationFrame(() => {
      node = scrollToStep(step);
      node?.classList.add("tour-spot");
    });
    // Content can shift while the scroll runs (sections fading in, images loading): re-aim once it settles.
    const settle = setTimeout(() => scrollToStep(step), 900);
    tourBlip(synthRef.current);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      node?.classList.remove("tour-spot");
    };
  }, [step, scrollToStep]);

  // Rotating the phone or resizing the window re-aims the current step.
  useEffect(() => {
    if (step === null) return undefined;
    let timer;
    let width = window.innerWidth;
    const onResize = () => {
      // Phones resize the height when the address bar slides; only a width change needs re-aiming.
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      clearTimeout(timer);
      timer = setTimeout(() => scrollToStep(step, false), 250);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, [step, scrollToStep]);

  // Any popup (the story, a case, a concept) pauses the tour and hides its panel.
  useEffect(() => {
    if (step === null) return undefined;
    const check = () => {
      const open = Boolean(document.querySelector('[aria-modal="true"]'));
      setModalOpen(open);
      if (open) setPlaying(false);
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [step]);

  // Switching apps, locking the phone or hiding the tab pauses it too.
  useEffect(() => {
    if (step === null) return undefined;
    const onHide = () => document.hidden && setPlaying(false);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onHide);
    };
  }, [step]);

  // Scrolling by hand means the visitor has taken over: pause, and let them press play to carry on.
  useEffect(() => {
    if (step === null || !playing) return undefined;
    const onManual = (e) => {
      if (e.target instanceof Element && e.target.closest("[data-tour-panel]")) return;
      setPlaying(false);
    };
    window.addEventListener("wheel", onManual, { passive: true });
    window.addEventListener("touchmove", onManual, { passive: true });
    return () => {
      window.removeEventListener("wheel", onManual);
      window.removeEventListener("touchmove", onManual);
    };
  }, [step, playing]);

  // Advance every few seconds while playing; stop at the last step.
  useEffect(() => {
    if (step === null || !playing || modalOpen || step === last) return undefined;
    const timer = setTimeout(() => setStep((s) => Math.min(s + 1, last)), STEP_MS);
    return () => clearTimeout(timer);
  }, [step, playing, modalOpen, last]);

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

  return { step, playing, setPlaying, setStep, start, stop, last, modalOpen };
};

const TourPanel = ({ tour }) => {
  const { step, playing, setPlaying, setStep, stop, start, last } = tour;
  const current = tourSteps[step];

  // Docked at the bottom (phones) or bottom-right (larger screens), so the section being shown
  // stays clear above it. Rendered into <body> so it is fixed to the screen.
  return createPortal(
    <div className="pointer-events-none fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center sm:inset-x-auto sm:bottom-6 sm:right-6">
    <div
      role="dialog"
      aria-label="Mini Swapnil's tour"
      data-tour-panel
      className="tour-in pointer-events-auto w-full max-w-[26rem] rounded-3xl bg-ink p-3 text-white shadow-2xl sm:p-4"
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

      <p key={step} className="tour-text mt-2 text-[13px] leading-snug text-white/90 sm:mt-3 sm:text-sm sm:leading-relaxed" aria-live="polite">
        {current.text}
      </p>

      <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/15 sm:mt-4">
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
            ▶ Play the film
          </button>
        ) : step === last ? (
          <a href={`mailto:${profile.email}`} className="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold">
            Say hello
          </a>
        ) : null}
      </div>
    </div>
    </div>,
    document.body
  );
};

// Every page load is a first visit: mini Swapnil introduces himself within a second
// and offers the tour. Once the visitor answers (or scrolls away), he steps back into
// the nav pill until the next load. Nothing is stored, so a refresh greets again.
const markGreeted = () => {
  window.__guideGreeted = true;
  window.dispatchEvent(new Event("guide:greeted"));
};

const Greeter = ({ onStart, hidden }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (window.__guideGreeted) return undefined;
    const timer = setTimeout(() => setShow(true), 900);
    return () => clearTimeout(timer);
  }, []);

  // Scrolling well past the hero counts as "I'll explore myself".
  useEffect(() => {
    if (!show) return undefined;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.9) {
        setShow(false);
        markGreeted();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [show]);

  if (!show || hidden) return null;

  const answer = (start) => {
    setShow(false);
    markGreeted();
    if (start) onStart();
  };

  return (
    <div
      role="dialog"
      aria-labelledby="greeter-title"
      className="greeter-in fixed inset-x-3 top-[4.25rem] z-40 sm:absolute sm:inset-x-auto sm:left-1/2 sm:top-full sm:mt-3 sm:w-[22rem] sm:-translate-x-1/2"
    >
      <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 rounded-sm bg-ink" aria-hidden="true" />
      <div className="relative flex gap-4 rounded-3xl bg-ink p-4 text-white shadow-2xl sm:p-5">
        <span className="avatar-bob flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white">
          <Avatar face className="h-14 w-14" />
        </span>
        <div className="min-w-0">
          <p id="greeter-title" className="font-semibold">
            Hi, I'm mini Swapnil <span className="greeter-wave inline-block">👋</span>
          </p>
          <p className="mt-1 text-sm leading-snug text-white/75">I know Swapnil's work best. Want a 1-minute tour? I'll scroll, you just watch.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" data-cursor="tour" onClick={() => answer(true)} className="rounded-full bg-accent px-4 py-2 text-sm font-semibold transition hover:bg-white hover:text-ink">
              ▶ Show me around
            </button>
            <button type="button" onClick={() => answer(false)} className="rounded-full px-3 py-2 text-sm text-white/70 underline-offset-4 hover:text-white hover:underline">
              I'll explore
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const useGreeted = () => {
  const [greeted, setGreeted] = useState(true);
  useEffect(() => {
    setGreeted(Boolean(window.__guideGreeted));
    const done = () => setGreeted(true);
    window.addEventListener("guide:greeted", done);
    return () => window.removeEventListener("guide:greeted", done);
  }, []);
  return greeted;
};

const Navbar = () => {
  const current = useActiveSection();
  const greeted = useGreeted();
  const tour = useTour();
  const touring = tour.step !== null;

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3 sm:px-10">
        <a href="#home" className="py-1.5 text-lg font-semibold tracking-tight">
          {profile.firstName[0]}.{profile.lastName}
        </a>

        <div className="relative min-w-0">
        <button
          type="button"
          data-cursor="tour"
          onClick={tour.start}
          className="flex min-w-0 items-center gap-3 rounded-full bg-ink py-1.5 pl-1.5 pr-3 text-left text-white shadow-lg transition hover:scale-[1.02] sm:min-w-[260px]"
        >
          <span className={`${greeted ? "" : "guide-face"} relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white`}>
            <Avatar face className="h-7 w-7" />
          </span>
          <span className="hidden min-w-0 flex-1 leading-tight sm:block">
            <span className="block truncate text-xs font-semibold">{current.title}</span>
            <span className="block truncate text-[11px] text-white/60">Tap for a 1-minute tour</span>
          </span>
          <span className="text-left text-[11px] font-semibold leading-tight sm:hidden">
            Mini tour
            <span className="block text-[10px] font-normal text-white/60">1 min ▶</span>
          </span>
          <span className="guide-ring hidden h-4 w-4 shrink-0 rounded-full border-2 border-white/20 border-t-accent sm:block" aria-hidden="true" />
        </button>
          <Greeter onStart={tour.start} hidden={touring} />
        </div>

        <nav className="hidden items-center gap-7 text-sm text-muted md:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-ink">
              {link.label}
            </a>
          ))}
          <button type="button" onClick={() => window.dispatchEvent(new Event("quick:open"))} className="rounded-full px-3 py-2 font-medium text-ink ring-1 ring-line transition hover:ring-ink">
            ⏱ 60-sec view
          </button>
          <a href="#contact" className="btn-dark !py-2">
            Say hello
          </a>
        </nav>

        <a href="#contact" className="btn-dark !px-4 !py-2 md:hidden">
          Hello
        </a>

        {touring && !tour.modalOpen && <TourPanel tour={tour} />}
      </div>
    </header>
  );
};

export default Navbar;
