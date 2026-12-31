import { useEffect, useRef, useState } from "react";

// Counts a figure up the first time it is seen: "₹192 Cr+", "79→92%" or "−72%".
// In "79→92%" the first number stays and the second one climbs from it. Screen readers get the final text.
const Count = ({ children, ms = 1400, className = "" }) => {
  const text = String(children);
  const ref = useRef(null);
  const [now, setNow] = useState(text);

  useEffect(() => {
    const node = ref.current;
    const found = [...text.matchAll(/\d[\d,]*/g)];
    if (!node || !found.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const last = found.at(-1);
    const num = (s) => Number(s.replace(/,/g, ""));
    const to = num(last[0]);
    const from = /→|to /.test(text) && found.length > 1 ? num(found.at(-2)[0]) : 0;
    const show = (v) => setNow(text.slice(0, last.index) + Math.round(v).toLocaleString("en-IN") + text.slice(last.index + last[0].length));
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (t) => {
          const k = Math.min(1, Math.max(0, (t - start) / ms));
          if (k >= 1) return setNow(text);
          show(from + (to - from) * (1 - (1 - k) ** 3));
          frame = requestAnimationFrame(tick);
          return undefined;
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(node);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [text, ms]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span aria-hidden="true">{now}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
};

export default Count;
