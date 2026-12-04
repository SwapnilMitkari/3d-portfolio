import ExperimentScene from "./ExperimentScene";
import Reveal from "./Reveal";
import { experiments } from "../data/experiments";

// The three phones fanned out in the hero card.
const featured = ["qr", "retry", "countdown"].map((scene) => experiments.find((e) => e.scene === scene));
const fan = ["-rotate-6 translate-y-6", "z-10 -mx-6 scale-105", "rotate-6 translate-y-6"];

const rows = [
  ["What", "what"],
  ["Why", "why"],
  ["UX", "ux"],
];

const Playground = () => {
  return (
    <section id="playground" className="section">
      <Reveal className="grid items-center gap-10 overflow-hidden rounded-[2rem] bg-ink p-7 text-white sm:p-12 lg:grid-cols-[1fr_1.05fr]">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/50">On the side · Playground</p>
          <h2 className="mt-5 text-5xl font-semibold leading-none tracking-tight sm:text-6xl">
            Eight everyday apps, redesigned in <em className="font-serif font-normal text-accent">motion.</em>
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/70">
            Concept screens for apps I use every day. Each one starts with a small moment of doubt, like waiting, paying or a failed payment, and uses motion to remove it.
          </p>
          <div className="mt-8 flex flex-wrap gap-2 font-mono text-xs">
            {["What it is", "Why it matters", "How the UX changes"].map((label, i) => (
              <span key={label} className={`rounded-full px-3 py-1 ${i === 2 ? "bg-accent" : "border border-white/25"}`}>
                {label}
              </span>
            ))}
          </div>
          <p className="mt-6 text-xs text-white/40">Speculative practice. Not affiliated with any of these brands.</p>
        </div>
        <div className="flex min-w-0 justify-center pb-8 pt-2" aria-hidden="true">
          {featured.map((e, i) => (
            <div key={e.scene} className={`hidden min-[420px]:block ${fan[i]} ${i === 1 ? "!block" : ""}`}>
              <div className="phone">
                <ExperimentScene scene={e.scene} />
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {experiments.map((e, i) => (
          <Reveal key={e.brand} as="figure" delay={(i % 4) * 90} className="flex flex-col overflow-hidden rounded-3xl border border-line bg-surface">
            <div className="flex justify-center px-6 pb-6 pt-7" style={{ background: e.soft }}>
              <div className="phone">
                <ExperimentScene scene={e.scene} />
              </div>
            </div>
            <figcaption className="flex flex-1 flex-col p-5">
              <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: e.tint }} />
                Concept for {e.brand}
              </p>
              <p className="mt-1 text-lg font-semibold leading-snug">{e.title}</p>
              <dl className="mt-4 grid gap-3 text-sm">
                {rows.map(([label, key]) => (
                  <div key={key} className="grid grid-cols-[2.6rem_1fr] gap-2">
                    <dt className={`pt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${key === "ux" ? "text-accent" : "text-muted"}`}>{label}</dt>
                    <dd className={`leading-relaxed ${key === "ux" ? "font-medium" : "text-muted"}`}>{e[key]}</dd>
                  </div>
                ))}
              </dl>
            </figcaption>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default Playground;
