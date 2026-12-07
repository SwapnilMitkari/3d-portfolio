import { Children, useCallback, useEffect, useRef, useState } from "react";

// On phones: a native swipe row (scroll-snap works the same on iOS Safari and Android Chrome),
// with dots that show where you are. From the `sm` breakpoint up it becomes whatever grid `grid` sets.
const Swipe = ({ label, children, grid = "", item = "w-[84%]", bleed = "-mx-6 px-6 scroll-px-6", gap = "gap-4", dark = false, className = "", spans = [] }) => {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const count = Children.count(children);

  const onScroll = useCallback(() => {
    const node = ref.current;
    if (!node || !node.firstElementChild) return;
    const step = node.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(node).columnGap || 0);
    setActive(Math.min(count - 1, Math.round(node.scrollLeft / step)));
  }, [count]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    node.addEventListener("scroll", onScroll, { passive: true });
    return () => node.removeEventListener("scroll", onScroll);
  }, [onScroll]);

  const goTo = (i) => {
    const node = ref.current;
    const target = node?.children[i];
    if (target) node.scrollTo({ left: target.offsetLeft - node.firstElementChild.offsetLeft, behavior: "smooth" });
  };

  return (
    <div className={className}>
      <ul
        ref={ref}
        aria-label={label}
        className={`no-scrollbar relative flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain ${gap} ${bleed} sm:mx-0 sm:overflow-visible sm:px-0 ${grid}`}
      >
        {Children.map(children, (child, i) => (
          <li className={`${item} shrink-0 snap-start sm:w-auto ${spans[i] || ""}`}>{child}</li>
        ))}
      </ul>
      {count > 1 && (
        <div className="mt-4 flex items-center justify-between sm:hidden">
          <div className="-ml-2 flex">
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show item ${i + 1} of ${count}`}
                aria-current={i === active ? "true" : undefined}
                className="flex h-6 w-6 items-center justify-center"
              >
                <span className={`block h-1.5 rounded-full transition-all ${i === active ? "w-4 bg-accent" : `w-1.5 ${dark ? "bg-white/30" : "bg-ink/20"}`}`} />
              </button>
            ))}
          </div>
          <span className={`font-mono text-[11px] ${dark ? "text-white/50" : "text-muted"}`}>
            {active + 1} / {count} · swipe →
          </span>
        </div>
      )}
    </div>
  );
};

export default Swipe;
