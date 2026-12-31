import CaseField from "./CaseField";
import Count from "./Count";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import BrandLogo, { logosFor } from "./BrandLogo";
import ExperimentScene from "./ExperimentScene";
import useBackToClose from "./useBackToClose";
import { track } from "../track";
import HabitCard from "./HabitCard";
import { Pod } from "./Team";
import { archive, caseFiles, habits, habitsQuote, numbers, path, profile, quotes, snapshot, team } from "../data/content";
import { experiments } from "../data/experiments";
import { paymentOverviews, paymentsHero, paymentSystems } from "../data/payments";

// On phones the long page becomes stories: full-screen chapters you tap through, like Instagram.
// Laptops keep the full page. Everything here is phone-only.

export const isPhone = () => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches;

// Which story chapter stands in for each section that phones don't show.
const sectionToChapter = {
  "#snapshot": "snapshot",
  "#can-do": "payments",
  "#payments": "payments",
  "#playground": "playground",
  "#done": "work",
  "#work": "work",
  "#numbers": "numbers",
  "#path": "path",
  "#archive": "path",
  "#person": "habits",
  "#habits": "habits",
};

// Go to a section: on phones that may mean opening its story instead of scrolling.
export const goToSection = (href) => {
  const chapter = isPhone() && sectionToChapter[href];
  if (chapter) {
    window.dispatchEvent(new CustomEvent("stories:open", { detail: { chapter } }));
    return;
  }
  document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
};

const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\//, "");

const send = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));

/* ---------- Frame building blocks ---------- */

const Kicker = ({ children, dark }) => (
  <p className={`font-mono text-[11px] uppercase tracking-[0.18em] ${dark ? "text-white/55" : "text-muted"}`}>{children}</p>
);

const Big = ({ children, className = "" }) => <h3 className={`mt-3 text-[2rem] font-semibold leading-[1.05] tracking-tight min-[380px]:text-[2.4rem] ${className}`}>{children}</h3>;

const Em = ({ children }) => <em className="font-serif font-normal text-accent">{children}</em>;

const Action = ({ onClick, children, dark, href, download }) => {
  const cls = `mt-6 inline-flex min-h-[2.75rem] items-center gap-2 rounded-full px-5 text-sm font-semibold transition ${
    dark ? "bg-white text-ink hover:bg-white/90" : "bg-ink text-white hover:bg-accent"
  }`;
  if (href)
    return (
      <a href={href} download={download} target={download ? undefined : "_blank"} rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
};

const Stat = ({ value, label, dark, hidden }) => (
  <div className={`rounded-2xl p-4 ${dark ? "bg-white/[0.07]" : "bg-surface ring-1 ring-line"}`}>
    <p className="text-3xl font-semibold tracking-tight">
      {hidden ? (
        <span aria-label="Kept confidential">
          ₹<span className="mx-1 inline-block h-[0.62em] w-[2.6em] rounded-md bg-current opacity-60 blur-[7px]" aria-hidden="true" />
        </span>
      ) : (
        <Count>{value}</Count>
      )}
    </p>
    <p className={`mt-1 text-xs leading-snug ${dark ? "text-white/60" : "text-muted"}`}>{label}</p>
  </div>
);

// The pod pulls together a moment after its frame opens.
const TeamFrame = () => {
  const [together, setTogether] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTogether(true), 900);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <div className="rounded-3xl bg-ink px-5 py-1">
        <Pod together={together} />
      </div>
      <div className="mt-6">
        <Kicker>How I lead</Kicker>
      </div>
      <Big>
        Six people. <span className="block"><Em>One board.</Em></span>
      </Big>
      <p className="mt-4 text-lg leading-relaxed text-muted">{team.intro}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Stat value={`${team.delay.before}→${team.delay.after}`} label="Days of release delay" />
        <Stat value={team.facts[0].value} label="Sprint velocity" />
      </div>
    </>
  );
};

/* ---------- Chapters ---------- */

const chapters = [
  {
    id: "snapshot",
    cover: "/stories/snapshot.webp",
    label: "30-sec",
    dark: false,
    frames: [
      () => (
        <>
          <Kicker>The 30-second read</Kicker>
          <Big>
            Four questions, <Em>one line each.</Em>
          </Big>
          <p className="mt-4 text-lg leading-relaxed text-muted">Who I am, what I can do, what I've done, and how I am. Tap the right side to go on.</p>
        </>
      ),
      ...snapshot.map((item, i) => () => (
        <>
          <p className="font-serif text-6xl italic leading-none text-accent">{String(i + 1).padStart(2, "0")}</p>
          <Big>{item.q}</Big>
          <p className="mt-4 text-xl leading-relaxed text-ink/80">{item.a}</p>
          {sectionToChapter[item.href] && <Action onClick={() => send("stories:jump", { chapter: sectionToChapter[item.href] })}>{item.link} →</Action>}
        </>
      )),
    ],
  },
  {
    id: "payments",
    cover: "/stories/payments.webp",
    label: "Payments",
    dark: true,
    frames: [
      () => (
        <>
          <Kicker dark>What I can do · Payments, globally</Kicker>
          <Big>
            How the world <Em>moves money.</Em>
          </Big>
          <p className="mt-4 text-lg leading-relaxed text-white/70">{paymentsHero.short}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {paymentsHero.tags.map((t) => (
              <span key={t} className="rounded-full border border-white/25 px-3 py-1 font-mono text-xs">
                {t}
              </span>
            ))}
          </div>
        </>
      ),
      ...paymentSystems.map((s) => () => (
        <>
          <Kicker dark>
            {s.country} · since {s.year}
          </Kicker>
          <Big>{s.name}</Big>
          <p className="mt-3 text-lg leading-relaxed text-white/75">{s.card}</p>
          <div className="mt-6">
            <Stat dark value={s.big} label={s.bigLabel} />
          </div>
          <Action dark onClick={() => send("payments:open", { id: s.id })}>
            Open the deep dive →
          </Action>
        </>
      )),
      () => (
        <>
          <Kicker dark>Nine more systems</Kicker>
          <Big>Each opens a one-page summary.</Big>
          <div className="mt-6 flex flex-wrap gap-2">
            {paymentOverviews.map((o) => (
              <button
                key={o.name}
                type="button"
                onClick={() => send("payments:overview", { name: o.name })}
                className="rounded-full border border-white/25 px-3 py-2 font-mono text-xs transition hover:border-white"
              >
                {o.code} · {o.name}
              </button>
            ))}
          </div>
          <Action dark onClick={() => send("stories:leave", { href: "#break" })}>
            Now break a payment yourself ↓
          </Action>
        </>
      ),
    ],
  },
  {
    id: "playground",
    cover: "/stories/playground.webp",
    label: "Playground",
    dark: true,
    frames: [
      () => (
        <>
          <Kicker dark>On the side · Playground</Kicker>
          <Big>
            Eight everyday apps, and what they <Em>still miss.</Em>
          </Big>
          <p className="mt-4 text-lg leading-relaxed text-white/70">Small pains these apps still miss, like the wrong pickup gate or a hidden EMI fee, and what I would change as their product manager.</p>
        </>
      ),
      ...experiments.map((e) => () => (
        <>
          <div className="flex justify-center">
            <div className="h-[11.4rem] w-[6.3rem] min-[380px]:h-[14.25rem] min-[380px]:w-[7.9rem]" aria-hidden="true">
              <div className="phone origin-top-left scale-[0.6] min-[380px]:scale-75">
                <ExperimentScene scene={e.scene} />
              </div>
            </div>
          </div>
          <p className="mt-5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white/55">
            {logosFor[e.brand] ? <BrandLogo id={e.brand} size="sm" /> : e.brand}
          </p>
          <h3 className="mt-2 text-3xl font-semibold tracking-tight">{e.title}</h3>
          <p className="mt-2 leading-relaxed text-white/70">{e.why}</p>
          <Action dark onClick={() => send("concept:open", { brand: e.brand })}>
            See the concept →
          </Action>
        </>
      )),
    ],
  },
  {
    id: "work",
    cover: "/stories/work.webp",
    label: "Case files",
    dark: true,
    frames: [
      () => (
        <>
          <Kicker dark>What I've done · RBL Bank</Kicker>
          <Big>
            Five products, each built from a customer <Em>pain.</Em>
          </Big>
          <p className="mt-4 text-lg leading-relaxed text-white/70">One story per case: the pain, and what changed. Open any of them for the full read.</p>
        </>
      ),
      ...caseFiles.map((c, i) => () => {
        const q = quotes[c.id];
        return (
          <>
            <Kicker dark>
              Case {String(i + 1).padStart(2, "0")} · {c.product}
            </Kicker>
            <CaseField scene={c.id} caption={false} className="-mx-6 mt-3 h-36" />
            <p className="mt-3 font-serif text-2xl italic text-accent">{c.pain}</p>
            <h3 className="mt-3 text-2xl font-semibold leading-snug tracking-tight">{c.hook}</h3>
            <div className="mt-5 grid grid-cols-2 gap-2">
              {c.results.map((r) => (
                <Stat key={r.label} dark value={r.value} label={r.label} hidden={r.hidden} />
              ))}
            </div>
            {q && (
              <figure className="mt-5 border-l-2 border-accent pl-4">
                <blockquote className="font-serif text-lg italic leading-snug">“{q.text}”</blockquote>
                <figcaption className="mt-2 text-xs text-white/60">
                  {q.name} · {q.role}
                </figcaption>
              </figure>
            )}
            <Action dark onClick={() => send("case:open", { index: i })}>
              Read the full case →
            </Action>
          </>
        );
      }),
    ],
  },
  {
    id: "numbers",
    cover: "/stories/numbers.webp",
    label: "Numbers",
    dark: false,
    frames: [
      () => (
        <>
          <Kicker>At scale</Kicker>
          <p className="mt-6 text-6xl font-semibold tracking-tight text-accent">{numbers.hero.value}</p>
          <p className="mt-4 text-xl leading-relaxed text-ink/80">{numbers.hero.label}</p>
        </>
      ),
      () => (
        <>
          <Kicker>The numbers behind the work</Kicker>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {numbers.tiles.map((t) => (
              <Stat key={t.label} value={t.value} label={t.label} />
            ))}
          </div>
        </>
      ),
      () => (
        <>
          <Kicker>Recognition</Kicker>
          <ul className="mt-5 grid gap-4">
            {numbers.recognition.map((r) => (
              <li key={r.title} className="border-b border-line pb-4">
                <p className="text-xl font-semibold">🏆 {r.title}</p>
                <p className="mt-1 text-sm text-muted">{r.note}</p>
              </li>
            ))}
          </ul>
        </>
      ),
    ],
  },
  {
    id: "path",
    cover: "/stories/path.webp",
    label: "Path",
    dark: false,
    frames: [
      ...[path.slice(0, 4), path.slice(4)].map((part, n) => () => (
        <>
          <Kicker>The path · {n === 0 ? "trainee to AVP" : "where it started"}</Kicker>
          <ol className="mt-5 grid gap-4 border-l-2 border-line pl-5">
            {part.map((step) => (
              <li key={step.role} className="relative">
                <span className={`absolute -left-[1.6rem] top-1.5 h-3 w-3 rounded-full ${step.now ? "bg-accent" : "bg-ink"}`} aria-hidden="true" />
                <p className="font-mono text-[11px] text-muted">{step.period}</p>
                <p className="font-semibold leading-snug">
                  {step.role} · <span className="text-accent2">{step.org}</span>
                </p>
                <p className="mt-0.5 text-sm leading-snug text-muted">{step.note}</p>
              </li>
            ))}
          </ol>
        </>
      )),
      () => (
        <>
          <Kicker>The archive</Kicker>
          <Big>
            +{archive.length} more stories, some best told <Em>in person.</Em>
          </Big>
          <div className="mt-5 flex flex-wrap gap-2">
            {archive.map((item) =>
              item.href ? (
                <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" className="chip border-ink/30 py-1.5 text-xs">
                  {item.label} ↗
                </a>
              ) : (
                <span key={item.label} className="chip py-1.5 text-xs">
                  {item.label}
                </span>
              )
            )}
          </div>
        </>
      ),
    ],
  },
  {
    id: "habits",
    cover: "/stories/habits.webp",
    label: "How I work",
    dark: false,
    frames: [
      () => (
        <>
          <Kicker>How I am as a person · six habits</Kicker>
          <p className="mt-6 font-serif text-3xl italic leading-snug text-ink">“{habitsQuote}”</p>
        </>
      ),
      () => <TeamFrame />,
      ...habits.map((h, i) => () => (
        <>
          <span className="hc-story">
            <HabitCard habit={h} index={i} total={habits.length} />
          </span>
          <Big>{h.title}</Big>
          <div className="mt-6">
            <Stat value={h.metric} label={h.metricLabel} />
          </div>
        </>
      )),
      () => (
        <>
          <Kicker>That's the story</Kicker>
          <Big>
            Let's build something people <Em>love.</Em>
          </Big>
          <p className="mt-4 text-lg leading-relaxed text-muted">Fifteen minutes is enough to see if we fit.</p>
          <div className="flex flex-wrap gap-x-3">
            <Action href={profile.booking}>Book 15 min ↗</Action>
            <Action href={profile.resume} download>
              ↓ Resume
            </Action>
          </div>
          <a href={`mailto:${profile.email}`} className="mt-5 block text-sm font-medium text-accent2 underline underline-offset-4">
            {profile.email}
          </a>
        </>
      ),
    ],
  },
];

const chapterIndex = (id) => Math.max(0, chapters.findIndex((c) => c.id === id));

/* ---------- The viewer ---------- */

const StoryViewer = ({ start, onClose, onSeen }) => {
  useBackToClose(onClose);
  const [pos, setPos] = useState({ c: start, f: 0 });
  const [held, setHeld] = useState(false);
  const [more, setMore] = useState(false);
  const barRef = useRef(null);
  const contentRef = useRef(null);
  const gesture = useRef(null);
  const elapsed = useRef(0);
  const duration = useRef(6000);
  const closeRef = useRef(null);

  const chapter = chapters[pos.c];
  const Frame = chapter.frames[pos.f];
  const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    onSeen(chapter.id);
    track("Story chapter viewed", { chapter: chapter.id });
  }, [chapter.id, onSeen]);

  const next = useCallback(() => {
    setPos(({ c, f }) => {
      if (f < chapters[c].frames.length - 1) return { c, f: f + 1 };
      if (c < chapters.length - 1) return { c: c + 1, f: 0 };
      setTimeout(onClose, 0);
      return { c, f };
    });
  }, [onClose]);

  const prev = useCallback(() => {
    setPos(({ c, f }) => {
      if (f > 0) return { c, f: f - 1 };
      if (c > 0) return { c: c - 1, f: 0 };
      return { c, f: 0 };
    });
  }, []);

  const jumpChapter = useCallback(
    (dir) => {
      setPos(({ c }) => {
        const to = c + dir;
        if (to < 0) return { c: 0, f: 0 };
        if (to >= chapters.length) {
          setTimeout(onClose, 0);
          return { c, f: 0 };
        }
        return { c: to, f: 0 };
      });
    },
    [onClose]
  );

  // Links inside frames that jump to another chapter, or out to the page.
  useEffect(() => {
    const onJump = (e) => setPos({ c: chapterIndex(e.detail?.chapter), f: 0 });
    const onLeave = (e) => {
      onClose();
      const href = e.detail?.href;
      if (href) setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: "smooth" }), 150);
    };
    window.addEventListener("stories:jump", onJump);
    window.addEventListener("stories:leave", onLeave);
    return () => {
      window.removeEventListener("stories:jump", onJump);
      window.removeEventListener("stories:leave", onLeave);
    };
  }, [onClose]);

  // Each frame gets time to read: longer text, longer frame.
  useLayoutEffect(() => {
    elapsed.current = 0;
    const words = (contentRef.current?.innerText || "").split(/\s+/).filter(Boolean).length;
    duration.current = Math.min(15000, Math.max(5000, 3500 + words * 230));
    contentRef.current?.scrollTo(0, 0);
    const el = contentRef.current;
    setMore(Boolean(el && el.scrollHeight - el.clientHeight > 8));
    if (barRef.current) barRef.current.style.width = still ? "100%" : "0%";
  }, [pos, still]);

  // The clock. It stops while held, while a detail popup is open on top, or while the tab is hidden.
  useEffect(() => {
    if (still) return undefined;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = now - last;
      last = now;
      const covered = document.querySelectorAll('[aria-modal="true"]').length > 1;
      const audio = contentRef.current?.querySelector("audio");
      const listening = audio && !audio.paused;
      if (!held && !covered && !listening && !document.hidden) {
        elapsed.current += dt;
        if (barRef.current) barRef.current.style.width = `${Math.min(100, (elapsed.current / duration.current) * 100)}%`;
        if (elapsed.current >= duration.current) {
          elapsed.current = 0;
          next();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [held, next, still]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => {
      if (document.querySelectorAll('[aria-modal="true"]').length > 1) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [next, prev, onClose]);

  // Taps, holds and swipes. Buttons, links and the audio player inside a frame work as normal.
  const interactive = (target) => target.closest("button, a, audio, input, [data-no-tap]");
  const onPointerDown = (e) => {
    if (interactive(e.target)) return;
    gesture.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    const g = gesture.current;
    g.timer = setTimeout(() => setHeld(true), 220);
  };
  const endGesture = () => {
    clearTimeout(gesture.current?.timer);
    setHeld(false);
    gesture.current = null;
  };
  const onPointerUp = (e) => {
    const g = gesture.current;
    if (!g) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    const dt = performance.now() - g.t;
    endGesture();
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) return jumpChapter(dx < 0 ? 1 : -1);
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) return onClose();
    if (dt < 220 && Math.abs(dx) < 12 && Math.abs(dy) < 12) {
      if (e.clientX < window.innerWidth * 0.3) prev();
      else next();
    }
  };

  const dark = chapter.dark;
  const lastFrame = pos.f === chapter.frames.length - 1;
  const upNext = chapters[pos.c + 1];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Story: ${chapter.label}`}
      className={`fixed inset-0 z-[45] flex select-none flex-col ${dark ? "bg-ink text-white" : "bg-paper text-ink"}`}
      style={{ touchAction: "none" }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={endGesture}
    >
      <div className="px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex gap-1" aria-hidden="true">
          {chapter.frames.map((_, i) => (
            <span key={i} className={`h-[3px] flex-1 overflow-hidden rounded-full ${dark ? "bg-white/25" : "bg-ink/15"}`}>
              {i < pos.f && <span className={`block h-full w-full ${dark ? "bg-white" : "bg-ink"}`} />}
              {i === pos.f && <span ref={barRef} className={`block h-full ${dark ? "bg-white" : "bg-ink"}`} style={{ width: still ? "100%" : "0%" }} />}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <img src={asset(chapter.cover)} alt="" className="h-9 w-9 rounded-full bg-paper object-cover ring-1 ring-black/10" />
          <p className="flex-1 text-sm font-semibold">
            {chapter.label}
            <span className={`ml-2 font-mono text-[11px] font-normal ${dark ? "text-white/50" : "text-muted"}`}>
              {pos.f + 1}/{chapter.frames.length}
            </span>
            {held && <span className={`ml-2 font-mono text-[11px] font-normal ${dark ? "text-white/50" : "text-muted"}`}>paused</span>}
          </p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close stories"
            className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${dark ? "hover:bg-white/10" : "hover:bg-ink/5"}`}
          >
            ✕
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1">
        {/* A frame taller than the screen scrolls; elsewhere a downward swipe closes the story. */}
        <div
          ref={contentRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 8);
          }}
          className="flex h-full flex-col overflow-y-auto px-6 pb-6 pt-6"
          style={{ touchAction: more || contentRef.current?.scrollTop > 0 ? "pan-y" : "none" }}
          aria-live="polite"
        >
          <div key={`${pos.c}-${pos.f}`} className="story-in story-frame my-auto w-full">
            {pos.f === 0 && (
              <img src={asset(chapter.cover)} alt="" className="mb-6 h-[30vh] w-full rounded-3xl bg-[#F4EFEA] object-contain p-2" />
            )}
            <Frame />
          </div>
        </div>
        {more && (
          <span
            className={`pointer-events-none absolute inset-x-0 bottom-0 flex h-14 items-end justify-center pb-1 font-mono text-[11px] ${
              dark ? "bg-gradient-to-t from-ink text-white/60" : "bg-gradient-to-t from-paper text-muted"
            }`}
            aria-hidden="true"
          >
            ↓ more below
          </span>
        )}
      </div>

      <div className={`flex items-center justify-between gap-3 px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 font-mono text-[11px] ${dark ? "text-white/45" : "text-muted"}`}>
        <span>{pos.c === 0 && pos.f === 0 ? "Tap right → next · hold to pause" : "← tap · swipe for chapters →"}</span>
        <button type="button" onClick={next} className={`rounded-full px-3 py-2 font-sans text-xs font-semibold ${dark ? "bg-white/10 text-white" : "bg-ink/5 text-ink"}`}>
          {lastFrame ? (upNext ? `Next: ${upNext.label} →` : "Finish ✓") : "Next →"}
        </button>
      </div>
    </div>,
    document.body
  );
};

/* ---------- The rings on the page ---------- */

const StoryMode = () => {
  const [open, setOpen] = useState(null);
  const [seen, setSeen] = useState(() => new Set());
  const markSeen = useCallback((id) => setSeen((s) => (s.has(id) ? s : new Set(s).add(id))), []);
  const close = useCallback(() => setOpen(null), []);

  // Anything on the page can open a story: the tour, the 60-second view, the hero numbers, in-page links.
  useEffect(() => {
    const onOpen = (e) => setOpen(chapterIndex(e.detail?.chapter || chapters[0].id));
    const onClick = (e) => {
      if (!isPhone() || e.defaultPrevented) return;
      const link = e.target.closest?.('a[href^="#"]');
      const chapter = link && sectionToChapter[link.getAttribute("href")];
      if (!chapter) return;
      e.preventDefault();
      setOpen(chapterIndex(chapter));
    };
    window.addEventListener("stories:open", onOpen);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("stories:open", onOpen);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <section id="stories" aria-labelledby="stories-title" className="px-6 pb-10 pt-2 sm:hidden">
      <div className="rounded-3xl border border-line bg-surface p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">On a phone? Good.</p>
        <h2 id="stories-title" className="mt-2 text-2xl font-semibold leading-tight tracking-tight">
          My work, as <em className="font-serif font-normal text-accent">stories.</em>
        </h2>
        <p className="mt-1 text-sm text-muted">8 chapters · tap one, or watch them all in about 4 minutes.</p>
        <ul className="mt-5 grid grid-cols-4 gap-x-2 gap-y-4">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <button type="button" onClick={() => setOpen(i)} className="group flex w-full flex-col items-center gap-1.5">
                <span className={`rounded-full p-[2.5px] ${seen.has(c.id) ? "bg-line" : "bg-[conic-gradient(from_200deg,#E1262D,#F59E0B,#E1262D)]"}`}>
                  <img src={asset(c.cover)} alt="" width="56" height="56" loading="lazy" className="block h-14 w-14 rounded-full border-[3px] border-surface bg-paper object-cover" />
                </span>
                <span className="text-[11px] font-medium leading-tight text-ink">{c.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setOpen(0)} className="btn-dark mt-6 w-full justify-center !bg-accent !py-3 hover:!bg-ink">
          ▶ Watch all stories
        </button>
      </div>
      {open !== null && <StoryViewer start={open} onClose={close} onSeen={markSeen} />}
    </section>
  );
};

export default StoryMode;
