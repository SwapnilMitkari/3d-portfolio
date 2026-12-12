import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";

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

const BreakPayment = () => {
  const [pick, setPick] = useState(0);
  const [shown, setShown] = useState(0); // frames revealed so far
  const [running, setRunning] = useState(false);
  const [tried, setTried] = useState(false); // has the visitor pressed anything yet?
  const [broke, setBroke] = useState(false); // have they tried a failure yet?
  const timers = useRef([]);
  const scenario = SCENARIOS[pick];

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => stop, []);

  const run = (i) => {
    stop();
    setTried(true);
    if (i > 0) setBroke(true);
    setPick(i);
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

  const frames = scenario.frames.slice(0, shown);
  const current = frames.at(-1);
  const phone = [...frames].reverse().find((f) => f.phone)?.phone;
  // The latest state of each stop.
  const state = NODES.map((_, n) => [...frames].reverse().find((f) => f.at === n)?.s);
  const finished = shown > 0 && !running;
  // After a clean payment, point at the failures: that's the interesting part.
  const nudgeBreak = finished && pick === 0 && !broke;
  const step = (n, on) => (
    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold text-white ${on ? "bg-accent" : "bg-ink"}`} aria-hidden="true">
      {n}
    </span>
  );

  return (
    <section id="break" className="section !pt-0">
      <Reveal className="rounded-[2rem] border border-line bg-surface p-6 sm:p-12">
        <p className="eyebrow">Try it · UPI simulator</p>
        <h3 className="mt-4 text-[2.3rem] font-semibold leading-none tracking-tight sm:text-5xl">
          Pay ₹20 for chai. <em className="font-serif font-normal text-accent">Then break it.</em>
        </h3>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted sm:text-lg">
          First send ₹20 and watch it pass through five stops. Then pick what goes wrong and see how UPI recovers. Product work in payments is mostly designing these moments.
        </p>

        <div className="mt-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:gap-6">
          <div className="flex items-center gap-3">
            {step(1, !tried)}
            <button
              type="button"
              data-track="Payment broken"
              data-track-label="ok"
              onClick={() => run(0)}
              aria-pressed={pick === 0 && shown > 0}
              className="relative flex min-h-[2.75rem] shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 text-sm font-semibold text-white shadow-sm transition [@media(hover:hover)]:hover:bg-ink"
            >
              {!tried && <span className="absolute inset-0 animate-ping rounded-full bg-accent/30" aria-hidden="true" />}
              <span aria-hidden="true">▶</span> Pay ₹20
              {!tried && <span className="font-normal text-white/90">· start here</span>}
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <div className="flex shrink-0 items-center gap-3">
              {step(2, nudgeBreak)}
              <span className={`text-sm font-semibold transition-colors ${nudgeBreak ? "text-accent2" : "text-ink"}`}>
                {nudgeBreak ? "Now break it ⚡" : "Then break it:"}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 max-sm:pl-9" role="group" aria-label="Choose what goes wrong">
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
                    className={`min-h-[2.75rem] rounded-full px-3 text-[13px] font-medium transition before:mr-1.5 before:text-accent before:content-['⚡'] sm:px-4 sm:text-sm ${
                      pick === i && shown > 0 ? "bg-ink text-white" : `border bg-paper text-ink hover:border-ink ${nudgeBreak ? "border-accent" : "border-line"}`
                    }`}
                  >
                    {s.chip}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_15rem] lg:gap-12">
          <div className="min-w-0">
            <div className="sticky top-[4.75rem] z-20 mb-4 lg:hidden">
              <Phone screen={phone} compact />
            </div>
            <ol className="relative space-y-3 before:absolute before:bottom-5 before:left-5 before:top-5 before:w-px before:bg-line">
              {NODES.map((node, n) => {
                const s = state[n];
                const active = current?.at === n;
                return (
                  <li key={node.label} className={`relative flex items-center gap-4 rounded-2xl py-1 pr-2 transition ${active ? "bg-paper" : ""}`}>
                    <span
                      className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm transition-colors duration-300 ${
                        s ? tone[s] : "border-line bg-surface text-muted"
                      } ${active ? "scale-110" : ""}`}
                      aria-hidden="true"
                    >
                      {s ? mark[s] : n + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-tight">
                        {node.label}
                        {node.mine && <span className="ml-2 whitespace-nowrap rounded-full bg-accent-soft px-2 py-0.5 align-middle font-mono text-[11px] font-medium text-accent2">I worked here</span>}
                      </span>
                      <span className="block text-sm text-muted">{node.sub}</span>
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 min-h-[7.5rem] rounded-2xl bg-paper p-4 font-mono text-xs leading-relaxed sm:text-[13px]" aria-live="polite">
              {shown === 0 ? (
                <p className="text-muted">Tap ▶ Pay ₹20 to send the payment. Each stop lights up here, step by step.</p>
              ) : (
                <ul className="space-y-1">
                  {frames.map((f, n) => (
                    <li key={n} className={`caption-in ${f.s === "fail" ? "text-accent2" : f.s === "wait" ? "text-amber-700" : "text-ink"}`}>
                      <span className="text-muted">{mark[f.s]} </span>
                      {f.log}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="hidden lg:block">
            <Phone screen={phone} onPay={() => run(0)} />
          </div>
        </div>

        {finished && (
          <div className={`caption-in mt-8 rounded-2xl p-5 sm:p-6 ${scenario.lesson.mine ? "bg-accent text-white" : "bg-ink text-white"}`}>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white">{scenario.lesson.mine ? "Where I sat in this" : "Why it matters"}</p>
            <p className="mt-2 text-xl font-semibold leading-snug">{scenario.lesson.title}</p>
            <p className="mt-2 leading-relaxed text-white">{scenario.lesson.body}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {SCENARIOS.map((_, i) => i)
                .filter((i) => i !== pick && i !== 0)
                .slice(0, 2)
                .map((i) => (
                  <button key={SCENARIOS[i].key} type="button" onClick={() => run(i)} className="min-h-[2.75rem] rounded-full bg-white/15 px-4 font-medium transition hover:bg-white/25">
                    Try: {SCENARIOS[i].chip}
                  </button>
                ))}
            </div>
          </div>
        )}
      </Reveal>
    </section>
  );
};

export default BreakPayment;
