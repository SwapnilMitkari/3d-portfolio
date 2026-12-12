import { useCallback, useEffect, useRef, useState } from "react";

import Avatar from "./Avatar";
import NameSides from "./NameSides";
import StoryPlayer from "./StoryPlayer";
import HeroEndorsement from "./HeroEndorsement";
import { film, profile, proof } from "../data/content";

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

const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\//, "");

// A silent, looping glimpse of the film. Reduced-motion visitors get the still frame.
const Teaser = ({ onOpen }) => {
  const ref = useRef(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStill(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  // Only play while it's on screen, so it never costs anything below the fold.
  useEffect(() => {
    const video = ref.current;
    if (!video || still) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(video);
    return () => io.disconnect();
  }, [still]);

  return (
    <button
      type="button"
      data-cursor="play"
      data-track="Film opened"
      onClick={onOpen}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-paper"
    >
      {still ? (
        <img src={asset(film.poster)} alt="" className="h-full w-full object-cover" />
      ) : (
        <video ref={ref} className="h-full w-full object-cover" src={asset(film.teaser)} poster={asset(film.poster)} muted loop playsInline preload="metadata" aria-hidden="true" />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent transition group-hover:from-black/60" />
      <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white/95 py-1 pl-1 pr-3 text-xs font-semibold text-ink shadow-lg transition group-hover:scale-105">
        <span className="cta-ping relative flex h-7 w-7 items-center justify-center rounded-full bg-accent text-[10px] text-white" aria-hidden="true">▶</span>
        Watch · 1:00
        <span className="sr-only"> the {film.seconds}-second film</span>
      </span>
    </button>
  );
};

const Hero = () => {
  const [storyOpen, setStoryOpen] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [nameRolled, setNameRolled] = useState(false);
  const [seen, setSeen] = useState(true);
  const [pillDismissed, setPillDismissed] = useState(false);
  const [cardVisible, setCardVisible] = useState(true);
  const [pillReady, setPillReady] = useState(false);
  const cardRef = useRef(null);

  // Every page load gets a nudge towards the story, until the film is opened on that load.
  useEffect(() => {
    setSeen(false);
    // Mini Swapnil says hello first. The story nudges wait until he has been answered.
    let timer;
    let pillTimer;
    const begin = () => {
      timer = setTimeout(() => setShowNudge(true), 1200);
      pillTimer = setTimeout(() => setPillReady(true), 4000);
    };
    if (window.__guideGreeted) begin();
    else window.addEventListener("guide:greeted", begin, { once: true });
    return () => {
      clearTimeout(timer);
      clearTimeout(pillTimer);
      window.removeEventListener("guide:greeted", begin);
    };
  }, []);

  const openStory = useCallback(() => {
    setStoryOpen(true);
    setShowNudge(false);
    setSeen(true);
  }, []);
  const closeStory = useCallback(() => setStoryOpen(false), []);

  // The guided tour can open the story too.
  useEffect(() => {
    window.addEventListener("story:open", openStory);
    return () => window.removeEventListener("story:open", openStory);
  }, [openStory]);
  const storySeconds = film.seconds.toString();

  // The floating pill only shows while the story card itself is off screen.
  useEffect(() => {
    const node = cardRef.current;
    if (!node || !("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => setCardVisible(entry.isIntersecting), {
      // Counts as visible while any of it (or the bubble just above it) is on screen, so the two never overlap.
      threshold: 0,
      rootMargin: "0px 0px 64px 0px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const showPill = pillReady && !seen && !pillDismissed && !cardVisible && !storyOpen;

  return (
    <section id="home" className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ backgroundImage: "radial-gradient(circle at 70% 20%, rgba(225,38,45,0.08), transparent 45%)" }}
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl gap-14 px-6 pb-10 pt-16 sm:px-10 md:grid-cols-[1.35fr_1fr] md:items-center md:pt-16">
        <div>
          <div data-tour="origin" className="flex animate-fade-up flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-line bg-surface px-2 py-1 font-mono text-[10.5px] min-[380px]:px-2.5 min-[380px]:text-xs">
              <span className="h-3 w-3 rounded-sm bg-accent" />
              {profile.origin}
            </span>
            <span className="font-serif text-lg italic text-accent">{profile.originNote}</span>
          </div>

          <h1 data-tour="headline" className="mt-4 animate-fade-up text-[2.3rem] min-[380px]:text-5xl font-semibold leading-[1.02] tracking-tight [animation-delay:100ms] sm:text-7xl">
            <NameSides onRolledChange={setNameRolled} />{" "}
            <span className={`text-ink/80 transition-opacity duration-300 ${nameRolled ? "opacity-0" : ""}`}>turns</span>
            <span className="mt-3 block text-ink/80">
              <span className="relative inline-block">
                <span className="relative z-10 border border-accent/60 bg-accent/5 px-1.5">customer pain</span>
                {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((spot) => (
                  <span key={spot} className={`absolute z-20 h-2 w-2 border border-accent bg-surface ${spot}`} aria-hidden="true" />
                ))}
                <span className="absolute -top-3 left-3 z-20 whitespace-nowrap rounded bg-accent px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none tracking-normal text-white sm:text-[11px]">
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

          <div className="mt-10 flex animate-rise items-start gap-3">
            <span className="mt-1 flex flex-col items-center font-mono text-[10px] text-accent" aria-hidden="true">
              <span className="h-5 w-px bg-accent" />
              6+ yrs
            </span>
            <p className="max-w-xl text-lg leading-relaxed text-muted">
              Payments product manager. Six years at RBL Bank, from trainee to AVP. I take a customer complaint, trace it to its root cause, and ship the fix.
            </p>
          </div>

          {/* The proof, readable without scrolling: each number opens the work behind it. */}
          <ul aria-label="Proof" className="mt-6 grid animate-rise grid-cols-3 gap-1.5 min-[380px]:gap-2 sm:max-w-xl sm:gap-3">
            {proof.map((item) => (
              <li key={item.label}>
                <a href={item.href} className="block h-full rounded-xl border border-line bg-surface px-2 py-2.5 min-[380px]:px-3 transition hover:border-ink">
                  <span className="block text-base font-semibold leading-tight tracking-tight text-ink min-[380px]:text-xl sm:text-2xl">{item.value}</span>
                  <span className="mt-1 block text-[11px] leading-snug text-muted sm:text-xs">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>

          {/* Social proof in the first screen: who vouches for me, linking to the full recommendations. */}
          <HeroEndorsement />

          <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-5 [animation-delay:300ms]">
            <button type="button" data-cursor="tour" onClick={() => window.dispatchEvent(new Event("tour:start"))} className="btn-dark !bg-accent !px-6 !py-3 hover:!bg-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">▶</span>
              Take the tour
              <span className="border-l border-white/40 pl-3 font-mono text-xs text-white">1:05</span>
            </button>
            <a href="#can-do" className="py-2 text-sm font-medium text-accent2 hover:underline">
              or jump to what I can do →
            </a>
            <button type="button" onClick={() => window.dispatchEvent(new Event("quick:open"))} className="flex min-h-[2.75rem] items-center gap-2 rounded-full bg-surface px-4 text-sm font-medium text-ink ring-1 ring-line transition hover:ring-ink">
              ⏱ Short on time? 60-second version
            </button>
          </div>
        </div>

        <div ref={cardRef} data-tour="story" className="relative animate-fade-up rounded-3xl border border-line bg-surface/80 p-6 shadow-sm backdrop-blur [animation-delay:250ms]">
          {showNudge && (
            <button
              type="button"
              data-cursor="play"
              onClick={openStory}
              className="nudge-in absolute -top-6 left-4 flex items-center gap-2 rounded-2xl rounded-bl-none bg-ink py-1.5 pl-1.5 pr-3 text-sm font-medium text-white shadow-lg"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
                <Avatar face className="h-6 w-6" />
              </span>
              Psst! 1-minute film. Sound on 🔊
            </button>
          )}
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Mini Swapnil's story</p>
          <div className="mt-4">
            <Teaser onOpen={openStory} />
          </div>
          <p className="mt-4 text-center text-sm font-medium text-ink/80">
            One minute on what I build, how I fix things, and who I am off the clock.
          </p>
          <button
            type="button"
            data-cursor="play"
            onClick={openStory}
            className="mt-4 flex w-full items-center justify-center gap-3 rounded-full bg-paper px-4 py-3 text-sm font-medium text-accent2 transition hover:bg-accent-soft"
          >
            <span className="cta-ping relative flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[10px] text-white">▶</span>
            Who was it built for?
            <span className="font-mono text-xs text-muted">{storySeconds}s</span>
          </button>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-6xl items-center justify-between px-6 pb-8 sm:px-10">
        <button type="button" onClick={() => window.dispatchEvent(new Event("chat:open"))} className="flex min-h-[2.75rem] items-center gap-2 text-sm text-muted transition hover:text-ink">
          <span className="h-2 w-2 rounded-full bg-green-500" aria-hidden="true" />
          Mini Swapnil online · <span className="font-medium text-accent2 underline-offset-4 hover:underline">Ask me anything</span>
        </button>
        <Coords />
      </div>

      {showPill && (
        <div className="pill-up fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
          <div className="flex items-center gap-1 rounded-full bg-ink p-1.5 pr-2 text-white shadow-2xl">
            <button type="button" data-cursor="play" onClick={openStory} className="flex items-center gap-3 rounded-full py-1 pl-1 pr-3 text-left">
              <span className="cta-ping relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs">▶</span>
              <span className="leading-tight">
                <span className="block text-sm font-semibold">Who was it built for?</span>
                <span className="block text-[11px] text-white/60">A {storySeconds}-second film · sound on</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPillDismissed(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm text-white/60 hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {storyOpen && <StoryPlayer onClose={closeStory} />}
    </section>
  );
};

export default Hero;
