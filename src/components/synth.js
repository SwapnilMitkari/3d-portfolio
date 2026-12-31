// Small Web Audio helpers shared by the story and the vault card.
// Everything is synthesised in the browser, so there are no audio files.

export const createSynth = (volume = 0.35) => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  let master;
  const plug = () => {
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
  };
  plug();
  const timers = [];

  // Silence, now, including everything already queued up and any spoken line.
  const hush = () => {
    if (timers.length) {
      timers.splice(0).forEach(clearTimeout);
      window.speechSynthesis?.cancel();
    }
    if (ctx.state === "closed") return;
    const old = master;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
    setTimeout(() => old.disconnect(), 90);
    plug();
  };

  const tone = (freq, at, dur, { type = "sine", gain = 0.3, slideTo } = {}) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(gain, at + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(env).connect(master);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  };

  // Filtered white noise, swept from one frequency to another: a whoosh, or a thud when low.
  const whoosh = (at, dur, { gain = 0.15, from = 300, to = 2500, type = "bandpass" } = {}) => {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + dur);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(gain, at + dur * 0.4);
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(filter).connect(env).connect(master);
    src.start(at);
    src.stop(at + dur);
  };

  return { ctx, tone, whoosh, hush, later: (fn, ms) => timers.push(setTimeout(fn, ms)) };
};

// Vault card: the dial clicks round, the bolt clunks shut, then a cheeky "nope".
export const playVaultSound = () => {
  const synth = createSynth(0.4);
  if (!synth) return null;
  const { ctx, tone, whoosh } = synth;
  const t = ctx.currentTime + 0.05;

  [0, 1, 2, 3, 4, 5, 6].forEach((i) => tone(2400 - i * 120, t + i * 0.07, 0.03, { type: "square", gain: 0.05 }));
  tone(90, t + 0.6, 0.35, { gain: 0.6, slideTo: 45 });
  whoosh(t + 0.6, 0.18, { gain: 0.25, from: 900, to: 200, type: "lowpass" });
  tone(659.25, t + 1.05, 0.16, { type: "triangle", gain: 0.18 });
  tone(523.25, t + 1.22, 0.3, { type: "triangle", gain: 0.18 });

  return ctx;
};

// A soft blip for each step of the guided tour.
export const tourBlip = (synth) => {
  if (!synth) return;
  const t = synth.ctx.currentTime + 0.02;
  synth.tone(880, t, 0.09, { type: "triangle", gain: 0.12 });
  synth.tone(1318.5, t + 0.07, 0.12, { type: "triangle", gain: 0.08 });
};

// Payments opener, timed to the 5-second chai stall film.
// Pour, tap, time stops, the money whooshes through, the sound box chimes and speaks, pour again.
export const playPayFilmSound = (synth) => {
  synth.hush(); // never on top of the last round
  const { ctx, tone, whoosh } = synth;
  const t = ctx.currentTime + 0.02;
  whoosh(t, 1.5, { gain: 0.07, from: 700, to: 1200, type: "bandpass" });
  tone(1800, t + 0.9, 0.04, { type: "square", gain: 0.05 });
  tone(420, t + 1.55, 0.35, { type: "sawtooth", gain: 0.08, slideTo: 60 });
  whoosh(t + 1.8, 1.6, { gain: 0.18, from: 250, to: 5000 });
  [0, 1, 2, 3].forEach((i) => tone(1400 + i * 300, t + 2 + i * 0.32, 0.12, { gain: 0.04 }));
  tone(987.77, t + 3.5, 0.25, { type: "triangle", gain: 0.22 });
  tone(1318.5, t + 3.68, 0.45, { type: "triangle", gain: 0.22 });
  whoosh(t + 3.8, 1.2, { gain: 0.06, from: 700, to: 1100, type: "bandpass" });
  if ("speechSynthesis" in window) {
    synth.later(() => {
      const say = new SpeechSynthesisUtterance("Received ten rupees");
      say.lang = "en-IN";
      say.rate = 1.05;
      say.volume = 0.9;
      window.speechSynthesis.speak(say);
    }, 3950);
  }
};

// One soft tick per country tile, in step with the ticks on screen.
export const playTileTicks = (synth, count) => {
  const { ctx, tone } = synth;
  const t = ctx.currentTime + 1.1;
  for (let i = 0; i < count; i += 1) tone(880 + (i % 5) * 110, t + i * 0.12, 0.08, { type: "triangle", gain: 0.06 });
};
