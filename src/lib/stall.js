// The soundbox: a chime, then a voice. Nothing plays until the visitor presses something.
// To use your own recordings, put the files in public/voice/ and set `audio` on a line in content.js.
import { createSynth } from "../components/synth";

let synth = null;
let clip = null;
let muted = false;

export const isMuted = () => muted;
export const setMuted = (value) => {
  muted = value;
  if (value) {
    window.speechSynthesis?.cancel();
    clip?.pause();
  }
};

export const announce = ({ say, audio, failed }) => {
  if (muted) return;
  window.speechSynthesis?.cancel();
  clip?.pause();
  if (!synth) synth = createSynth(0.45);
  if (synth) {
    synth.ctx.resume?.();
    const t = synth.ctx.currentTime + 0.02;
    if (failed) {
      synth.tone(311, t, 0.2, { type: "triangle", gain: 0.22 });
      synth.tone(233, t + 0.2, 0.36, { type: "triangle", gain: 0.22 });
    } else {
      synth.tone(987.77, t, 0.22, { type: "triangle", gain: 0.24 });
      synth.tone(1318.5, t + 0.16, 0.42, { type: "triangle", gain: 0.24 });
    }
  }
  setTimeout(() => {
    if (muted) return;
    if (audio) {
      clip = new Audio(audio);
      clip.play().catch(() => {});
      return;
    }
    if (!say || !("speechSynthesis" in window)) return;
    const line = new SpeechSynthesisUtterance(say);
    const voices = window.speechSynthesis.getVoices();
    line.voice = voices.find((v) => v.lang === "en-IN") || null;
    line.lang = "en-IN";
    line.rate = 1;
    window.speechSynthesis.speak(line);
  }, 520);
};

// The receipt: a running list of what this visitor has opened. Kept in this browser tab only.
const KEY = "stall-receipt";
let items = [];
let loaded = false;
const listeners = new Set();
const EMPTY = [];

const load = () => {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    items = JSON.parse(sessionStorage.getItem(KEY)) || [];
  } catch {
    items = [];
  }
};

export const receipt = {
  add(label, value) {
    load();
    if (items.some((i) => i.label === label)) return;
    items = [...items, { label, value }].slice(-14);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* private mode: the receipt still works until the page closes */
    }
    listeners.forEach((fn) => fn());
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  get() {
    load();
    return items;
  },
  server: () => EMPTY,
};
