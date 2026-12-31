import { useCallback, useEffect, useRef, useState } from "react";
import Mark from "./Mark";
import useBackToClose from "./useBackToClose";
import { profile } from "../data/content";

// Ask me directly: the visitor picks or types a question, and it goes to Swapnil himself by WhatsApp or email.
// Opens from the corner button or any "chat:open" event.

const STARTERS = [
  "Why hire you for a payments PM role?",
  "How did you take UPI success from 79% to 92%?",
  "How did you lead your team of six?",
];

const Panel = ({ onClose }) => {
  const [draft, setDraft] = useState("");
  const inputRef = useRef(null);
  // On a phone it fills the screen; on a laptop it sits in the corner.
  useBackToClose(onClose, window.matchMedia("(max-width: 639px)").matches);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const text = encodeURIComponent(`Hi Swapnil, I saw your portfolio. ${draft.trim()}`.trim());
  const whatsapp = `https://wa.me/${profile.phone.replace(/\D/g, "")}?text=${text}`;
  const email = `mailto:${profile.email}?subject=${encodeURIComponent("A question from your portfolio")}&body=${text}`;
  const button = "flex min-h-[3rem] items-center justify-center rounded-full px-4 text-sm font-semibold transition";

  return (
    <div
      role="dialog"
      aria-label="Ask me directly"
      className="chat-in fixed inset-x-2 bottom-2 z-50 flex max-h-[calc(100svh-5.5rem)] flex-col overflow-hidden rounded-3xl bg-surface shadow-2xl ring-1 ring-ink/10 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[24rem]"
    >
      <div className="flex items-center gap-3 bg-ink px-4 py-3 text-white">
        <Mark className="h-10 w-10 rounded-xl ring-1 ring-white/20" />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block font-semibold">Ask me directly</span>
          <span className="block text-xs text-white/70">No bot here. I read these myself.</span>
        </span>
        <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white" aria-label="Close">
          ✕
        </button>
      </div>

      <div className="overflow-y-auto overscroll-contain p-4">
        <p className="text-sm leading-relaxed text-ink">Most portfolios give you a chatbot. I'd rather talk. Pick a question or write your own, and it comes straight to me.</p>
        <div className="mt-3 flex flex-col items-start gap-2">
          {STARTERS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={draft === s}
              onClick={() => {
                setDraft(s);
                inputRef.current?.focus({ preventScroll: true });
              }}
              className={`min-h-[2.75rem] rounded-2xl border px-3.5 py-2 text-left text-sm font-medium text-ink transition hover:border-ink ${draft === s ? "border-ink bg-surface" : "border-line bg-paper"}`}
            >
              {s}
            </button>
          ))}
        </div>
        <label htmlFor="ask-mini" className="sr-only">
          Your question
        </label>
        <textarea
          id="ask-mini"
          ref={inputRef}
          rows={2}
          maxLength={500}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write your question…"
          className="mt-3 block w-full resize-none rounded-2xl border border-line bg-paper px-3.5 py-2.5 text-base text-ink placeholder:text-muted focus:border-ink focus:outline-none sm:text-sm"
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${button} bg-accent text-white hover:bg-ink`}>
            WhatsApp me ↗
          </a>
          <a href={email} className={`${button} bg-ink text-white hover:bg-accent`}>
            Email me
          </a>
        </div>
        <a href={profile.booking} target="_blank" rel="noopener noreferrer" className="mt-1 flex min-h-[2.75rem] items-center justify-center text-sm font-medium text-accent2 underline-offset-4 hover:underline">
          or book 15 minutes ↗
        </a>
      </div>
    </div>
  );
};

const AskMini = () => {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("chat:open", show);
    return () => window.removeEventListener("chat:open", show);
  }, []);

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="chat-launch group fixed bottom-6 right-6 z-30 hidden items-center rounded-full bg-surface p-1.5 text-sm font-semibold text-ink shadow-xl ring-1 ring-ink/10 transition hover:scale-105 sm:flex"
          aria-label="Ask me directly"
        >
          <Mark className="h-10 w-10" />
          {/* Phones open this from "Hello" in the menu instead, so nothing floats over the text. Label: only on wide screens or on hover, so it never sits on top of the text. */}
          <span className="hidden whitespace-nowrap px-2.5 group-hover:sm:inline group-focus-visible:sm:inline min-[1600px]:inline">Ask me directly</span>
        </button>
      )}
      {open && <Panel onClose={close} />}
    </>
  );
};

export default AskMini;
