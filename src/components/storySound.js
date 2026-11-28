// Sound for the "Who was it built for?" story, synthesised with the Web Audio API.
// Each cue is timed to its scene's animation in StoryPlayer.jsx and index.css.

import { createSynth } from "./synth";

export const createStorySound = () => {
  const synth = createSynth();
  if (!synth) return null;
  const { ctx, master, tone, whoosh } = synth;

  const cues = {
    // Soft pops as the crowd of dots appears
    crowd: (t) => [0, 1, 2, 3, 4, 5].forEach((i) => tone(620 + i * 45, t + 0.15 + i * 0.14, 0.12, { gain: 0.1 })),
    // A single error buzz as one person in the crowd turns red
    fail: (t) => tone(140, t + 0.6, 0.3, { type: "square", gain: 0.08 }),
    // Keyboard ticks while the status line types out
    log: (t) => Array.from({ length: 14 }, (_, i) => tone(1700 + (i % 3) * 160, t + 0.1 + i * 0.12, 0.03, { type: "square", gain: 0.035 })),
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
    // A whoosh along the way back, then a chime on arrival
    back: (t) => {
      whoosh(t + 0.3, 2.4);
      tone(880, t + 2.8, 0.3, { type: "triangle", gain: 0.18 });
      tone(1318.5, t + 2.95, 0.45, { type: "triangle", gain: 0.18 });
    },
    // A falling thud for the old steps, then a bright arpeggio for one tap
    result: (t) => {
      tone(196, t + 0.15, 0.35, { type: "sawtooth", gain: 0.05, slideTo: 98 });
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + 0.6 + i * 0.1, 0.3, { type: "triangle", gain: 0.14 }));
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
