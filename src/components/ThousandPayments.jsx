import { useEffect, useMemo, useRef, useState } from "react";
import Reveal from "./Reveal";
import { receipt } from "../lib/stall";

// What thirteen points feel like: 1,000 payments of ₹20, drawn one by one.
// 79% and 92% are the real start and end. The amounts and the steps between are an illustration.

const TOTAL = 1000;
const FROM = 79;
const TO = 92;

// Which payments fail first, shuffled once with a fixed seed so the picture never jumps.
const order = (() => {
  const list = Array.from({ length: TOTAL }, (_, i) => i);
  let seed = 20;
  for (let i = TOTAL - 1; i > 0; i -= 1) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  const rank = new Array(TOTAL);
  list.forEach((payment, r) => (rank[payment] = r));
  return rank;
})();

const ThousandPayments = () => {
  const [rate, setRate] = useState(FROM);
  const canvasRef = useRef(null);
  const amount = useRef(new Float32Array(TOTAL)); // 0 = paid, 1 = failed; eased towards the target
  const failed = Math.round(TOTAL * (1 - rate / 100));
  const still = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let raf = 0;
    const draw = () => {
      const width = canvas.clientWidth;
      const cols = width < 600 ? 25 : 50;
      const cell = width / cols;
      const rows = TOTAL / cols;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(width * dpr);
      const h = Math.round(cell * rows * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, cell * rows);
      let moving = false;
      for (let i = 0; i < TOTAL; i += 1) {
        const target = order[i] < failed ? 1 : 0;
        const a = amount.current;
        a[i] = still || Math.abs(target - a[i]) < 0.02 ? target : a[i] + (target - a[i]) * 0.16;
        if (a[i] !== target) moving = true;
        const x = (i % cols) * cell + cell / 2;
        const y = Math.floor(i / cols) * cell + cell / 2;
        const r = cell * (0.33 - a[i] * 0.05);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        if (a[i] > 0.5) {
          ctx.fillStyle = "#FF5A45";
          ctx.fill();
        } else {
          ctx.fillStyle = "#2C7A5E";
          ctx.fill();
        }
      }
      if (moving) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    });
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [failed, still]);

  const change = (value) => {
    setRate(value);
    if (value === TO) receipt.add("130 payments saved in 1,000", "79→92%");
  };

  return (
    <section id="thousand" className="bg-stall text-[#fbf6e9]">
      <div className="mx-auto grid max-w-[78rem] gap-10 px-6 py-16 sm:px-10 sm:py-24 lg:grid-cols-[1fr_1.5fr] lg:items-center lg:gap-16">
        <Reveal>
          <h2 className="title">What thirteen points feel like.</h2>
          <p className="mt-4 text-lg leading-relaxed text-[#e3ead9]">Each dot is someone paying ₹20 for chai. Drag the rate from where UPI was to where it got to, and count who is left standing at the counter.</p>

          <label className="mt-8 block">
            <span className="flex items-baseline justify-between font-semibold">
              UPI success rate
              <output className="font-serif text-5xl leading-none text-lamp">{rate}%</output>
            </span>
            <input
              type="range"
              min={FROM}
              max={TO}
              step="1"
              value={rate}
              onChange={(e) => change(Number(e.target.value))}
              className="film-seek rate-seek mt-5 w-full"
              style={{ "--p": `${((rate - FROM) / (TO - FROM)) * 100}%` }}
              aria-valuetext={`${rate} percent, ${failed} of 1,000 payments fail`}
            />
            <span className="mt-2 flex justify-between text-sm text-[#cfdccb]">
              <span>79%, at the start</span>
              <span>92%, four months later</span>
            </span>
          </label>

          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-white/25 pt-6">
            <div className="flex flex-col-reverse">
              <dt className="text-[#cfdccb]">people whose payment failed</dt>
              <dd className="font-serif text-4xl leading-none">{failed}</dd>
            </div>
            <div className="flex flex-col-reverse">
              <dt className="text-[#cfdccb]">the shop did not receive</dt>
              <dd className="font-serif text-4xl leading-none">₹{(failed * 20).toLocaleString("en-IN")}</dd>
            </div>
          </dl>
        </Reveal>
        <div>
          <canvas ref={canvasRef} role="img" aria-label={`1,000 payments drawn as dots. ${failed} are red because they failed.`} className="block aspect-[25/40] w-full min-[600px]:aspect-[50/20]" />
          <p className="mt-4 text-sm text-[#cfdccb]">An illustration. 79% and 92% are the real rates; the ₹20 payments and the steps between are here to show the scale.</p>
        </div>
      </div>
    </section>
  );
};

export default ThousandPayments;
