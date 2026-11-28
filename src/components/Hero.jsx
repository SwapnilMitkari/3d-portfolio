import { useEffect, useState } from "react";

import Avatar from "./Avatar";
import StoryPlayer from "./StoryPlayer";
import { profile, story } from "../data/content";

// Live cursor position, shown like a design tool's coordinate readout.
const Coords = () => {
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let frame = 0;
    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setPos({ x: Math.round(e.clientX), y: Math.round(e.clientY) }));
    };
    window.addEventListener("mousemove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <span className="font-mono text-xs text-muted">
      x {pos.x}&nbsp;&nbsp;y {pos.y}
    </span>
  );
};

// A crowd of grey dots with one red dot: the customer the product is built for.
const Crowd = () => (
  <div className="grid grid-cols-8 gap-3" aria-hidden="true">
    {Array.from({ length: 32 }, (_, i) => (
      <span key={i} className={`h-3 w-3 rounded-full ${i === 19 ? "story-pulse bg-accent" : "bg-ink/20"}`} />
    ))}
  </div>
);

const Hero = () => {
  const [storyOpen, setStoryOpen] = useState(false);
  const storySeconds = (story.length * 5).toString();

  return (
    <section id="home" className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ backgroundImage: "radial-gradient(circle at 70% 20%, rgba(225,38,45,0.08), transparent 45%)" }}
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl gap-14 px-6 pb-10 pt-16 sm:px-10 md:grid-cols-[1.35fr_1fr] md:items-center md:pt-24">
        <div>
          <div className="flex animate-fade-up flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-2 rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-xs">
              <span className="h-3 w-3 rounded-sm bg-accent" />
              {profile.origin}
            </span>
            <span className="font-serif text-lg italic text-accent">{profile.originNote}</span>
          </div>

          <h1 className="mt-4 animate-fade-up text-5xl font-semibold leading-[1.02] tracking-tight [animation-delay:100ms] sm:text-7xl">
            <span className="border-b-2 border-dotted border-accent/50 pb-1">{profile.firstName}</span>{" "}
            <span className="text-ink/80">turns</span>
            <span className="mt-3 block text-ink/80">
              <span className="relative inline-block">
                <span className="relative z-10 border border-accent/60 bg-accent/5 px-1.5">customer pain</span>
                {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((spot) => (
                  <span key={spot} className={`absolute z-20 h-2 w-2 border border-accent bg-surface ${spot}`} aria-hidden="true" />
                ))}
                <span className="absolute -top-3 left-3 z-20 hidden whitespace-nowrap rounded bg-accent px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none tracking-normal text-white sm:inline">
                  8 lakh+ users
                </span>
                <span
                  className="avatar-bob absolute -bottom-2 left-full z-30 ml-1 hidden sm:block"
                  aria-hidden="true"
                >
                  <Avatar className="h-20 w-auto sm:h-24" />
                </span>
              </span>
            </span>
            <span className="block text-ink/80">
              into products that feel{" "}
              <em className="bg-[linear-gradient(transparent_60%,rgba(225,38,45,0.22)_60%)] px-1 font-serif font-normal text-ink">
                effortless.
              </em>
            </span>
          </h1>

          <div className="mt-10 flex animate-fade-up items-start gap-3 [animation-delay:200ms]">
            <span className="mt-1 flex flex-col items-center font-mono text-[10px] text-accent" aria-hidden="true">
              <span className="h-5 w-px bg-accent" />
              6+ yrs
            </span>
            <p className="max-w-xl text-lg leading-relaxed text-muted">
              Most product problems start as a customer complaint. I find the pain, trace it to its root cause, and ship the fix, from failed payments to slow partner onboarding. Six years building products, from trainee to AVP.
            </p>
          </div>

          <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-5 [animation-delay:300ms]">
            <a href="#work" className="btn-dark !bg-accent !px-6 !py-3 hover:!bg-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">▶</span>
              Open the case files
              <span className="border-l border-white/30 pl-3 text-white/70">5</span>
            </a>
            <a href="#beyond" className="text-sm font-medium text-accent hover:underline">
              or meet the person behind them →
            </a>
          </div>
        </div>

        <div className="animate-fade-up rounded-3xl border border-line bg-surface/80 p-6 shadow-sm backdrop-blur [animation-delay:250ms]">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">One customer in the crowd</p>
          <div className="mt-8 flex justify-center">
            <Crowd />
          </div>
          <button
            type="button"
            onClick={() => setStoryOpen(true)}
            className="mt-10 flex w-full items-center justify-center gap-3 rounded-full bg-paper px-4 py-3 text-sm font-medium text-accent transition hover:bg-accent-soft"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[10px] text-white">▶</span>
            Who was it built for?
            <span className="font-mono text-xs text-muted">{storySeconds}s</span>
          </button>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-6xl items-center justify-between px-6 pb-8 sm:px-10">
        <span className="flex items-center gap-2 text-sm text-muted">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          Mini Swapnil online
        </span>
        <Coords />
      </div>

      {storyOpen && <StoryPlayer onClose={() => setStoryOpen(false)} />}
    </section>
  );
};

export default Hero;
