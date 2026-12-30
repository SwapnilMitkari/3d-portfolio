// Every texture is drawn in code when the page opens. No image files.
import * as THREE from "three";

export const canvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
};
const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const SANS = '"Inter", "Segoe UI", Arial, sans-serif';
export const MONO = '"JetBrains Mono", Consolas, monospace';

const wrap = (c, color = false) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

// Soft tiling noise, as a height field.
const field = (n, seed) => {
  const rnd = seeded(seed);
  const out = new Float32Array(n * n);
  for (const [cells, amp] of [[8, 0.35], [32, 0.3], [n / 2, 0.35]]) {
    const g = Array.from({ length: cells * cells }, rnd);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const fx = (x / n) * cells, fy = (y / n) * cells;
        const x0 = Math.floor(fx), y0 = Math.floor(fy);
        const u = fx - x0, v = fy - y0;
        const at = (a, b) => g[(b % cells) * cells + (a % cells)];
        out[y * n + x] += amp * ((at(x0, y0) * (1 - u) + at(x0 + 1, y0) * u) * (1 - v) + (at(x0, y0 + 1) * (1 - u) + at(x0 + 1, y0 + 1) * u) * v);
      }
  }
  return out;
};

// Fine moulded-plastic grain: a normal map and a matching roughness map.
export const grain = () => {
  const n = 256;
  const f = field(n, 77);
  const [cn, xn] = canvas(n, n);
  const [cr, xr] = canvas(n, n);
  const a = xn.createImageData(n, n), b = xr.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      const h = f[y * n + x];
      const dx = f[y * n + ((x + 1) % n)] - h, dy = f[((y + 1) % n) * n + x] - h;
      a.data.set([128 - dx * 260, 128 + dy * 260, 255, 255], i);
      const r = 150 + h * 105;
      b.data.set([r, r, r, 255], i);
    }
  xn.putImageData(a, 0, 0);
  xr.putImageData(b, 0, 0);
  return { normal: wrap(cn), rough: wrap(cr) };
};

// Long streaks, as if the metal had been drawn across a belt.
export const brushed = () => {
  const [c, x] = canvas(512, 512);
  const rnd = seeded(9);
  x.fillStyle = "#b4b4b4";
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const v = Math.round(120 + rnd() * 135);
    x.fillStyle = `rgba(${v},${v},${v},.22)`;
    x.fillRect(rnd() * 512 - 120, rnd() * 512, 120 + rnd() * 400, 0.6 + rnd());
  }
  return wrap(c);
};

export const board = () => {
  const [c, x] = canvas(740, 1220);
  const [m, y] = canvas(740, 1220);
  const rnd = seeded(31);
  x.fillStyle = "#1d2027";
  x.fillRect(0, 0, 740, 1220);
  y.fillStyle = "#000";
  y.fillRect(0, 0, 740, 1220);
  const both = (fn) => {
    x.strokeStyle = x.fillStyle = "#f0b85c";
    y.strokeStyle = y.fillStyle = "#fff";
    [x, y].forEach(fn);
  };
  for (let i = 0; i < 74; i++) {
    let px = Math.round(rnd() * 36) * 20 + 10, py = Math.round(rnd() * 60) * 20 + 10;
    const pts = [[px, py]];
    for (let s = 0; s < 3; s++) {
      const len = (2 + Math.floor(rnd() * 8)) * 20;
      const dir = Math.floor(rnd() * 4);
      const d = [[1, 0], [0, 1], [1, 1], [-1, 1]][dir];
      px += d[0] * len * (dir > 1 ? 0.5 : 1);
      py += d[1] * len * (dir > 1 ? 0.5 : 1);
      pts.push([px, py]);
    }
    both((g) => {
      g.lineWidth = i % 7 ? 3 : 7;
      g.beginPath();
      pts.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p)));
      g.stroke();
      [pts[0], pts.at(-1)].forEach((p) => {
        g.beginPath();
        g.arc(p[0], p[1], 7, 0, 7);
        g.fill();
      });
    });
  }
  x.fillStyle = "#e9e6df";
  x.font = `600 26px ${MONO}`;
  x.fillText("S.MITKARI", 40, 1180);
  return { map: wrap(c, true), metal: wrap(m) };
};

export const label = (text, { w = 256, h = 150, size = 84, color = "#fff", font = SANS, weight = 600 } = {}) => {
  const [c, x] = canvas(w, h);
  x.fillStyle = color;
  x.font = `${weight} ${size}px ${font}`;
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(text, w / 2, h / 2 + size * 0.04);
  return wrap(c, true);
};

export const glow = (inner, stop = 1) => {
  const [c, x] = canvas(128, 128);
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(stop, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return wrap(c, true);
};

// The shadow the machine leaves on the page.
export const softShadow = () => {
  const [c, x] = canvas(256, 384);
  x.filter = "blur(26px)";
  x.fillStyle = "#000";
  x.beginPath();
  x.roundRect(64, 64, 128, 256, 24);
  x.fill();
  return wrap(c, true);
};

export const RECEIPT = { w: 57, h: 118 };
export const receipt = (rows) => {
  const W = 684, H = 1416;
  const [c, x] = canvas(W, H);
  x.fillStyle = "#fbfaf6";
  x.fillRect(0, 0, W, H);
  x.fillStyle = "#151515";
  let y = 120;
  const text = (s, { size = 34, weight = 500, align = "left", at = 52, font = MONO, color = "#151515" } = {}) => {
    x.font = `${weight} ${size}px ${font}`;
    x.textAlign = align;
    x.fillStyle = color;
    x.fillText(s, at, y);
  };
  const rule = () => {
    x.fillStyle = "#151515";
    for (let i = 52; i < W - 52; i += 18) x.fillRect(i, y - 10, 9, 3);
  };
  text("S.Mitkari", { size: 78, weight: 700, align: "center", at: W / 2, font: SANS });
  y += 52;
  text("Payments product manager", { size: 29, align: "center", at: W / 2 });
  y += 62;
  rule();
  y += 66;
  for (const [name, value] of rows) {
    text(name, { size: 29, color: "#4a4a4a" });
    y += 58;
    text(value, { size: 56, weight: 700, font: SANS });
    y += 82;
  }
  rule();
  y += 66;
  text("Paid with", { size: 31 });
  text("6 years at RBL Bank", { size: 31, weight: 700, align: "right", at: W - 52 });
  y += 74;
  let bx = 52;
  const rnd = seeded(5);
  x.fillStyle = "#151515";
  while (bx < W - 60) {
    const w = 3 + Math.floor(rnd() * 4) * 3;
    x.fillRect(bx, y, w, 92);
    bx += w + 4 + Math.floor(rnd() * 3) * 4;
  }
  const t = wrap(c, true);
  t.anisotropy = 8;
  return t;
};

// The metal plate on the back.
export const plate = () => {
  const [c, x] = canvas(1000, 560);
  x.fillStyle = "#f4f2ec";
  x.font = `600 58px ${SANS}`;
  x.fillText("Paytm card machines", 40, 92);
  x.fillRect(40, 130, 920, 4);
  x.font = `600 128px ${SANS}`;
  x.fillText("400+", 34, 290);
  x.fillText("₹30 Cr", 480, 290);
  x.font = `500 42px ${SANS}`;
  x.fillStyle = "rgba(244,242,236,.82)";
  x.fillText("shops", 40, 350);
  x.fillText("in six months", 486, 350);
  x.fillStyle = "#f4f2ec";
  x.font = `600 50px ${SANS}`;
  x.fillText("CEO Award, 2024", 40, 490);
  return wrap(c, true);
};

// What the payer's phone shows. ShapeGeometry maps texture by millimetre, so the repeat turns mm into 0..1.
export const phoneScreen = () => {
  const [c, x] = canvas(480, 1022);
  x.fillStyle = "#f6f5f2";
  x.fillRect(0, 0, 480, 1022);
  const line = (t, y, size, color = "#111", weight = 600) => {
    x.fillStyle = color;
    x.font = `${weight} ${size}px ${SANS}`;
    x.textAlign = "center";
    x.fillText(t, 240, y);
  };
  x.fillStyle = "#e1262d";
  x.beginPath();
  x.arc(240, 270, 62, 0, 7);
  x.fill();
  line("₹", 296, 72, "#fff");
  line("Paying chaiwala@bank", 400, 34, "#5b5b5b", 500);
  line("₹20", 540, 132);
  x.strokeStyle = "#1f9d5c";
  x.lineWidth = 12;
  x.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    x.beginPath();
    x.arc(200, 700, 24 + i * 24, -0.62, 0.62);
    x.stroke();
  }
  line("Hold near the machine", 870, 34, "#5b5b5b", 500);
  const t = wrap(c, true);
  t.repeat.set(1 / 65.5, 1 / 139.5);
  t.offset.set(0.5, 0.5);
  t.anisotropy = 8;
  return t;
};

// A soft slanted beam of light for the dark scenes.
export const beam = () => {
  const [c, x] = canvas(512, 512);
  x.filter = "blur(22px)";
  const g = x.createLinearGradient(60, 0, 330, 512);
  g.addColorStop(0, "rgba(255,238,220,.34)");
  g.addColorStop(0.75, "rgba(255,238,220,0)");
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(30, -20);
  x.lineTo(130, -20);
  x.lineTo(500, 512);
  x.lineTo(170, 512);
  x.fill();
  return wrap(c, true);
};
