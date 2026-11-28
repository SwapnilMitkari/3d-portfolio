// Sound for the "Who was it built for?" story, synthesised with the Web Audio API.
// Each cue is timed to its scene's animation in StoryPlayer.jsx and index.css.

import { createSynth } from "./synth";

export const createStorySound = () => {
  const synth = createSynth();
  if (!synth) return null;
  const { ctx, master, tone, whoosh } = synth;

  const cues = {
    // A friendly hello, with a little sparkle
    intro: (t) => {
      [523.25, 659.25, 783.99].forEach((f, i) => tone(f, t + 0.2 + i * 0.12, 0.25, { type: "triangle", gain: 0.15 }));
      tone(1567.98, t + 0.7, 0.2, { gain: 0.08 });
      tone(2093, t + 0.82, 0.25, { gain: 0.06 });
    },
    // A single error buzz as one person in the crowd turns red
    fail: (t) => tone(140, t + 0.6, 0.3, { type: "square", gain: 0.08 }),
    // An anxious heartbeat
    person: (t) =>
      [0, 0.9, 1.8, 2.7].forEach((d) => {
        tone(72, t + 0.3 + d, 0.12, { gain: 0.4 });
        tone(62, t + 0.48 + d, 0.14, { gain: 0.3 });
      }),
    // Notification dings as patches pile up on the screen
    pile: (t) =>
      [0, 1, 2, 3, 4].forEach((i) => {
        tone(1320, t + 0.3 + i * 0.7, 0.12, { type: "triangle", gain: 0.12 });
        tone(990, t + 0.38 + i * 0.7, 0.16, { type: "triangle", gain: 0.1 });
      }),
    // A rising ping each time "why?" gets closer to the root cause
    trace: (t) => [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + 0.3 + i * 1.1, 0.25, { type: "triangle", gain: 0.16 })),
    // Branches clicking on one by one, then a ding as 3 days becomes 4 hours
    darpan: (t) => {
      Array.from({ length: 20 }, (_, i) => tone(1100 + i * 30, t + 0.3 + i * 0.1, 0.03, { type: "square", gain: 0.03 }));
      tone(1046.5, t + 2.6, 0.4, { type: "triangle", gain: 0.18 });
      tone(1567.98, t + 2.72, 0.5, { type: "triangle", gain: 0.14 });
    },
    // A tap on Pay, then the payment fails
    tap: (t) => {
      tone(1800, t + 0.5, 0.03, { type: "square", gain: 0.08 });
      tone(140, t + 0.9, 0.35, { type: "square", gain: 0.08 });
    },
    // A falling thud for the old steps, then a bright arpeggio for one tap
    result: (t) => {
      tone(196, t + 0.15, 0.35, { type: "sawtooth", gain: 0.05, slideTo: 98 });
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + 0.6 + i * 0.1, 0.3, { type: "triangle", gain: 0.14 }));
    },
    // A pan sizzling, a page turning, then hooves
    life: (t) => {
      whoosh(t + 0.3, 0.7, { gain: 0.1, from: 3000, to: 6000, type: "highpass" });
      whoosh(t + 1.0, 0.25, { gain: 0.12, from: 800, to: 3000 });
      [1.7, 1.9, 2.2, 2.4].forEach((d, i) => tone(i % 2 ? 300 : 380, t + d, 0.08, { gain: 0.3 }));
    },
    // A warm closing chord
    end: (t) => [261.63, 329.63, 392, 523.25].forEach((f) => tone(f, t + 0.2, 2.6, { gain: 0.08 })),
  };

  return {
    play(art) {
      if (ctx.state === "suspended") ctx.resume();
      cues[art]?.(ctx.currentTime);
    },
    setMuted(muted) {
      master.gain.setValueAtTime(muted ? 0 : 0.35, ctx.currentTime);
    },
    pause: () => ctx.suspend(),
    resume: () => ctx.resume(),
    close: () => ctx.close(),
  };
};
