import { useEffect, useRef, useState } from "react";

import { profile } from "../data/content";

const ROLL_MS = 1300;

// Swapnil's name in the hero. Hover it (or tap it on a phone) and it rolls through
// other sides of him, letter by letter. Leave it and the name comes back. A tap plays them all once.
const NameSides = ({ onRolledChange }) => {
  const { firstName, sides } = profile;
  const [index, setIndex] = useState(-1); // -1 shows the name
  const timer = useRef(null);
  const rolled = index >= 0;

  useEffect(() => {
    onRolledChange?.(rolled);
  }, [rolled, onRolledChange]);

  useEffect(() => () => clearInterval(timer.current), []);

  // Roll through the sides. With `once`, stop after the last side and show the name again.
  const start = (once = false) => {
    clearInterval(timer.current);
    setIndex(0);
    let shown = 0;
    timer.current = setInterval(() => {
      shown += 1;
      if (once && shown >= sides.length) {
        clearInterval(timer.current);
        setIndex(-1);
        return;
      }
      setIndex(shown % sides.length);
    }, ROLL_MS);
  };

  const stop = () => {
    clearInterval(timer.current);
    setIndex(-1);
  };

  // Devices with a real hover (mouse, trackpad) roll on hover, so clicks are left alone.
  const canHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Taps and the keyboard play all the sides once; another tap stops early.
  const toggle = () => (rolled ? stop() : start(true));

  const word = rolled ? sides[index] : firstName;

  return (
    <span
      role="button"
      tabIndex={0}
      data-cursor="sides"
      aria-label={rolled ? `${firstName}, ${word}. Show his name again.` : `${firstName}. Show other sides of him.`}
      className="relative inline-block cursor-pointer select-none border-b-2 border-dotted border-accent/50 pb-1 outline-none focus-visible:ring-2 focus-visible:ring-accent"
      onMouseEnter={() => canHover() && start()}
      onMouseLeave={() => canHover() && stop()}
      onClick={() => !canHover() && toggle()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      }}
    >
      {/* Keeps the name's width, so the headline never jumps */}
      <span className={rolled ? "invisible" : ""} aria-hidden="true">
        {firstName}
      </span>

      {rolled && (
        <span key={word} className="absolute bottom-1 left-0 whitespace-nowrap font-serif text-[0.8em] font-normal italic text-accent sm:text-[0.9em]" aria-hidden="true">
          {[...word].map((ch, i) => (
            <span key={i} className="side-letter inline-block" style={{ animationDelay: `${i * 22}ms` }}>
              {ch === " " ? " " : ch}
            </span>
          ))}
        </span>
      )}

      {rolled && (
        <span className="absolute -top-6 left-0 hidden whitespace-nowrap font-mono text-[11px] sm:inline font-normal tracking-normal text-muted" aria-hidden="true">
          side {index + 1} of {sides.length}
        </span>
      )}
    </span>
  );
};

export default NameSides;
