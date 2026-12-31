// Sound is made live in the browser. It only starts after the visitor presses something.
import { useSyncExternalStore } from "react";
let ctx, main, out, buzz, spare;
let on = true;
let rest; // the audio system sleeps a moment after it goes quiet
export const isOn = () => on;

// Creating the audio system can freeze the page for a third of a second. Doing it early, while the cards
// load, keeps the first click smooth. It stays silent and unused until start().
export const prepare = () => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ctx && !spare && AC) spare = new AC();
};
export const wake = () => {
  if (!ctx) return false;
  clearTimeout(rest);
  if (ctx.state === "suspended") ctx.resume();
  return true;
};
export const start = () => {
  if (ctx) return wake();
  prepare();
  if (!spare) return undefined;
  ctx = spare;
  ctx.resume();
  main = ctx.createGain();
  main.gain.value = on ? 0.5 : 0;
  main.connect(ctx.destination);
  out = ctx.createGain();
  out.connect(main);
  return undefined;
};
// Two places have a sound button (the card machine and the wallet). They always agree.
const listeners = new Set();
const listen = (f) => (listeners.add(f), () => listeners.delete(f));
export const useSound = () => useSyncExternalStore(listen, isOn);
export const setOn = (v) => {
  on = v;
  listeners.forEach((f) => f());
  if (main) main.gain.setTargetAtTime(v ? 0.5 : 0, ctx.currentTime, 0.02);
};

const tone = (freq, at, len, vol = 0.3, type = "sine") => {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + 0.006);
  g.gain.setValueAtTime(vol, at + len - 0.02);
  g.gain.linearRampToValueAtTime(0, at + len);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + len + 0.02);
};
let noiseBuf;
const noise = () => {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const n = ctx.createBufferSource();
  n.buffer = noiseBuf;
  n.loop = true;
  return n;
};

export const approved = () => {
  if (!ctx) return;
  const t = ctx.currentTime + 0.01;
  tone(1568, t, 0.09);
  tone(2093, t + 0.13, 0.16);
};
export const tick = (pitch = 1) => {
  if (!ctx || !on) return;
  const t = ctx.currentTime;
  const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = "bandpass";
  f.frequency.value = 2400 * pitch;
  f.Q.value = 5;
  g.gain.setValueAtTime(0.5, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
  n.connect(f).connect(g).connect(out);
  n.start(t, Math.random() * 0.8);
  n.stop(t + 0.06);
};
export const printing = (go) => {
  if (!ctx) return;
  if (!go) {
    buzz?.stop();
    buzz = null;
    return;
  }
  if (buzz) return;
  const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
  f.type = "bandpass";
  f.frequency.value = 3100;
  f.Q.value = 2.2;
  g.gain.value = 0.05;
  lfo.type = "square";
  lfo.frequency.value = 31;
  depth.gain.value = 0.05;
  lfo.connect(depth).connect(g.gain);
  n.connect(f).connect(g).connect(out);
  n.start();
  lfo.start();
  buzz = { stop: () => { n.stop(); lfo.stop(); } };
};

export const declined = () => {
  if (!ctx) return;
  const t = ctx.currentTime + 0.01;
  tone(330, t, 0.16, 0.22, "triangle");
  tone(247, t + 0.2, 0.26, 0.22, "triangle");
};
// A card drawn out of leather: a short breath of noise that opens up.
export const slide = () => {
  if (!ctx || !on) return;
  const t = ctx.currentTime;
  const n = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = "bandpass";
  f.Q.value = 0.9;
  f.frequency.setValueAtTime(700, t);
  f.frequency.exponentialRampToValueAtTime(3600, t + 0.26);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.16, t + 0.09);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
  n.connect(f).connect(g).connect(out);
  n.start(t, Math.random() * 0.6);
  n.stop(t + 0.36);
};
// A metal card set down: a click, and a short ring.
export const clink = (vol = 1) => {
  if (!ctx || !on) return;
  tick(1.5);
  const t = ctx.currentTime;
  [[2140, 0.07, 0.16], [3390, 0.05, 0.11], [5270, 0.03, 0.07]].forEach(([freq, v, len]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = freq;
    g.gain.setValueAtTime(v * vol, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.02);
  });
};
// Silence, now. Sounds already queued go out through `out`, so it is faded, unplugged and replaced.
export const quiet = () => {
  if (!ctx) return;
  printing(false);
  const old = out;
  old.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
  setTimeout(() => old.disconnect(), 90);
  clearTimeout(rest);
  rest = setTimeout(() => ctx.suspend(), 250);
  out = ctx.createGain();
  out.connect(main);
};
