import Reveal from "./Reveal";
import { archive } from "../data/content";

const Archive = () => {
  return (
    <section id="archive" className="mx-auto max-w-6xl px-6 sm:px-10">
      <Reveal
        className="grid grid-cols-1 gap-8 rounded-3xl border border-line p-7 sm:p-10 md:grid-cols-[auto_1fr_auto] md:items-center"
        style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent 0 14px, rgba(17,17,17,0.035) 14px 15px)" }}
      >
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">The archive</p>
          <p className="mt-1 text-6xl font-semibold tracking-tight">+{archive.length}</p>
        </div>

        <div className="min-w-0">
          <p className="text-2xl font-semibold tracking-tight">More stories, some best told in person.</p>
          <p className="mt-1 text-muted">Six years of work that didn't fit in five case files. Linked ones open the real thing.</p>
          <div className="no-scrollbar -mx-7 mt-5 grid auto-cols-max grid-flow-col grid-rows-3 gap-2 overflow-x-auto px-7 sm:mx-0 sm:flex sm:flex-wrap sm:px-0">
            {archive.map((item) =>
              item.href ? (
                <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" className="chip border-ink/30 py-2 hover:border-accent hover:text-accent">
                  {item.label} ↗
                </a>
              ) : (
                <span key={item.label} className="chip">
                  {item.label}
                </span>
              )
            )}
          </div>
        </div>

        <a href="#contact" className="justify-self-start rounded-full border border-ink px-5 py-2.5 text-sm font-medium transition hover:bg-ink hover:text-white md:justify-self-end">
          Ask me for the rest →
        </a>
      </Reveal>
    </section>
  );
};

export default Archive;
