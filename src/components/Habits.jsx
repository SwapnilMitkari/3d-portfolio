import Reveal from "./Reveal";
import { habits } from "../data/content";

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

  if (type === "cards")
    // User stories sliding through a short cycle
    return (
      <div className="relative flex h-full items-center justify-center overflow-hidden">
        {range(3).map((i) => (
          <span key={i} className="habit-card absolute rounded-xl bg-surface px-5 py-3 text-sm font-medium shadow ring-1 ring-line" style={{ "--i": i }}>
            Story #{24 + i} · 4 days
          </span>
        ))}
      </div>
    );

  // Two people, growing together
  return (
    <div className="flex h-full items-center justify-center gap-6">
      {range(3).map((i) => (
        <span key={i} className={`habit-pulse flex h-14 w-14 items-center justify-center rounded-full font-mono text-xs ${i === 1 ? "bg-accent text-white" : "bg-ink text-white"}`} style={{ "--i": i }}>
          {["40%", "→", "72%"][i]}
        </span>
      ))}
    </div>
  );
};

const Habits = () => {
  return (
    <section id="habits" className="section">
      <Reveal>
        <p className="eyebrow">How I work</p>
        <h2 className="title">
          Four <em>habits.</em>
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">Not principles on a poster. Each one comes with the number it moved.</p>
      </Reveal>

      <div className="mt-14 border-t border-line">
        {habits.map((habit, index) => (
          <Reveal key={habit.title} className="grid gap-8 border-b border-line py-12 md:grid-cols-2 md:items-center">
            <div className={index % 2 ? "md:order-2" : ""}>
              <p className="font-serif text-7xl italic leading-none text-ink">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-4 text-3xl font-semibold tracking-tight">{habit.title}</h3>
              <p className="mt-3 max-w-md text-lg leading-relaxed text-muted">{habit.body}</p>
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
