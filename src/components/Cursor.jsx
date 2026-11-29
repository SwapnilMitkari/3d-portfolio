import { useEffect, useRef, useState } from "react";

// A custom ring cursor. It grows over anything clickable, and shows a small label
// saying what a click will do. Mouse and trackpad only: touch screens keep their own.

const ICONS = {
  play: <path d="M5 3.5v9l7-4.5z" fill="currentColor" stroke="none" />,
  open: <path d="M5 11l6-6M6 5h5v5" />,
  tour: (
    <>
      <circle cx="8" cy="8" r="5.5" />
      <path d="M10.5 5.5l-1.5 3.5-3.5 1.5 1.5-3.5z" fill="currentColor" />
    </>
  ),
  sides: (
    <>
      <path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" />
      <circle cx="8" cy="8" r="1.8" />
    </>
  ),
  peek: (
    <>
      <path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" />
      <circle cx="8" cy="8" r="1.8" />
    </>
  ),
  mail: (
    <>
      <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
      <path d="M2.5 4.5L8 9l5.5-4.5" />
    </>
  ),
  copy: (
    <>
      <rect x="5" y="5" width="8" height="8" rx="1.5" />
      <path d="M3 10.5V4.5A1.5 1.5 0 0 1 4.5 3h6" />
    </>
  ),
  go: <path d="M8 3v10M4 9l4 4 4-4" />,
  close: <path d="M4 4l8 8M12 4l-8 8" />,
};

const LABELS = { sides: "Sides", play: "Play", open: "Open", tour: "Tour", peek: "Peek", mail: "Email", copy: "Copy", visit: "Visit", go: "Go", close: "Close" };

// What a click on this element will do. An explicit data-cursor wins; links are inferred.
const kindOf = (el) => {
  if (el.dataset.cursor) return el.dataset.cursor;
  const href = el.getAttribute("href") || "";
  if (href.startsWith("mailto:")) return "mail";
  if (el.target === "_blank" || href.startsWith("http")) return "visit";
  if (href.startsWith("#")) return "go";
  if (/close|end the tour/i.test(el.getAttribute("aria-label") || el.textContent)) return "close";
  return "";
};

const Cursor = () => {
  const ref = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState({ hover: false, kind: "", down: false, hidden: true, flipX: false, flipY: false });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)");
    const contrast = window.matchMedia("(forced-colors: active)");
    const update = () => setEnabled(fine.matches && !contrast.matches);
    update();
    fine.addEventListener("change", update);
    contrast.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      contrast.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    document.documentElement.classList.add("has-cursor");

    let frame = 0;
    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (ref.current) ref.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      });
      const target = e.target instanceof Element ? e.target.closest("[data-cursor], a, button, summary, [role='button']") : null;
      const kind = target ? kindOf(target) : "";
      // Keep the label on screen near the right and bottom edges.
      const flipX = e.clientX > window.innerWidth - 140;
      const flipY = e.clientY > window.innerHeight - 70;
      setState((s) =>
        s.hover === Boolean(target) && s.kind === kind && !s.hidden && s.flipX === flipX && s.flipY === flipY
          ? s
          : { ...s, hover: Boolean(target), kind, hidden: false, flipX, flipY }
      );
    };
    const onDown = () => setState((s) => ({ ...s, down: true }));
    const onUp = () => setState((s) => ({ ...s, down: false }));
    const onLeave = () => setState((s) => ({ ...s, hidden: true }));

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const { hover, kind, down, hidden, flipX, flipY } = state;
  const classes = ["cur", hover && "hov", kind && hover && "hasv", down && "down", hidden && "off", flipX && "fl", flipY && "fb"].filter(Boolean).join(" ");

  return (
    <div ref={ref} className={classes} aria-hidden="true">
      <i className="cur-ring" />
      <span className="cur-pill">
        {kind && (
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            {ICONS[kind] || ICONS.open}
          </svg>
        )}
        {LABELS[kind]}
      </span>
    </div>
  );
};

export default Cursor;
