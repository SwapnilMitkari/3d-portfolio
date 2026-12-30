import { useEffect, useRef, useState } from "react";

// 400 dots that act out a case study, then re-form into the next one. The counts are real:
// "79 of 100" means exactly 316 of the 400 dots get through. Move the pointer through them and they step aside.

const N = 400;
const TAU = Math.PI * 2;
const HOLD = 4.6; // seconds before "before" turns into "after"
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (v) => Math.min(1, Math.max(0, v));
const smooth = (t) => t * t * (3 - 2 * t);

// The same shuffle on every visit.
const shuffled = (seed) => {
  const list = Array.from({ length: N }, (_, i) => i);
  let s = seed;
  for (let i = N - 1; i > 0; i -= 1) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};
const rank = shuffled(11);
const lane = shuffled(23).map((v) => v / (N - 1) - 0.5);

// Turns a drawing into N points, each 0..1 across a 3:1 box.
const points = (draw) => {
  const c = document.createElement("canvas");
  c.width = 360;
  c.height = 120;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.fillStyle = "#fff";
  draw(x);
  const { data } = x.getImageData(0, 0, 360, 120);
  const on = [];
  for (let gap = 4; gap > 0 && on.length < N; gap -= 1) {
    on.length = 0;
    for (let v = 0; v < 120; v += gap) for (let u = 0; u < 360; u += gap) if (data[(v * 360 + u) * 4 + 3] > 120) on.push([u / 360, v / 120]);
  }
  return rank.map((r) => on[Math.floor((r / N) * on.length)] || [0.5, 0.5]);
};
let shapes;
const getShapes = () => {
  shapes ||= {
    chat: points((x) => {
      const bubble = (l, t, w, h, tail) => {
        x.beginPath();
        x.roundRect(l, t, w, h, 13);
        x.fill();
        x.beginPath();
        x.moveTo(tail, t + h - 10);
        x.lineTo(tail + (tail > 180 ? 14 : -14), t + h + 8);
        x.lineTo(tail + (tail > 180 ? -16 : 16), t + h - 2);
        x.fill();
      };
      bubble(70, 6, 128, 40, 82);
      bubble(162, 62, 128, 40, 278);
    }),
    count: points((x) => {
      x.font = "700 112px Inter, Arial, sans-serif";
      x.textAlign = "center";
      x.fillText("5,000+", 180, 98);
    }),
  };
  return shapes;
};

/* Each scene says where dot i belongs: [x, y, size, alpha, red 0..1]. `k` runs from "before" (0) to "after" (1). */
const scenes = {
  upi: {
    say: ["Before: 79 of 100 payments go through", "Four months later: 92 of 100"],
    dot: (i, t, w, h, k) => {
      const p = (t / 7.5 + i / N) % 1;
      const gate = w * 0.54;
      const x = p * (w + 40) - 20;
      const squeeze = 1 - 0.5 * Math.exp(-(((x - gate) / (w * 0.16)) ** 2));
      const y = h * 0.44 + lane[i] * h * 0.66 * squeeze;
      const edge = clamp(p * 12) * clamp((1 - p) * 12);
      const passes = rank[i] < 316 ? 1 : rank[i] < 368 ? k : 0;
      if (x < gate || passes > 0.99) return [x, y, x > gate ? 2.6 : 2.2, edge * (x > gate ? 0.95 : 0.5), 0];
      const d = (x - gate) / w;
      const f = 1 - passes;
      return [mix(x, gate + (x - gate) * 0.4, f), y + f * d * d * h * 7, 2.9, edge * mix(1, clamp(1 - d * 3), f), f];
    },
    back: (c, w, h) => {
      c.fillStyle = "rgba(255,255,255,.5)";
      c.fillRect(w * 0.54, h * 0.08, 1, h * 0.72);
    },
  },
  recovery: {
    say: ["Before: after a failed payment, 18 of 100 people leave", "With a way back: 12 of 100"],
    dot: (i, t, w, h, k) => {
      const p = (t / 9 + i / N) % 1;
      const wall = w * 0.4;
      const span = w * 0.24;
      const x = p * (w + 40) - 20;
      const y0 = h * 0.58 + lane[i] * h * 0.16;
      const edge = clamp(p * 12) * clamp((1 - p) * 12);
      if (x < wall) return [x, y0, 2.3, edge * 0.6, 0];
      const d = (x - wall) / span;
      const over = d < 1 ? Math.sin(d * Math.PI) * h * 0.36 : 0;
      const leaves = rank[i] < 48 ? 1 : rank[i] < 72 ? 1 - k : 0;
      const fall = (x - wall) / w;
      return [mix(x, wall + (x - wall) * 0.25, leaves), mix(y0 - over, y0 + fall * fall * h * 8, leaves), 2.6, edge * mix(0.95, clamp(1 - fall * 3.4), leaves), leaves];
    },
    back: (c, w, h, k) => {
      const wall = w * 0.4;
      const y = h * 0.58;
      c.strokeStyle = `rgba(255,255,255,${mix(0.12, 0.4, k)})`;
      c.lineWidth = 1;
      c.beginPath();
      for (let a = 0; a <= 1.001; a += 0.04) c.lineTo(wall + a * w * 0.24, y - h * 0.12 - Math.sin(a * Math.PI) * h * 0.36);
      c.stroke();
      c.strokeStyle = "#ff4a50";
      c.lineWidth = 3;
      c.lineCap = "round";
      const s = 9;
      const cx = wall + w * 0.12;
      c.beginPath();
      c.moveTo(cx - s, y - s);
      c.lineTo(cx + s, y + s);
      c.moveTo(cx + s, y - s);
      c.lineTo(cx - s, y + s);
      c.stroke();
    },
  },
  settlement: {
    say: ["Before: every settlement handled by hand", "In real time: 80% less work by hand"],
    dot: (i, t, w, h, k) => {
      const cell = Math.min(h * 0.038, w * 0.016);
      const gx = w * 0.3 + ((i % 20) - 9.5) * cell;
      const gy = h * 0.44 + (Math.floor(i / 20) - 9.5) * cell;
      const flick = 0.55 + 0.35 * Math.sin(t * 2 + i * 1.7);
      if (rank[i] >= 320) return [gx, gy, 2.2, 0.9, 0];
      const go = smooth(clamp(k * 1.8 - (rank[i] / N) * 0.8));
      const p = (t / 3.2 + (rank[i] * 0.6180339) ) % 1;
      const sx = w * 0.3 + 11 * cell + p * (w * 0.7 - 11 * cell + 20);
      const sy = h * 0.44 + ((rank[i] % 8) - 3.5) * cell * 2.5;
      return [mix(gx, sx, go), mix(gy, sy, go), 2.2, mix(flick, clamp(p * 8) * clamp((1 - p) * 6) * 0.95, go), 0];
    },
  },
  deposits: {
    say: ["Before: no simple way to open a deposit. So we put it in a chat", "5,000+ deposits on WhatsApp in 2 months"],
    dot: (i, t, w, h, k) => {
      const { chat, count } = getShapes();
      const H = Math.min(h * 0.8, w * 0.28);
      const W = H * 3;
      const go = smooth(clamp(k * 1.7 - (i / N) * 0.7));
      const a = chat[i];
      const b = count[i];
      const swirl = Math.sin(go * Math.PI) * h * 0.12;
      return [
        w / 2 + (mix(a[0], b[0], go) - 0.5) * W + Math.sin(i * 7.1 + t) * 0.8 + Math.cos(i) * swirl,
        h * 0.44 + (mix(a[1], b[1], go) - 0.5) * H + Math.cos(i * 3.3 + t) * 0.8 + Math.sin(i) * swirl,
        2.3,
        0.92,
        a[1] > 0.5 ? (1 - go) * 0.9 : 0,
      ];
    },
  },
  api: {
    say: ["320+ APIs on one portal", "30 partners calling them, plugged in twice as fast"],
    dot: (i, t, w, h, k) => {
      const rx = Math.min(w * 0.3, h * 0.95);
      const ry = h * 0.28;
      const cy = h * 0.43;
      if (i < 320) {
        const a = (i / 320) * TAU + t * 0.05;
        const pulse = 1 + 0.07 * Math.max(0, Math.sin(a * 5 - t * 2.4)) * k;
        return [w / 2 + Math.cos(a) * rx * pulse, cy + Math.sin(a) * ry * pulse, 1.9, 0.75, 0];
      }
      const n = (i - 320) % 30;
      const a = (n / 30) * TAU - t * 0.04;
      if (i < 350) return [w / 2 + Math.cos(a) * rx * 1.42, cy + Math.sin(a) * ry * 1.5, 4, k, 0];
      const p = (t * 0.45 + (i * 0.6180339)) % 1;
      return [w / 2 + Math.cos(a) * rx * mix(1.4, 1.03, p), cy + Math.sin(a) * ry * mix(1.47, 1.04, p), 2.6, k * Math.sin(p * Math.PI), 1];
    },
  },
};

const CaseField = ({ scene, className = "", caption = true }) => {
  const ref = useRef(null);
  const [after, setAfter] = useState(false);
  const next = useRef(null);

  useEffect(() => next.current?.(scene), [scene]);

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cur = Array.from({ length: N }, () => [0, 0, 2, 0, 0]);
    const from = Array.from({ length: N }, () => [0, 0, 2, 0, 0]);
    let name = scene;
    let w = 0;
    let h = 0;
    let time = 3;
    let since = 1; // seconds in this scene
    let k = 0;
    let last = 0;
    let frame = 0;
    let told = false;
    const mouse = { x: -999, y: -999 };

    const paint = (dt) => {
      const S = scenes[name];
      time += dt;
      since += dt;
      const want = still || since > HOLD;
      if (want !== told) setAfter((told = want));
      k = still ? 1 : k + ((want ? 1 : 0) - k) * (1 - Math.exp(-dt * 2.2));
      c.clearRect(0, 0, w, h);
      const arrive = still ? 1 : clamp(since / 1.2);
      if (S.back) {
        c.globalAlpha = arrive;
        S.back(c, w, h, k);
        c.globalAlpha = 1;
      }
      for (let i = 0; i < N; i += 1) {
        const to = S.dot(i, time, w, h, k);
        const go = still ? 1 : smooth(clamp((since - (rank[i] / N) * 0.45) / 0.85));
        const d = cur[i];
        for (let n = 0; n < 5; n += 1) d[n] = mix(from[i][n], to[n], go);
        let [x, y] = d;
        const mx = x - mouse.x;
        const my = y - mouse.y;
        const near = mx * mx + my * my;
        if (near < 4900) {
          const push = (1 - Math.sqrt(near) / 70) * 26;
          const len = Math.sqrt(near) || 1;
          x += (mx / len) * push;
          y += (my / len) * push;
        }
        if (d[3] < 0.02) continue;
        c.fillStyle = `rgba(255,${Math.round(mix(255, 74, d[4]))},${Math.round(mix(255, 80, d[4]))},${d[3].toFixed(2)})`;
        c.beginPath();
        c.arc(x, y, d[2], 0, TAU);
        c.fill();
      }
    };

    next.current = (n) => {
      if (n === name) return;
      cur.forEach((d, i) => d.forEach((v, m) => (from[i][m] = v)));
      name = n;
      since = 0;
      k = 0;
      if (still) paint(0);
    };
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      paint(0);
    };
    const loop = (now) => {
      paint(Math.min(0.05, (now - last) / 1000));
      last = now;
      frame = requestAnimationFrame(loop);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting || still) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    });
    io.observe(canvas);
    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const out = () => (mouse.x = -999);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", out);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      next.current = null;
    };
    // The scene itself changes through next.current, so the dots can travel instead of restarting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const say = scenes[scene].say[after ? 1 : 0];
  return (
    <div className={`relative ${className}`}>
      <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      {caption && (
        <p key={say} className="caption-in pointer-events-none absolute inset-x-0 bottom-0 p-5 text-base font-medium text-white sm:px-12 sm:pb-7 sm:text-xl">
          {say}
        </p>
      )}
    </div>
  );
};

export default CaseField;
