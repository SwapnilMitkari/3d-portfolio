// Only one part of the page may make sound at a time. Whoever has the turn must hand over `cut`,
// which silences it at once, including anything it has already queued up.
let holder = null;
let covers = 0; // pop-ups on top of the page

const hush = () => {
  const last = holder;
  holder = null;
  last?.cut();
};

// The visitor pressed something: this part gets the turn, whoever had it goes quiet.
export const takeTurn = (name, cut) => {
  if (covers) return; // a payment that began just before a pop-up opened stays silent
  if (holder?.name !== name) hush();
  holder = { name, cut };
};

// A sound the page makes by itself: only if nobody else has the turn and nothing is on top.
export const askTurn = (name, cut) => {
  if (holder?.name === name) return true;
  if (holder || covers || document.hidden) return false;
  holder = { name, cut };
  return true;
};

export const dropTurn = (name) => {
  if (holder?.name === name) hush();
};

// A pop-up opened. Returns what to call when it closes.
export const coverPage = () => {
  covers += 1;
  hush();
  return () => {
    covers -= 1;
  };
};

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => document.hidden && hush());
}
