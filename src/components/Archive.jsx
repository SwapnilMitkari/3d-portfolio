import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import useBackToClose from "./useBackToClose";
import { archive } from "../data/content";

// A small file box. On hover the lid lifts and three files rise out of it.
const Box = () => (
  <svg viewBox="0 0 48 48" className="archive-box h-11 w-11 shrink-0" aria-hidden="true">
    <g className="files">
      <rect x="13" y="17" width="13" height="17" rx="1.5" fill="#fff" stroke="#111" strokeWidth="1.6" />
      <rect x="18" y="17" width="13" height="17" rx="1.5" fill="#FBE4E2" stroke="#111" strokeWidth="1.6" />
      <rect x="23" y="17" width="13" height="17" rx="1.5" fill="#E1262D" stroke="#111" strokeWidth="1.6" />
    </g>
    <path d="M8 20h32v19a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3Z" fill="#111" />
    <rect x="19" y="26" width="10" height="4" rx="2" fill="#F6F5F2" />
    <rect className="lid" x="5.5" y="12.5" width="37" height="8" rx="2.2" fill="#111" stroke="#F6F5F2" strokeWidth="1.2" />
  </svg>
);

const groups = [
  { title: "Open the real thing", items: archive.filter((a) => a.href) },
  { title: "Best told in person", items: archive.filter((a) => !a.href) },
];

const ArchiveModal = ({ onClose }) => {
  useBackToClose(onClose);
  const closeRef = useRef(null);

  useEffect(() => {
    const previous = document.body.style.overflow;
    const opener = document.activeElement;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  // Closing steps back in the browser's history, which would undo a plain #contact jump: scroll once it's closed.
  const toContact = (e) => {
    e.preventDefault();
    onClose();
    setTimeout(() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" }), 150);
  };

  let n = 0;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <article
        role="dialog"
        aria-modal="true"
        aria-labelledby="archive-title"
        className="max-h-[92vh] w-full min-w-0 max-w-4xl overflow-y-auto rounded-t-3xl bg-surface p-7 shadow-2xl sm:rounded-3xl sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">The archive · {archive.length}</p>
            <h3 id="archive-title" className="mt-2 text-3xl font-semibold tracking-tight">
              More stories, some best told <em className="font-serif font-normal text-accent">in person.</em>
            </h3>
            <p className="mt-2 text-muted">Six years of work that didn't fit in five case files.</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="shrink-0 rounded-full border border-line px-3 py-1 text-sm hover:border-ink">
            Close ✕
          </button>
        </div>

        {groups.map((group) => (
          <section key={group.title} className="mt-7">
            <h4 className="font-mono text-xs uppercase tracking-[0.18em] text-accent2">{group.title}</h4>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {group.items.map((item) => {
                const inside = (
                  <>
                    <span className="min-w-0 flex-1 text-sm font-medium leading-snug">{item.label}</span>
                    {item.href && <span aria-hidden="true">↗</span>}
                  </>
                );
                const look = "archive-file flex h-full min-h-[3.5rem] items-center gap-3 rounded-xl border bg-paper px-4 py-3";
                const style = { "--d": `${n++ * 35}ms` };
                return (
                  <li key={item.label}>
                    {item.href ? (
                      <a href={item.href} target="_blank" rel="noopener noreferrer" style={style} className={`${look} border-ink/25 transition-colors hover:border-accent hover:text-accent2`}>
                        {inside}
                      </a>
                    ) : (
                      <span style={style} className={`${look} border-transparent`}>
                        {inside}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <a href="#contact" onClick={toContact} className="mt-7 inline-flex rounded-full border border-ink px-5 py-2.5 text-sm font-medium transition hover:bg-ink hover:text-white">
          Ask me for the rest →
        </a>
      </article>
    </div>
  );
};

// The whole archive behind one small logo. It sits under the career path.
const Archive = () => {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button
        id="archive"
        type="button"
        data-track="Archive opened"
        onClick={() => setOpen(true)}
        className="archive-logo group flex items-center gap-3 rounded-2xl border border-line bg-surface py-2 pl-2.5 pr-5 text-left transition hover:border-ink"
      >
        <Box />
        <span>
          <span className="block text-[15px] font-semibold leading-tight">The archive</span>
          <span className="mt-0.5 block text-xs text-muted">{archive.length} more stories</span>
        </span>
      </button>
      {open && createPortal(<ArchiveModal onClose={close} />, document.body)}
    </>
  );
};

export default Archive;
