// Sound is made live in the browser. It only starts after the visitor presses something.
let ctx, out, buzz;
let on = true;
export const isOn = () => on;

export const start = () => {
  if (ctx) return ctx.resume();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return undefined;
  ctx = new AC();
  out = ctx.createGain();
  out.gain.value = on ? 0.5 : 0;
  out.connect(ctx.destination);
  return undefined;
};
export const setOn = (v) => {
  on = v;
  if (out) out.gain.setTargetAtTime(v ? 0.5 : 0, ctx.currentTime, 0.02);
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
export const quiet = () => {
  printing(false);
  ctx?.suspend();
};
