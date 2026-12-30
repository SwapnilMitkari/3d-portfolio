import { useCallback, useEffect, useRef, useState } from "react";
import Mark from "./Mark";
import useBackToClose from "./useBackToClose";
import { profile } from "../data/content";

// Ask about my work: a small chat that answers from the portfolio's own content
// through /api/chat. Opens from the corner button or any "chat:open" event.

const STARTERS = [
  "Why hire you for a payments PM role?",
  "How did you take UPI success from 79% to 92%?",
  "Explain UPI like I'm new to it",
  "What do you do off the clock?",
];

const HELLO = "Hi, I'm Swapnil. Ask me anything about my work, payments, or how I think. Answers come only from what's on this site.";

const OFFLINE = `The chat is off right now. Email me at ${profile.email} and I'll reply.`;
const offlineAnswer = (q) => import("../lib/answers").then((m) => m.default(q)).catch(() => OFFLINE);
const BUSY = "Lots of questions right now! Give me a minute and try again.";

const Panel = ({ onClose }) => {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  useBackToClose(onClose);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    inputRef.current?.focus({ preventScroll: true });
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, waiting]);

  const ask = async (question) => {
    const q = question.trim().slice(0, 500);
    if (!q || waiting) return;
    const next = [...messages, { role: "user", content: q }];
    setMessages(next);
    setDraft("");
    setWaiting(true);
    let reply;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.filter((m) => !m.note) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.reply) reply = { role: "assistant", content: data.reply };
      else reply = { role: "assistant", content: res.status === 429 ? BUSY : await offlineAnswer(q), note: true };
    } catch {
      reply = { role: "assistant", content: await offlineAnswer(q), note: true };
    }
    setMessages((m) => [...m, reply]);
    setWaiting(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Ask about my work"
      className="chat-in fixed inset-x-2 bottom-2 top-[4.5rem] z-50 flex flex-col overflow-hidden rounded-3xl bg-surface shadow-2xl ring-1 ring-ink/10 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:top-auto sm:h-[36rem] sm:max-h-[calc(100vh-7rem)] sm:w-[24rem]"
    >
      <div className="flex items-center gap-3 bg-ink px-4 py-3 text-white">
        <Mark className="h-10 w-10 rounded-xl ring-1 ring-white/20" />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block font-semibold">Ask about my work</span>
          <span className="flex items-center gap-1.5 text-xs text-white/70">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400" aria-hidden="true" />
            Answers from this site only
          </span>
        </span>
        <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white" aria-label="Close chat">
          ✕
        </button>
      </div>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
        <Bubble from="assistant">{HELLO}</Bubble>
        {messages.length === 0 && (
          <div className="flex flex-col items-start gap-2 pt-1">
            {STARTERS.map((s) => (
              <button key={s} type="button" onClick={() => ask(s)} className="min-h-[2.75rem] rounded-2xl border border-line bg-paper px-3.5 py-2 text-left text-sm font-medium text-ink transition hover:border-ink">
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <Bubble key={i} from={m.role}>
            {m.content}
          </Bubble>
        ))}
        {waiting && (
          <Bubble from="assistant">
            <span className="flex gap-1 py-1" aria-label="Typing">
              {[0, 150, 300].map((d) => (
                <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d}ms` }} />
              ))}
            </span>
          </Bubble>
        )}
      </div>

      <form
        className="flex items-end gap-2 border-t border-line bg-surface p-3"
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
      >
        <label htmlFor="ask-mini" className="sr-only">
          Your question
        </label>
        <textarea
          id="ask-mini"
          ref={inputRef}
          rows={1}
          maxLength={500}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              ask(draft);
            }
          }}
          placeholder="Ask about my work…"
          className="max-h-28 min-h-[2.75rem] flex-1 resize-none rounded-2xl border border-line bg-paper px-3.5 py-2.5 text-base text-ink placeholder:text-muted focus:border-ink focus:outline-none sm:text-sm"
        />
        <button type="submit" disabled={!draft.trim() || waiting} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white transition hover:bg-ink disabled:bg-line disabled:text-muted" aria-label="Send">
          ↑
        </button>
      </form>
      <p className="bg-surface px-4 pb-2 text-center text-xs text-muted">AI answers, may be wrong. For anything important, email Swapnil.</p>
    </div>
  );
};

const Bubble = ({ from, children }) =>
  from === "user" ? (
    <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-sm leading-relaxed text-white">{children}</div>
  ) : (
    <div className="w-fit max-w-[90%] whitespace-pre-line rounded-2xl rounded-bl-md bg-paper px-3.5 py-2 text-sm leading-relaxed text-ink">{children}</div>
  );

const AskMini = () => {
  const [open, setOpen] = useState(false);
  const [atCounter, setAtCounter] = useState(true);
  const close = useCallback(() => setOpen(false), []);

  // On phones the button would sit on top of the amounts, so it waits until the counter is scrolled past.
  useEffect(() => {
    const hero = document.getElementById("home");
    if (!hero) return setAtCounter(false);
    const io = new IntersectionObserver(([e]) => setAtCounter(e.isIntersecting), { rootMargin: "-40% 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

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
          className={`chat-launch ${atCounter ? "max-sm:hidden" : ""} fixed bottom-24 right-3 z-30 flex items-center gap-2 rounded-full bg-surface py-1.5 pl-1.5 pr-1.5 text-sm font-semibold text-ink shadow-xl ring-1 ring-ink/10 transition hover:scale-105 sm:bottom-6 sm:right-6 sm:pr-4`}
          aria-label="Ask about my work"
        >
          <span className="relative">
            <Mark className="h-10 w-10" />
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-surface bg-green-500" aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">Ask about my work</span>
        </button>
      )}
      {open && <Panel onClose={close} />}
    </>
  );
};

export default AskMini;
