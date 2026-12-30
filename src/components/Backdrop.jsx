// The page background: faint concentric rings, a few long lines and scattered dots,
// in the spirit of a blueprint. Fixed behind everything, and purely decorative.

// Small seeded random generator, so the dots land in the same places on every visit.
const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const random = seeded(42);
const DOTS = Array.from({ length: 70 }, () => ({ x: random() * 1440, y: random() * 900, r: random() < 0.15 ? 1.8 : 1.1 }));

const Backdrop = () => {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="#111" strokeOpacity="0.06">
          {[160, 300, 460, 640, 840].map((r) => (
            <circle key={r} cx="720" cy="40" r={r} />
          ))}
        </g>
        <g fill="none" stroke="#111" strokeOpacity="0.05">
          {[380, 620].map((r) => (
            <circle key={r} cx="1300" cy="760" r={r} />
          ))}
          <path d="M-40 260 L1480 120" />
          <path d="M-40 720 L1480 520" />
          <path d="M980 -40 L1220 940" />
        </g>
        <g fill="#111" fillOpacity="0.12">
          {DOTS.map((dot, i) => (
            <circle key={i} cx={dot.x} cy={dot.y} r={dot.r} fill={i % 9 === 0 ? "#e1262d" : undefined} fillOpacity={i % 9 === 0 ? 0.35 : undefined} />
          ))}
        </g>
      </svg>
      {/* Only this dashed ring visibly turns, so only it moves, on its own layer. */}
      <svg className="backdrop-spin absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <circle cx="720" cy="40" r="560" fill="none" stroke="#e1262d" strokeOpacity="0.12" strokeDasharray="2 10" />
      </svg>
    </div>
  );
};

export default Backdrop;
