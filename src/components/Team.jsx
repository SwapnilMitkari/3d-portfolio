import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import Count from "./Count";
import { team } from "../data/content";
import "./Team.css";

// Where the six people stand: scattered at first, then in a ring around one board.
const BEFORE = [[52, 44], [214, 26], [338, 62], [84, 196], [236, 214], [352, 178]];
const AFTER = [[110, 58], [200, 28], [290, 58], [110, 182], [200, 212], [290, 182]];

export const Pod = ({ together }) => (
  <svg viewBox="0 0 400 240" className={`pod ${together ? "is-together" : ""}`} role="img" aria-label={together ? "Six people joined around one board" : "Six people working apart"}>
    {AFTER.map(([x, y], i) => (
      <line key={i} x1="200" y1="120" x2={x} y2={y} pathLength="1" style={{ "--i": i }} />
    ))}
    <g className="pod-board">
      <rect x="158" y="92" width="84" height="56" rx="10" />
      {[0, 1, 2].map((c) => (
        <g key={c} className="pod-cards" style={{ "--i": c }}>
          <rect x={167 + c * 23} y="101" width="19" height="9" rx="2.5" />
          <rect x={167 + c * 23} y="114" width="19" height="9" rx="2.5" />
          {c > 0 && <rect x={167 + c * 23} y="127" width="19" height="9" rx="2.5" />}
        </g>
      ))}
    </g>
    {AFTER.map((to, i) => {
      const [x, y] = together ? to : BEFORE[i];
      return (
        <g key={i} className="pod-person" style={{ transform: `translate(${x}px, ${y}px)`, "--i": i }}>
          <circle r="17" />
          <circle className="pod-face" cy="-4.5" r="4.6" />
          <path className="pod-face" d="M-8.5 9.5a8.5 7.5 0 0 1 17 0z" />
        </g>
      );
    })}
  </svg>
);

// How I lead: a pod of six, before and after. Every figure is from the resume.
const Team = () => {
  const [together, setTogether] = useState(false);
  const touched = useRef(false);
  const box = useRef(null);

  // It pulls together by itself the first time it is seen; after that the buttons decide.
  useEffect(() => {
    let timer;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = setTimeout(() => !touched.current && setTogether(true), 1100);
      },
      { threshold: 0.4 }
    );
    io.observe(box.current);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, []);

  const set = (v) => {
    touched.current = true;
    setTogether(v);
  };
  const days = together ? team.delay.after : team.delay.before;

  return (
    <section id="team" className="section" aria-labelledby="team-title">
      <Reveal className="grid overflow-hidden rounded-[2rem] border border-line bg-surface lg:grid-cols-[1fr_1.05fr]">
        <div className="flex flex-col p-6 sm:p-10">
          <p className="eyebrow">How I lead</p>
          <h3 id="team-title" className="title">
            Six people. <em className="sm:block">One board.</em>
          </h3>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">{team.intro}</p>
          <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:mt-auto lg:pt-8">
            {team.facts.map((f) => (
              <li key={f.value} className="border-t border-line pt-4">
                <p className="text-3xl font-semibold tracking-tight">
                  <Count>{f.value}</Count>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.label}</p>
              </li>
            ))}
          </ul>
        </div>

        <div ref={box} className="flex flex-col bg-ink p-6 text-white sm:p-10">
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/60">The pod</p>
            <div className="flex rounded-full bg-white/10 p-1" role="group" aria-label="Compare the pod before and after">
              {[["Before", false], ["After", true]].map(([name, v]) => (
                <button key={name} type="button" aria-pressed={together === v} onClick={() => set(v)} className={`min-h-[2.75rem] rounded-full px-5 text-sm font-medium transition-colors ${together === v ? "bg-white text-ink" : "text-white hover:bg-white/10"}`}>
                  {name}
                </button>
              ))}
            </div>
          </div>
          <Pod together={together} />
          <div className="mt-auto">
            <p className="flex items-baseline justify-between gap-4">
              <span className="text-white/70">{team.delay.label}</span>
              <span className="text-3xl font-semibold tabular-nums tracking-tight" aria-live="polite">
                {days} days
              </span>
            </p>
            <div className="mt-3 grid grid-cols-12 gap-1.5" aria-hidden="true">
              {Array.from({ length: team.delay.before }, (_, i) => (
                <span key={i} className={`pod-day h-7 rounded-md sm:h-8 ${i < days ? "is-late" : ""}`} style={{ "--i": together ? team.delay.before - 1 - i : i }} />
              ))}
            </div>
            <p className="mt-3 text-xs text-white/60">One block is one day late</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
};

export default Team;
