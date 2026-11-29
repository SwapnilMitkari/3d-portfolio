import Reveal from "./Reveal";
import { habits, habitsQuote } from "../data/content";

const range = (n) => Array.from({ length: n }, (_, i) => i);

// Small looping illustration for each habit.
const Art = ({ type }) => {
  if (type === "scan")
    // A lens sweeping over failed payments, one of them turning out to be the real cause
    return (
      <div className="relative flex h-full items-center justify-center gap-3 overflow-hidden">
        {["ERR 01", "ERR 02", "ROOT", "ERR 04"].map((code) => (
          <span key={code} className={`rounded-lg px-3 py-2 font-mono text-xs ${code === "ROOT" ? "bg-accent text-white" : "bg-surface text-muted ring-1 ring-line"}`}>
            {code}
          </span>
        ))}
        <span className="habit-scan absolute left-[18%] h-16 w-16 rounded-full border-4 border-ink bg-white/30" aria-hidden="true" />
      </div>
    );

  if (type === "bars")
    // RICE scores filling in for each request
    return (
      <div className="flex h-full flex-col justify-center gap-3 px-10">
        {["Reach", "Impact", "Confidence", "Effort"].map((label, i) => (
          <div key={label} className="flex items-center gap-3">
            <span className="w-24 font-mono text-xs text-muted">{label}</span>
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-surface ring-1 ring-line">
              <span className="habit-bar block h-full rounded-full bg-accent" style={{ "--i": i, width: `${60 + i * 10}%` }} />
            </span>
          </div>
        ))}
      </div>
    );

  if (type === "veg")
    // QuickFarm: organic vegetables dropping into a delivery basket, customers counting up
    return (
      <div className="flex h-full items-center justify-center gap-8 px-6">
        <div className="relative flex h-36 w-36 flex-col items-center justify-end">
          {["🥕", "🥬", "🍅", "🌽"].map((veg, i) => (
            <span key={veg} className="veg-drop absolute top-0 text-2xl" style={{ "--i": i, left: `${12 + i * 20}%` }}>
              {veg}
            </span>
          ))}
          <div className="relative z-10 w-full rounded-b-3xl rounded-t-md border-4 border-ink bg-[#d9a066] py-2 text-center font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
            QuickFarm
          </div>
        </div>
        <div className="text-center">
          <p className="text-3xl font-semibold tracking-tight text-ink">180</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">customers · 3 weeks</p>
          <p className="mt-2 rounded-full bg-[#d9fdd3] px-2 py-0.5 text-[10px] font-semibold text-green-800">Organic · at your door</p>
        </div>
      </div>
    );

  if (type === "chat")
    // A banking chat on WhatsApp: the customer asks, the bank answers, done
    return (
      <div className="flex h-full flex-col justify-center gap-2 px-10">
        {[
          ["me", "Hi! Can I open an FD here?"],
          ["bank", "Sure. How much, and for how long?"],
          ["me", "1 lakh, 1 year"],
          ["bank", "Done ✓ Your FD is open."],
        ].map(([who, text], i) => (
          <span
            key={text}
            className={`story-pop max-w-[80%] rounded-2xl px-3 py-1.5 text-xs ${who === "me" ? "self-end rounded-br-sm bg-[#d9fdd3] text-ink" : "self-start rounded-bl-sm bg-surface text-ink ring-1 ring-line"}`}
            style={{ animationDelay: `${0.4 + i * 0.6}s` }}
          >
            {text}
          </span>
        ))}
      </div>
    );

  if (type === "tool")
    // An internal tool given a consumer-grade finish, with branch teams lighting up
    return (
      <div className="flex h-full items-center justify-center gap-6 px-6">
        <div className="w-40 rounded-xl bg-surface p-3 shadow ring-1 ring-line">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">Employee view</p>
          <p className="mt-1 text-sm font-semibold">Customer context</p>
          <div className="mt-2 grid gap-1">
            {range(3).map((i) => (
              <span key={i} className="habit-bar block h-1.5 rounded-full bg-accent/70" style={{ "--i": i, width: `${90 - i * 20}%` }} />
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {range(9).map((i) => (
            <span key={i} className="story-light h-4 w-4 rounded" style={{ "--i": i }} />
          ))}
        </div>
      </div>
    );

  // Maintenance cost shrinking as the monitoring framework kicks in
  return (
    <div className="flex h-full flex-col justify-center gap-3 px-10">
      <span className="font-mono text-xs text-muted">Maintenance cost</span>
      <span className="h-4 overflow-hidden rounded-full bg-surface ring-1 ring-line">
        <span className="habit-shrink block h-full rounded-full bg-accent" />
      </span>
      <span className="flex justify-between font-mono text-[10px] text-muted">
        <span>before</span>
        <span>after · −72%</span>
      </span>
    </div>
  );
};

const Habits = () => {
  return (
    <section id="habits" className="section">
      <Reveal>
        <p className="eyebrow">How I work</p>
        <h2 className="title">
          Six <em>habits.</em>
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">Not principles on a poster. Each one comes with the number it moved.</p>
        <blockquote className="mt-8 max-w-3xl border-l-4 border-accent pl-5">
          <p className="font-serif text-2xl italic leading-snug sm:text-3xl">"{habitsQuote}"</p>
          <footer className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-muted">From my LinkedIn</footer>
        </blockquote>
      </Reveal>

      <div className="mt-14 border-t border-line">
        {habits.map((habit, index) => (
          <Reveal key={habit.title} className="grid gap-8 border-b border-line py-12 md:grid-cols-2 md:items-center">
            <div className={index % 2 ? "md:order-2" : ""}>
              <p className="font-serif text-7xl italic leading-none text-ink">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-4 text-3xl font-semibold tracking-tight">{habit.title}</h3>
              <p className="mt-3 max-w-md text-lg leading-relaxed text-muted">{habit.body}</p>
              <p className="mt-5 flex flex-wrap items-baseline gap-x-3">
                <span className="text-4xl font-semibold tracking-tight text-accent">{habit.metric}</span>
                <span className="text-sm text-muted">{habit.metricLabel}</span>
              </p>
            </div>
            <div className="h-52 rounded-3xl bg-paper ring-1 ring-line">
              <Art type={habit.art} />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default Habits;
