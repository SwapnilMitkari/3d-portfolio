// Small Web Audio helpers shared by the story and the vault card.
// Everything is synthesised in the browser, so there are no audio files.

export const createSynth = (volume = 0.35) => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  const ctx = new AudioCtx();
  const master = ctx.createGain();
  master.gain.value = volume;
  master.connect(ctx.destination);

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

  return { ctx, master, tone, whoosh };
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
