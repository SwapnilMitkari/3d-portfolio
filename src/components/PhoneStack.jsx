import { Children, useRef, useState } from "react";

// On phones: a plain vertical list that shows the first few cards, with a "Show all" button for the rest.
// Scrolling down is what thumbs already do, so nothing hides off to the side.
// From the `sm` breakpoint up it becomes whatever grid `grid` sets, with every card shown.
const PhoneStack = ({ label, children, grid = "", preview = 3, gap = "gap-4", dark = false, className = "", spans = [] }) => {
  const ref = useRef(null);
  const [all, setAll] = useState(false);
  const count = Children.count(children);
  const hidden = count - preview;

  const toggle = () => {
    if (all) ref.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    setAll(!all);
  };

  return (
    <div className={className}>
      <ul ref={ref} aria-label={label} className={`flex scroll-mt-24 flex-col ${gap} sm:flex-row ${grid}`}>
        {Children.map(children, (child, i) => (
          <li className={`${!all && i >= preview ? "max-sm:hidden" : ""} ${spans[i] || ""}`}>{child}</li>
        ))}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={all}
          className={`mt-4 flex min-h-[2.75rem] w-full items-center justify-center gap-2 rounded-full text-sm font-medium transition sm:hidden ${
            dark ? "bg-white/10 text-white hover:bg-white/15" : "bg-surface text-ink ring-1 ring-line hover:ring-ink"
          }`}
        >
          {all ? "Show fewer ↑" : `Show all ${count} ↓`}
          <span className="sr-only"> in {label}</span>
          {!all && <span className={`font-mono text-[11px] ${dark ? "text-white/50" : "text-muted"}`}>+{hidden} more</span>}
        </button>
      )}
    </div>
  );
};

export default PhoneStack;
