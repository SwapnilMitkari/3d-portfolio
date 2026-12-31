import { useEffect, useRef } from "react";
import Count from "./Count";
import Reveal from "./Reveal";
import { numbers } from "../data/content";

// 20 lakh calls a day is about 23 every second. This counts them from the moment the page opened.
const PER_SECOND = 2000000 / 86400;
const Live = () => {
  const ref = useRef(null);
  useEffect(() => {
    let timer;
    const show = () => ref.current && (ref.current.textContent = Math.round((performance.now() / 1000) * PER_SECOND).toLocaleString("en-IN"));
    const io = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      show();
      if (entry.isIntersecting) timer = setInterval(show, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 2000 : 120);
    });
    io.observe(ref.current);
    return () => {
      clearInterval(timer);
      io.disconnect();
    };
  }, []);
  return (
    <p className="text-xs leading-snug text-muted">
      At that pace, <span ref={ref} className="font-mono font-medium tabular-nums text-accent2">0</span> calls since you opened this page.
    </p>
  );
};

// A field of exactly cols × rows marks that lights up from left to right.
const Marks = ({ cols, rows, className = "" }) => (
  <div className={`marks ${className}`} style={{ "--c": cols, "--r": rows, aspectRatio: `${cols} / ${rows}` }} aria-hidden="true">
    <i />
  </div>
);

// One small picture per tile, in the order of numbers.tiles.
const pictures = [
  <div key="launches" className="flex h-9 items-center gap-7 pl-3" aria-hidden="true">
    {[0, 1, 2].map((i) => <span key={i} className="ripple" style={{ "--i": i }} />)}
  </div>,
  <Marks key="features" cols={20} rows={4} />,
  <Live key="calls" />,
  <Marks key="branches" cols={40} rows={10} />,
];

// One square for each crore: 192 of them.
const Crores = () => (
  <svg viewBox="0 0 330 60" className="crores mt-8 w-full sm:mt-10" aria-hidden="true">
    {Array.from({ length: 192 }, (_, i) => (
      <rect key={i} x={(i % 33) * 10 + 1} y={Math.floor(i / 33) * 10 + 1} width="7.4" height="7.4" rx="1.6" style={{ transitionDelay: `${i * 7}ms` }} />
    ))}
  </svg>
);

const Numbers = () => {
  return (
    <section id="numbers" className="section">
      <Reveal className="grid gap-6 md:grid-cols-2 md:items-end">
        <div>
          <p className="eyebrow">The receipts</p>
          <h3 className="title">
            At <em>scale.</em>
          </h3>
        </div>
        <p className="text-lg text-muted md:max-w-md md:justify-self-end">The size of the products I worked on, and what they moved.</p>
      </Reveal>

      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
        <Reveal className="col-span-2 flex flex-col justify-between rounded-3xl bg-ink p-7 text-white sm:p-8 md:row-span-2">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/50">Business impact · RBL Bank</p>
          <div>
            <Crores />
            <p className="mt-2 text-xs text-white/60">One square is ₹1 Cr</p>
            <p className="mt-6 text-6xl font-semibold tracking-tight sm:text-8xl">
              <span className="text-accent">₹</span>
              <Count ms={1700}>{numbers.hero.value.replace("₹", "")}</Count>
            </p>
            <p className="mt-4 max-w-sm text-white/70">{numbers.hero.label}</p>
          </div>
        </Reveal>

        {numbers.tiles.map((tile, index) => (
          <Reveal key={tile.label} delay={index * 80} className="flex flex-col rounded-3xl border border-line bg-surface p-5 sm:p-6">
            <p className="text-3xl font-semibold tracking-tight sm:text-4xl">
              <Count>{tile.value}</Count>
            </p>
            <p className="mb-5 mt-2 text-sm text-muted">{tile.label}</p>
            <div className="mt-auto">{pictures[index]}</div>
          </Reveal>
        ))}

        <Reveal className="award-strip relative col-span-2 overflow-hidden rounded-3xl bg-accent p-7 text-white md:col-span-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-white">Recognition</p>
          <div className="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {numbers.recognition.map((item, i) => (
              <div key={item.title} className="rise" style={{ "--d": `${200 + i * 130}ms` }}>
                <p className="text-lg font-semibold sm:text-2xl">{item.title}</p>
                <p className="mt-1 text-sm text-white">{item.note}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Numbers;
