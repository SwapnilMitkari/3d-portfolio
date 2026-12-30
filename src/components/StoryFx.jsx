import { useEffect, useRef } from "react";

// Live animation drawn over the one-minute film, in time with each scene. Everything is worked out from the
// film's own clock, so pausing, seeking and replaying always match the picture. Positions are 0..1 of the frame.

const TAU = Math.PI * 2;
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => 1 - (1 - clamp(v)) ** 3;
const rnd = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
// Fades a scene in and out inside its own time window.
const inside = (t, a, b, soft = 0.4) => clamp((t - a) / soft) * clamp((b - t) / soft);

const branches = [[0.467, 0.14], [0.305, 0.35], [0.467, 0.3], [0.545, 0.33], [0.642, 0.38], [0.675, 0.35], [0.797, 0.3], [0.73, 0.45], [0.42, 0.43], [0.347, 0.48], [0.467, 0.51], [0.54, 0.46], [0.622, 0.48], [0.4, 0.61], [0.525, 0.63], [0.57, 0.57], [0.45, 0.73], [0.452, 0.83]];

const draw = (c, w, h, t) => {
  const u = w / 1000; // 1 unit = a thousandth of the width
  const glow = (x, y, r, colour, a) => {
    if (a <= 0.01) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${colour},${a})`);
    g.addColorStop(1, `rgba(${colour},0)`);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const ring = (x, y, r, colour, a, lw = 2) => {
    if (a <= 0.01) return;
    c.strokeStyle = `rgba(${colour},${a})`;
    c.lineWidth = lw * u;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.stroke();
  };
  // Small lights that rise, drift and fade.
  const rise = (n, seed, { x, y, spread, up, size, speed, colour, sway = 0.02 }, a) => {
    for (let i = 0; i < n; i += 1) {
      const p = (t * speed * (0.7 + rnd(i + seed) * 0.6) + rnd(i * 3 + seed)) % 1;
      const px = (x + (rnd(i * 7 + seed) - 0.5) * spread + Math.sin(t * 1.4 + i) * sway * p) * w;
      const py = (y - p * up) * h;
      glow(px, py, size * u * (0.6 + rnd(i * 5 + seed)), colour, a * Math.sin(p * Math.PI));
    }
  };
  const glyphs = (list, seed, { x, y, spread, up, size, speed, colour, font }, a) => {
    c.textAlign = "center";
    list.forEach((s, i) => {
      const p = (t * speed + i / list.length) % 1;
      const k = a * Math.sin(p * Math.PI);
      if (k < 0.02) return;
      c.save();
      c.translate((x + (rnd(i + seed) - 0.5) * spread + Math.sin(t * 1.2 + i * 2) * 0.012) * w, (y - p * up) * h);
      c.rotate(Math.sin(t + i) * 0.25);
      c.font = `${font} ${size * u * (0.8 + rnd(i * 9 + seed) * 0.6)}px "Instrument Serif", Georgia, serif`;
      c.shadowColor = `rgba(${colour},.9)`;
      c.shadowBlur = 14 * u;
      c.fillStyle = `rgba(${colour},${k})`;
      c.fillText(s, 0, 0);
      c.restore();
    });
  };

  c.globalCompositeOperation = "lighter";
  let a;
  // Rupees lift off the two phones
  if ((a = inside(t, 3.8, 5.9))) {
    glyphs(["₹", "₹", "₹", "₹", "₹"], 3, { x: 0.29, y: 0.52, spread: 0.12, up: 0.4, size: 46, speed: 0.55, colour: "255,70,70", font: "400" }, a);
    glyphs(["₹", "₹", "₹", "₹", "₹"], 9, { x: 0.71, y: 0.52, spread: 0.12, up: 0.4, size: 46, speed: 0.55, colour: "255,70,70", font: "400" }, a);
  }
  // The street: payments rise from the crowd like lanterns
  if ((a = inside(t, 9.8, 12))) rise(46, 20, { x: 0.5, y: 1, spread: 1, up: 0.75, size: 13, speed: 0.4, colour: "255,80,70" }, a * 0.8);
  // The vault: a scan turns around the lock
  if ((a = inside(t, 17.6, 19.2))) {
    const [x, y] = [0.497 * w, 0.51 * h];
    for (let i = 0; i < 3; i += 1) {
      c.strokeStyle = `rgba(255,80,80,${a * (0.9 - i * 0.25)})`;
      c.lineWidth = (4 - i) * u;
      c.beginPath();
      c.arc(x, y, (70 + i * 26) * u, t * (2.4 - i * 1.7), t * (2.4 - i * 1.7) + 1.7 - i * 0.3);
      c.stroke();
    }
  }
  // The map: branches switch on
  if ((a = inside(t, 21.8, 24)))
    branches.forEach(([x, y], i) => {
      const p = (t * 0.9 + i * 0.37) % 1;
      ring(x * w, y * h, (6 + p * 34) * u, "255,70,70", a * (1 - p) * 0.9);
    });
  // The failed payment sends out a shock
  if ((a = inside(t, 25.9, 28)))
    for (let i = 0; i < 3; i += 1) {
      const p = (t * 0.6 + i / 3) % 1;
      ring(0.5 * w, 0.77 * h, (50 + p * 420) * u, "255,60,60", a * (1 - p) * 0.7, 3);
    }
  // Following the wire, then pulses running down it once the knot is gone
  if ((a = inside(t, 32.2, 34.1))) rise(16, 60, { x: 0.505, y: 0.56, spread: 0.05, up: 0.3, size: 9, speed: 0.9, colour: "255,120,90" }, a);
  if ((a = inside(t, 34.3, 36)))
    for (let i = 0; i < 4; i += 1) {
      const p = (t * 1.1 + i / 4) % 1;
      glow(0.5 * w, p * 0.85 * h, 34 * u, "255,190,180", a * 0.9);
    }
  // The payment that goes through
  if ((a = inside(t, 36.3, 38)))
    for (let i = 0; i < 2; i += 1) {
      const p = (t * 0.7 + i / 2) % 1;
      ring(0.51 * w, 0.58 * h, (90 + p * 260) * u, "255,235,225", a * (1 - p) * 0.8, 2.5);
    }
  // The poem lifts off the page
  if ((a = inside(t, 42, 47.9, 0.8))) {
    glyphs(["क", "वि", "ता", "p", "o", "e", "m", "s"], 5, { x: 0.36, y: 0.74, spread: 0.3, up: 0.62, size: 48, speed: 0.17, colour: "255,214,140", font: "italic 400" }, a);
    rise(26, 80, { x: 0.36, y: 0.8, spread: 0.36, up: 0.6, size: 8, speed: 0.2, colour: "255,214,140" }, a * 0.9);
  }
  // The kitchen: embers from the fire
  if ((a = inside(t, 48.3, 52.4))) rise(30, 110, { x: 0.58, y: 0.92, spread: 0.24, up: 0.7, size: 8, speed: 0.36, colour: "255,150,60", sway: 0.05 }, a);
  // The ride: wind and dust
  if ((a = inside(t, 53.8, 56.9)))
    for (let i = 0; i < 22; i += 1) {
      const p = (t * (0.7 + rnd(i) * 0.6) + rnd(i * 4)) % 1;
      const y = (0.3 + rnd(i * 11) * 0.65) * h;
      const x = (1.15 - p * 1.4) * w;
      const g = c.createLinearGradient(x, y, x + 130 * u, y);
      g.addColorStop(0, `rgba(255,232,205,${a * 0.5})`);
      g.addColorStop(1, "rgba(255,232,205,0)");
      c.fillStyle = g;
      c.fillRect(x, y, 130 * u, (1 + rnd(i * 6) * 1.6) * u);
    }
  // The city in the distance, still lit
  if ((a = inside(t, 57.6, 60.6))) rise(40, 140, { x: 0.5, y: 0.62, spread: 0.9, up: 0.5, size: 9, speed: 0.16, colour: "255,110,80" }, a);
  c.globalCompositeOperation = "source-over";

  // The figures, along the top edge: a label, the number, and 100 ticks that show it.
  const strip = (from, to, label, value, share) => {
    const k = inside(t, from, to, 0.35);
    if (k <= 0) return;
    const x0 = 0.05 * w;
    const y0 = 0.075 * h;
    const big = Math.max(17, 34 * u);
    const small = Math.max(10, 15 * u);
    c.globalAlpha = k;
    const shade = c.createLinearGradient(0, 0, 0, 0.3 * h);
    shade.addColorStop(0, "rgba(10,10,12,.72)");
    shade.addColorStop(1, "rgba(10,10,12,0)");
    c.fillStyle = shade;
    c.fillRect(0, 0, w, 0.3 * h);
    for (let i = 0; i < 100; i += 1) {
      c.fillStyle = i < share * 100 - 0.01 ? "#ff5a60" : "rgba(255,255,255,.3)";
      c.fillRect(x0 + (i / 100) * 0.9 * w, y0, 0.9 * w * 0.0055, 0.032 * h);
    }
    c.textAlign = "left";
    c.fillStyle = "#fff";
    c.font = `600 ${small}px Inter, Arial, sans-serif`;
    c.fillText(label, x0, y0 + 0.032 * h + small * 1.9);
    c.textAlign = "right";
    c.font = `600 ${big}px Inter, Arial, sans-serif`;
    c.fillText(value, x0 + 0.9 * w, y0 + 0.032 * h + big * 1.15);
    c.globalAlpha = 1;
  };
  let e = ease((t - 6.6) / 3.6);
  strip(6.3, 11.9, "People using what I built", `${(8 * e).toFixed(e < 1 ? 1 : 0)} lakh${e < 1 ? "" : "+"}`, e);
  e = ease((t - 19.4) / 3);
  const hours = 72 - 68 * e;
  strip(18.9, 23.9, "Wait for branch access", e < 0.02 ? "3 days" : `${Math.round(hours)} hours`, hours / 72);
  e = ease((t - 36.9) / 2.2);
  strip(36.2, 41.1, "UPI payments that go through", `${Math.round(79 + 13 * e)}%`, (79 + 13 * e) / 100);
};

const StoryFx = ({ video }) => {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const c = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let frame = 0;
    let last = -1;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      last = -1;
    };
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const v = video.current;
      if (!v || v.currentTime === last) return;
      last = v.currentTime;
      c.clearRect(0, 0, w, h);
      if (!v.ended) draw(c, w, h, last);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [video]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
};

export default StoryFx;
