import { flushSync } from "react-dom";
import canDraw3d from "./canDraw3d";
import * as sound from "../machine/sound";
import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import { machineParts } from "../data/machine";
import "./BreakPayment.css";

// "Break a payment": the visitor sends ₹20 for chai over UPI, picks what goes wrong,
// and watches how a well-designed system handles it. Every fact here comes from the
// UPI page in src/data/payments.js and Swapnil's case files.

const NODES = [
  { label: "You", sub: "Scan and PIN" },
  { label: "App's bank", sub: "Signs it, adds a unique ID" },
  { label: "NPCI", sub: "Finds the seller, routes it" },
  { label: "Your bank", sub: "Checks and takes ₹20 out", mine: true },
  { label: "Chai seller's bank", sub: "Puts ₹20 in" },
];

const ID = "TXN-4821";

// Each frame: which stop is active, what happened there, and what the phone shows.
const SCENARIOS = [
  {
    key: "ok",
    chip: "Nothing breaks",
    frames: [
      { at: 0, s: "go", log: "You pay ₹20 to chaiwala@bank.", phone: ["busy", "Paying ₹20…"] },
      { at: 1, s: "go", log: `The app's bank signs it and adds ID ${ID}.` },
      { at: 2, s: "go", log: "NPCI looks up chaiwala@bank and finds the seller's account." },
      { at: 3, s: "go", log: "Your bank checks PIN, balance and limit, then takes ₹20 out." },
      { at: 4, s: "done", log: "The seller's bank puts ₹20 in and confirms." },
      { at: 0, s: "done", log: "Confirmations flow back. The speaker box says \"₹20 received\".", phone: ["ok", "₹20 paid", "In about three seconds."] },
    ],
    lesson: {
      title: "Three seconds, five parties, one green tick.",
      body: "Nobody sees the hand-offs. That's the product working.",
    },
  },
  {
    key: "slow",
    chip: "Your bank is slow",
    frames: [
      { at: 0, s: "go", log: "You pay ₹20 to chaiwala@bank.", phone: ["busy", "Paying ₹20…"] },
      { at: 1, s: "go", log: `The app's bank signs it and adds ID ${ID}.` },
      { at: 2, s: "go", log: "NPCI finds the seller's account." },
      { at: 3, s: "wait", log: "NPCI asks your bank to take ₹20 out. Your bank doesn't answer in time…" },
      { at: 3, s: "fail", log: "Timed out. The payment is declined, and nothing was taken.", phone: ["fail", "Payment failed", "No money left your account. You can try again."] },
    ],
    lesson: {
      title: "Most technical declines happen right here, at the payer's bank.",
      body: "This is step 5, and it's where I worked at RBL Bank. Getting it right moved our UPI success rate from 79% to 92% in four months.",
      mine: true,
    },
  },
  {
    key: "lost",
    chip: "Seller's bank goes quiet",
    frames: [
      { at: 0, s: "go", log: "You pay ₹20 to chaiwala@bank.", phone: ["busy", "Paying ₹20…"] },
      { at: 1, s: "go", log: `The app's bank signs it and adds ID ${ID}.` },
      { at: 2, s: "go", log: "NPCI finds the seller's account." },
      { at: 3, s: "go", log: "Your bank takes ₹20 out." },
      { at: 4, s: "wait", log: "The seller's bank never replies. Did the ₹20 arrive?", phone: ["wait", "Pending", "Your ₹20 is safe. We're checking. Please don't pay again."] },
      { at: 2, s: "go", log: `Ask, don't guess: a status check with the same ID ${ID}.` },
      { at: 4, s: "fail", log: "No credit found at the seller's bank." },
      { at: 3, s: "undo", log: "Your bank reverses the debit automatically.", phone: ["ok", "₹20 is back", "Refunded to your account."] },
    ],
    lesson: {
      title: "The scariest moment in payments: money gone, nothing arrived.",
      body: "Good design shows \"pending\", not \"failed\", checks with the same ID, and undoes the debit. At RBL, a recovery flow after failed payments cut drop-off from 18% to 12%.",
      mine: true,
    },
  },
  {
    key: "twice",
    chip: "You tap Pay twice",
    frames: [
      { at: 0, s: "go", log: "You tap Pay. Nothing seems to happen, so you tap again.", phone: ["busy", "Paying ₹20…"] },
      { at: 1, s: "go", log: `Both taps carry the same ID: ${ID}.` },
      { at: 2, s: "go", log: `NPCI sees ${ID} twice and processes it once.` },
      { at: 3, s: "go", log: "Your bank takes ₹20 out, once." },
      { at: 4, s: "done", log: "The seller's bank puts ₹20 in." },
      { at: 0, s: "done", log: "One payment, one green tick.", phone: ["ok", "₹20 paid", "Once. Not ₹40."] },
    ],
    lesson: {
      title: "Safe to retry, by design.",
      body: "A unique ID on every payment means a second tap or a dropped network message can never charge you twice. Engineers call it idempotency.",
    },
  },
  {
    key: "typo",
    chip: "Wrong UPI ID",
    frames: [
      { at: 0, s: "go", log: "You type the UPI ID by hand: chaiwala@bnak.", phone: ["busy", "Paying ₹20…"] },
      { at: 1, s: "go", log: `The app's bank signs it and adds ID ${ID}.` },
      { at: 2, s: "fail", log: "NPCI can't find chaiwala@bnak. Stopped before any money moves.", phone: ["fail", "UPI ID not found", "Check chaiwala@bnak and try again."] },
    ],
    lesson: {
      title: "Fail early, before money moves.",
      body: "The lookup happens before the debit, so a typo costs a retry, not ₹20. Showing the payee's name before the PIN catches most typos sooner still.",
    },
  },
];

const STEP_MS = 1100;

const tone = {
  go: "border-ink bg-ink text-white",
  done: "border-emerald-600 bg-emerald-600 text-white",
  wait: "border-amber-500 bg-amber-400 text-ink animate-pulse",
  fail: "border-accent bg-accent text-white",
  undo: "border-sky-600 bg-sky-600 text-white",
};
const mark = { go: "→", done: "✓", wait: "…", fail: "✕", undo: "↺" };

// What the visitor sees if this device can't draw the 3D machine.
const Phone = ({ screen, compact = false, onPay }) => {
  const [kind, head, sub] = screen || (compact ? ["idle", "Ready to pay chaiwala@bank", "Tap ▶ Pay ₹20 above to start"] : ["idle", "Pay chaiwala@bank", "₹20 · Masala chai"]);
  const look = {
    idle: "bg-paper text-ink",
    busy: "bg-paper text-ink",
    ok: "bg-emerald-600 text-white",
    wait: "bg-amber-400 text-ink",
    fail: "bg-accent text-white",
  }[kind];
  const icon = { idle: "₹", busy: "", ok: "✓", wait: "…", fail: "!" }[kind];
  const badge = (size) => (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-full font-semibold ${kind === "idle" || kind === "busy" ? "bg-ink text-white" : "bg-white/25"}`}>
      {kind === "busy" ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : icon}
    </span>
  );
  if (compact) {
    // Phones: a slim status card pinned under the navbar, so the screen and the flow are seen together.
    return (
      <div className={`flex items-center gap-3 rounded-2xl border border-ink/10 px-3 py-2.5 shadow-lg transition-colors duration-500 ${look}`} aria-hidden="true">
        {badge("h-9 w-9 text-lg")}
        <span className="min-w-0">
          <span className="block text-sm font-semibold leading-tight">{head}</span>
          {sub && <span className="block text-xs leading-snug opacity-80">{sub}</span>}
        </span>
      </div>
    );
  }
  return (
    <div className="mx-auto w-full max-w-[15rem] rounded-[2rem] border-[6px] border-ink bg-ink p-1 shadow-xl" aria-live="polite">
      <div className={`flex aspect-[9/14] flex-col items-center justify-center rounded-[1.5rem] px-5 text-center transition-colors duration-500 ${look}`}>
        {badge("h-14 w-14 text-2xl")}
        <p className="mt-4 text-lg font-semibold leading-tight">{head}</p>
        {sub && <p className="mt-2 text-xs leading-snug opacity-80">{sub}</p>}
        {kind === "idle" && onPay && (
          <button type="button" onClick={onPay} tabIndex={-1} aria-hidden="true" className="mt-5 w-full rounded-full bg-accent py-2.5 text-sm font-semibold text-white transition hover:bg-ink">
            Pay ₹20
          </button>
        )}
      </div>
    </div>
  );
};

const STOPS = NODES.map((n) => n.label);
const pin3d = "sticky top-0 h-[100svh]";

// Runs `go` once the page has stopped scrolling, so a scroll in progress is never knocked off course.
const whenStill = (go) => {
  let last = window.scrollY;
  const look = () => {
    if (window.scrollY === last) return go();
    last = window.scrollY;
    return setTimeout(look, 140);
  };
  setTimeout(look, 140);
};

const BreakPayment = () => {
  const [pick, setPick] = useState(0);
  const [shown, setShown] = useState(0); // frames revealed so far
  const [turn, setTurn] = useState(0); // goes up with every payment, so the same one can be replayed
  const [running, setRunning] = useState(false);
  const [tried, setTried] = useState(false); // has the visitor pressed anything yet?
  const [broke, setBroke] = useState(false); // have they tried a failure yet?
  const [three, setThree] = useState("waiting"); // waiting → ready, or off when 3D can't run here
  const [active, setActive] = useState(-1); // the machine part being shown
  const soundOn = sound.useSound();
  const [blueprint, setBlueprint] = useState(false);
  const timers = useRef([]);
  const stage = useRef(null);
  const wrap = useRef(null);
  const canvas = useRef(null);
  const ring = useRef(null);
  const lines = useRef(null);
  const labels = useRef([]);
  const secA = useRef(null);
  const secB = useRef(null);
  const secC = useRef(null);
  const scenario = SCENARIOS[pick];

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => stop, []);

  const run = (i) => {
    stop();
    stage.current?.sound.start();
    setTried(true);
    if (i > 0) setBroke(true);
    setPick(i);
    setTurn((n) => n + 1);
    const frames = SCENARIOS[i].frames;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      setShown(frames.length);
      setRunning(false);
      return;
    }
    setShown(1);
    setRunning(true);
    frames.slice(1).forEach((_, n) => {
      timers.current.push(setTimeout(() => setShown(n + 2), STEP_MS * (n + 1)));
    });
    timers.current.push(setTimeout(() => setRunning(false), STEP_MS * frames.length));
  };
  const runRef = useRef(run);
  runRef.current = run;

  // The machine is a separate download. It starts once the visitor has begun to move down the page
  // and is about two screens away, so nobody waits for it on the first screen.
  useEffect(() => {
    let gone = false;
    // The section grows when the machine arrives. If the visitor has already gone past it, keep their place.
    const unfold = () => {
      const page = document.documentElement;
      const { bottom } = wrap.current.getBoundingClientRect();
      const before = wrap.current.offsetHeight;
      page.style.overflowAnchor = "none";
      flushSync(() => setThree("ready"));
      if (bottom < window.innerHeight * 0.6) window.scrollBy({ top: wrap.current.offsetHeight - before, behavior: "instant" });
      requestAnimationFrame(() => requestAnimationFrame(() => (page.style.overflowAnchor = "")));
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return undefined;
        io.disconnect();
        if (!canDraw3d()) return setThree("off");
        import("../machine/stage.js")
          .then(({ createStage }) =>
            createStage({
              canvas: canvas.current,
              wrap: wrap.current,
              parts: [secA.current, secB.current, secC.current],
              labels: () => labels.current,
              lines: lines.current,
              stops: STOPS,
              onHold: (v) => ring.current && (ring.current.style.strokeDashoffset = 1 - v),
              onHeld: () => runRef.current(0),
              onActive: setActive,
            })
          )
          .then((s) => {
            if (gone) return s.destroy();
            stage.current = s;
            return whenStill(() => !gone && unfold());
          })
          .catch(() => !gone && setThree("off"));
        return undefined;
      },
      { rootMargin: "1600px 0px" }
    );
    const moved = () => {
      window.removeEventListener("scroll", moved);
      if (gone) return;
      if (canDraw3d()) import("../machine/stage.js").catch(() => {}); // download first, ahead of the films further down
      io.observe(wrap.current);
    };
    if (window.scrollY > 0) moved();
    else window.addEventListener("scroll", moved, { passive: true });
    return () => {
      gone = true;
      window.removeEventListener("scroll", moved);
      io.disconnect();
      stage.current?.destroy();
      stage.current = null;
    };
  }, []);

  const frames = scenario.frames.slice(0, shown);
  const current = frames.at(-1);
  const phone = [...frames].reverse().find((f) => f.phone)?.phone;
  // The latest state of each stop.
  const state = NODES.map((_, n) => [...frames].reverse().find((f) => f.at === n)?.s);
  const finished = shown > 0 && !running;
  // After a clean payment, point at the failures: that's the interesting part.
  const nudgeBreak = finished && pick === 0 && !broke;

  // Tell the machine what just happened.
  const lastTurn = useRef(0);
  useEffect(() => {
    if (!stage.current || !current) return;
    stage.current.show({ states: state, at: current.at, view: phone, news: Boolean(current.phone), broken: pick > 0 }, lastTurn.current !== turn);
    lastTurn.current = turn;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, shown, three]);

  const pay = () => {
    if (!stage.current) return run(0);
    stop();
    setRunning(false);
    setShown(0);
    setTried(true);
    return stage.current.hold(true);
  };

  const step = (n, on) => (
    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold text-white ${on ? "bg-accent" : "bg-ink"}`} aria-hidden="true">
      {n}
    </span>
  );

  const Lesson = finished && (
    <div className={`caption-in rounded-2xl p-4 max-sm:pr-14 sm:p-6 ${scenario.lesson.mine ? "bg-accent text-white" : "bg-ink text-white"}`}>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white">{scenario.lesson.mine ? "Where I sat in this" : "Why it matters"}</p>
      <p className="mt-1.5 font-semibold leading-snug sm:mt-2 sm:text-xl">{scenario.lesson.title}</p>
      <p className="mt-1.5 text-[13px] leading-snug text-white sm:mt-2 sm:text-base sm:leading-relaxed">{scenario.lesson.body}</p>
    </div>
  );

  return (
    <section id="break" ref={wrap} data-three={three} className="machine relative scroll-mt-14" aria-label="UPI simulator">
      <div className="machine-hold">
        <canvas ref={canvas} className={`machine-stage ${pin3d}`} role="img" aria-label="A 3D payment machine that follows the payment. Drag to turn it." />
      </div>

      <p className="machine-wait font-mono text-xs text-muted" aria-hidden="true">
        Setting up the machine
      </p>

      {/* The simulator */}
      <div ref={secA} className="machine-a relative">
        <div className="machine-panel mx-auto flex max-w-page px-6 sm:px-10">
          <div data-tour="break" className="machine-copy min-w-0">
            <Reveal>
              <p className="eyebrow max-sm:!hidden">Try it · UPI simulator</p>
              <h3 className="text-[1.9rem] font-semibold leading-none tracking-tight sm:mt-4 sm:text-5xl">
                Pay ₹20 for chai. <em className="block font-serif font-normal text-accent">Then break it.</em>
              </h3>
              <p className="mt-4 max-w-xl leading-relaxed text-muted max-sm:hidden sm:text-lg">
                First send ₹20 and watch it pass through five stops. Then pick what goes wrong and see how UPI recovers. Product work in payments is mostly designing these moments.
              </p>

              <div className="mt-4 flex items-center gap-3 sm:mt-6">
                {step(1, !tried)}
                <button
                  type="button"
                  data-track="Payment broken"
                  data-track-label="ok"
                  onClick={pay}
                  className="machine-pay relative isolate flex min-h-[2.75rem] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-accent pl-2 pr-5 text-sm font-semibold text-white shadow-sm transition sm:min-h-[3.25rem] sm:text-base [@media(hover:hover)]:hover:bg-accent2"
                >
                  {!tried && <span className="machine-ping absolute inset-0 rounded-full bg-accent" aria-hidden="true" />}
                  <svg viewBox="0 0 44 44" className="h-8 w-8 -rotate-90 sm:h-9 sm:w-9" aria-hidden="true">
                    <circle cx="22" cy="22" r="19" pathLength="1" />
                    <circle ref={ring} cx="22" cy="22" r="19" pathLength="1" />
                    <path d="M15 17h14l-7 11z" />
                  </svg>
                  Pay ₹20
                  {!tried && <span className="font-normal text-white max-[359px]:hidden">· start here</span>}
                </button>
                {three === "ready" && (
                  <button
                    type="button"
                    aria-pressed={soundOn}
                    onClick={() => {
                      sound.setOn(!soundOn);
                    }}
                    className="ml-auto min-h-[2.75rem] whitespace-nowrap rounded-full px-3 text-[13px] font-medium text-muted hover:text-ink sm:ml-0"
                  >
                    Sound {soundOn ? "on" : "off"}
                  </button>
                )}
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:mt-5 sm:gap-3">
                <div className="flex shrink-0 items-center gap-3">
                  {step(2, nudgeBreak)}
                  <span className={`text-sm font-semibold transition-colors ${nudgeBreak ? "text-accent2" : "text-ink"}`}>{nudgeBreak ? "Now break it" : "Then break it"}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 sm:gap-2" role="group" aria-label="Choose what goes wrong">
                  {SCENARIOS.slice(1).map((s, j) => {
                    const i = j + 1;
                    return (
                      <button
                        key={s.key}
                        type="button"
                        data-track="Payment broken"
                        data-track-label={s.key}
                        onClick={() => run(i)}
                        aria-pressed={pick === i && shown > 0}
                        className={`min-h-[2.75rem] rounded-full px-3 text-[13px] font-medium transition sm:px-4 sm:text-sm ${
                          pick === i && shown > 0 ? "bg-ink text-white" : `border bg-surface text-ink hover:border-ink ${nudgeBreak ? "border-accent" : "border-line"}`
                        }`}
                      >
                        {s.chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* On phones the machine's own screen shows the five stops, so this stays one line. */}
              <div className="mt-3 min-h-[8.6rem] sm:hidden">
                {Lesson || (
                  <p key={shown} className="caption-in rounded-2xl bg-surface p-4 text-sm leading-snug text-ink ring-1 ring-line">
                    {current ? current.log : "Tap Pay and watch the machine."}
                  </p>
                )}
              </div>

              <div className="machine-flow mt-8 max-sm:sr-only">
                <ol className="relative space-y-1.5 before:absolute before:bottom-5 before:left-5 before:top-5 before:w-px before:bg-line">
                  {NODES.map((node, n) => {
                    const s = state[n];
                    const on = current?.at === n;
                    return (
                      <li key={node.label} className={`relative flex items-center gap-3 rounded-2xl py-1 pr-2 transition ${on ? "bg-surface" : ""}`}>
                        <span
                          className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm transition-colors duration-300 ${
                            s ? tone[s] : "border-line bg-surface text-muted"
                          } ${on ? "scale-110" : ""}`}
                          aria-hidden="true"
                        >
                          {s ? mark[s] : n + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] font-semibold leading-tight">
                            {node.label}
                            {node.mine && <span className="ml-2 whitespace-nowrap rounded-full bg-accent-soft px-2 py-0.5 align-middle font-mono text-[11px] font-medium text-accent2">I worked here</span>}
                          </span>
                          <span className="block text-[13px] leading-snug text-muted">{node.sub}</span>
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <div className="rounded-2xl bg-surface p-4 font-mono text-xs leading-relaxed ring-1 ring-line" aria-live="polite">
                  {shown === 0 ? (
                    <p className="text-muted">Press Pay ₹20 to send the payment. Each stop lights up here, step by step.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {frames.map((f, n) => (
                        <li key={`${turn}-${n}`} className={`caption-in ${f.s === "fail" ? "text-accent2" : f.s === "wait" ? "text-amber-700" : "text-ink"}`}>
                          <span className="text-muted">{mark[f.s]} </span>
                          {f.log}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <div className="mt-6 min-h-[12rem] max-sm:hidden">{Lesson}</div>
            </Reveal>
          </div>
          {three !== "ready" && (
            <div className="machine-flat">
              <Phone screen={phone} onPay={() => run(0)} />
            </div>
          )}
        </div>
      </div>

      {/* Inside the machine: each part stands for a product */}
      <div ref={secB} className="machine-b relative">
        <div className="machine-stay">
        <div className={`${pin3d} overflow-clip`}>
          <h3 className="sr-only">Inside the machine: six products I worked on</h3>
          <svg ref={lines} className="machine-lines" aria-hidden="true">
            {machineParts.map((p) => (
              <g key={p.part}>
                <polyline />
                <circle r="3" />
              </g>
            ))}
          </svg>
          {machineParts.map((p, i) => (
            <div key={p.part} ref={(el) => (labels.current[i] = el)} className={`machine-label ${p.side} ${active === i ? "on" : ""}`} style={{ "--row": Math.floor(i / 2) }}>
              <button type="button" onClick={() => stage.current?.goTo(i)} aria-current={active === i}>
                <small>{p.name}</small>
                <strong>{p.title}</strong>
                <em>{p.metric}</em>
              </button>
              <div className="machine-why">
                <p>{p.why}</p>
                {p.index !== null && (
                  <button type="button" tabIndex={active === i ? 0 : -1} onClick={() => window.dispatchEvent(new CustomEvent("case:open", { detail: { index: p.index, from: "machine" } }))}>
                    Open the case →
                  </button>
                )}
              </div>
            </div>
          ))}
          <div className="machine-dots">
            {machineParts.map((p, i) => (
              <button key={p.part} type="button" aria-label={p.name} className={active === i ? "on" : ""} onClick={() => stage.current?.goTo(i)} />
            ))}
          </div>
          <div className="machine-tools">
            <button
              type="button"
              aria-pressed={blueprint}
              onClick={() => {
                stage.current?.blueprint(!blueprint);
                setBlueprint(!blueprint);
              }}
            >
              {blueprint ? "Back to the machine" : "See the blueprint"}
            </button>
            <button type="button" className="max-sm:!hidden" onClick={() => secC.current?.nextElementSibling?.scrollIntoView({ behavior: "smooth" })}>
              Skip ahead ↓
            </button>
          </div>
        </div>
        </div>
      </div>

      <div ref={secC} className="machine-c relative">
        <div className={`${pin3d} mx-auto flex max-w-page items-end px-6 pb-10 sm:items-center sm:px-10 sm:pb-0`}>
          <div className="machine-end w-full max-sm:pr-12 sm:ml-auto sm:max-w-md">
            <h3 className="text-[2.3rem] font-semibold leading-none tracking-tight sm:text-6xl">
              All six, back in <em className="sm:block font-serif font-normal text-accent">one.</em>
            </h3>
            <p className="mt-4 text-lg text-muted">People never see the parts. They pay, and it works. That is the job.</p>
          </div>
        </div>
      </div>
      <span className="block" aria-hidden="true" />
    </section>
  );
};

export default BreakPayment;
