import { Fragment, useState } from "react";

import Reveal from "./Reveal";
import { recommendations } from "../data/content";

const initials = (name) => name.split(" ").map((w) => w[0]).slice(0, 2).join("");

// A photo when we have one, otherwise the person's initials.
export const Face = ({ person, size = "h-12 w-12" }) =>
  person.photo ? (
    <img src={person.photo} alt="" loading="lazy" className={`${size} shrink-0 rounded-full border border-line object-cover`} />
  ) : (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white`} aria-hidden="true">
      {initials(person.name)}
    </span>
  );

export const headline = (p) => [p.role, p.company].filter(Boolean).join(", ");

const Card = ({ person, order }) => {
  const [open, setOpen] = useState(false);
  const id = `rec-${person.name.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <Reveal as="figure" delay={order * 120} className="flex h-full flex-col rounded-3xl border border-line bg-surface p-6 max-sm:p-5">
      <span className="font-serif text-5xl leading-none text-accent" aria-hidden="true">“</span>
      <blockquote className="-mt-3 flex-1 text-lg font-medium leading-snug text-ink">
        {/* The quote lights up word by word, at reading speed. */}
        {person.pull.split(" ").map((word, i) => (
          <Fragment key={i}>
            <span className="read-word" style={{ "--d": `${500 + order * 500 + i * 70}ms` }}>{word}</span>{" "}
          </Fragment>
        ))}
      </blockquote>
      <div id={id} hidden={!open} className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
        {person.text.map((t) => <p key={t.slice(0, 24)}>{t}</p>)}
      </div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={id}
        data-track="Recommendation expanded"
        data-track-label={person.name}
        className="mt-4 self-start text-sm font-semibold text-accent2 underline-offset-4 hover:underline"
      >
        {open ? "Show less ↑" : "Read the full recommendation ↓"}
      </button>
      <figcaption className="border-t border-line pt-4">
        <a
          href={person.link}
          target="_blank"
          rel="noopener noreferrer"
          data-track="Recommender profile opened"
          data-track-label={person.name}
          className="group -mx-2 flex min-h-[5.25rem] items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-paper"
        >
          <Face person={person} />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-ink group-hover:underline">{person.name}</span>
            {headline(person) && <span className="block text-sm text-muted">{headline(person)}</span>}
            <span className="mt-1 block text-xs font-semibold text-accent2 sm:hidden" aria-hidden="true">View on LinkedIn ↗</span>
          </span>
          <span className="shrink-0 rounded-full border max-sm:sr-only border-line px-2.5 py-1 text-xs font-semibold text-accent2 transition-colors group-hover:border-accent2">
            LinkedIn ↗<span className="sr-only"> profile of {person.name} (opens in a new tab)</span>
          </span>
        </a>
      </figcaption>
    </Reveal>
  );
};

const Recommendations = () => (
  <section id="people" className="section">
    <Reveal className="grid gap-6 md:grid-cols-2 md:items-end">
      <div>
        <p className="eyebrow">In their words</p>
        <h3 className="title">
          What people <em>say.</em>
        </h3>
      </div>
      <p className="text-lg text-muted md:max-w-md md:justify-self-end">
        From people I worked with at RBL Bank. Quoted word for word from their LinkedIn recommendations.
      </p>
    </Reveal>
    <div className="mt-8 grid items-stretch gap-5 xl:grid-cols-3">
      {recommendations.map((p, i) => <Card key={p.name} person={p} order={i} />)}
    </div>
  </section>
);

export default Recommendations;
