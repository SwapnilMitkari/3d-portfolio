import Reveal from "./Reveal";
import PhoneStack from "./PhoneStack";
import { profile, snapshot } from "../data/content";

// The 30-second read: four answers a recruiter needs, each linking to its chapter.
const Snapshot = () => (
  <section id="snapshot" aria-labelledby="snapshot-title" className="mx-auto max-w-page scroll-mt-20 px-6 pt-4 sm:px-10">
    <Reveal className="rounded-[2rem] border border-line bg-surface p-6 sm:p-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Chapter 01 · The 30-second read</p>
          <h2 id="snapshot-title" className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Short on time? Start <em className="font-serif font-normal text-accent">here.</em>
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`mailto:${profile.email}?subject=${encodeURIComponent("Product role")}`} className="btn-dark !py-2.5">
            Email me
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="rounded-full border border-ink px-5 py-2.5 text-sm font-medium transition hover:bg-ink hover:text-white">
            LinkedIn ↗
          </a>
        </div>
      </div>

      <PhoneStack label="The 30-second read" className="mt-8" preview={4} grid="sm:grid sm:grid-cols-2 lg:grid-cols-4">
        {snapshot.map((item, i) => (
          <a
            key={item.q}
            href={item.href}
            className="group flex h-full flex-col rounded-2xl bg-paper p-5 ring-1 ring-line transition hover:-translate-y-0.5 hover:ring-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="font-serif text-3xl italic text-accent">{String(i + 1).padStart(2, "0")}</span>
            <span className="mt-2 text-lg font-semibold">{item.q}</span>
            <span className="mt-2 flex-1 text-sm leading-relaxed text-muted">{item.a}</span>
            <span className="mt-4 text-sm font-medium text-accent group-hover:underline">{item.link} →</span>
          </a>
        ))}
      </PhoneStack>
    </Reveal>
  </section>
);

export default Snapshot;
