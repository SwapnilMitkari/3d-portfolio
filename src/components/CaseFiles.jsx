import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import Picture from "./Picture";
import Reveal from "./Reveal";
import useBackToClose from "./useBackToClose";
import { receipt } from "../lib/stall";
import { caseFiles, quotes } from "../data/content";

// A recommendation in the person's own words. Only rendered once one is added in content.js.
const Quote = ({ quote }) => (
  <figure className="mt-10 rounded-2xl bg-paper p-6">
    <blockquote className="font-serif text-xl leading-relaxed">“{quote.text}”</blockquote>
    <figcaption className="mt-4 text-sm">
      <a href={quote.link} target="_blank" rel="noreferrer" className="font-semibold underline-offset-4 hover:underline">
        {quote.name}
      </a>
      <span className="text-muted"> · {quote.role}</span>
    </figcaption>
  </figure>
);

const CaseModal = ({ index, onClose, onNext }) => {
  const study = caseFiles[index];
  const next = caseFiles[(index + 1) % caseFiles.length];
  useBackToClose(onClose);
  const closeRef = useRef(null);
  const sheetRef = useRef(null);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  useEffect(() => {
    sheetRef.current?.scrollTo(0, 0);
    receipt.add(`${study.product} case`, study.metric);
  }, [study]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/70 sm:items-center sm:p-6" onClick={onClose}>
      <article
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`case-${study.id}-title`}
        className="relative max-h-[94vh] w-full min-w-0 max-w-4xl overflow-y-auto rounded-t-3xl bg-surface shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex h-0 justify-end">
          <button ref={closeRef} type="button" onClick={onClose} className="m-4 h-11 rounded-md bg-surface px-4 text-sm font-semibold shadow-lg hover:bg-lamp">
            Close
          </button>
        </div>
        <Picture key={study.cover} name={study.cover} alt={study.alt} eager sizes="(min-width: 960px) 896px, 100vw" className="aspect-[16/9] w-full object-cover" />

        <div className="p-6 sm:p-10">
          <p className="font-semibold text-muted">
            {study.org} · {study.product}
          </p>
          <h3 id={`case-${study.id}-title`} className="mt-2 max-w-2xl font-serif text-3xl leading-tight sm:text-[2.75rem]">
            {study.hook}
          </h3>

          <dl className="mt-7 grid gap-4 border-y border-line py-5 sm:grid-cols-3">
            {[
              ["Role", study.role],
              ["When", study.period],
              ["Scope", study.scope],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="font-semibold leading-snug">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 grid gap-10 md:grid-cols-[1.35fr_1fr]">
            <div>
              <h4 className="font-serif text-2xl">The problem</h4>
              <p className="mt-2 text-lg leading-relaxed">{study.problem}</p>
              <h4 className="mt-8 font-serif text-2xl">What I did</h4>
              <ul className="mt-3 grid gap-3">
                {study.steps.map((step) => (
                  <li key={step} className="border-l-2 border-accent pl-4 text-lg leading-relaxed">
                    {step}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-serif text-2xl">What changed</h4>
              <dl className="mt-3 grid gap-5">
                {study.results.map((result) => (
                  <div key={result.label} className="flex flex-col-reverse border-b border-line pb-4">
                    <dt className="mt-1 leading-snug text-muted">{result.label}</dt>
                    <dd className="font-serif text-4xl leading-none text-accent">{result.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {quotes[study.id] && <Quote quote={quotes[study.id]} />}

          <button type="button" onClick={onNext} className="mt-10 flex w-full items-center justify-between gap-4 rounded-2xl bg-paper p-5 text-left transition hover:bg-accent-soft">
            <span>
              <span className="block text-sm text-muted">Next case</span>
              <span className="block font-serif text-2xl leading-tight">{next.product}</span>
            </span>
            <span className="text-2xl" aria-hidden="true">→</span>
          </button>
        </div>
      </article>
    </div>
  );
};

// The UPI cover shows both states of the same box: before, and four months later.
const BeforeAfter = ({ study }) => {
  const [after, setAfter] = useState(true);
  return (
    <>
      <Picture name={study.cover} alt={study.alt} sizes="(min-width: 1024px) 60vw, 100vw" className="case-img" />
      <div className={`absolute inset-0 transition-opacity duration-500 ${after ? "opacity-0" : ""}`} aria-hidden={after}>
        <Picture name="upi-red" alt="The same soundbox glowing red, its display reading 79%" sizes="(min-width: 1024px) 60vw, 100vw" className="case-img" />
      </div>
      <div className="absolute right-4 top-4 z-20 flex rounded-md bg-ink p-1 text-sm font-semibold text-white" role="group" aria-label="Compare UPI success">
        {[
          ["Before", false],
          ["After", true],
        ].map(([label, value]) => (
          <button key={label} type="button" aria-pressed={after === value} onClick={() => setAfter(value)} className={`min-h-[2.5rem] rounded px-4 transition ${after === value ? "bg-[#fbf6e9] text-ink" : "hover:text-lamp"}`}>
            {label}
          </button>
        ))}
      </div>
    </>
  );
};

const Card = ({ study, wide, onOpen }) => (
  <Reveal as="article" className={`case group relative overflow-hidden rounded-3xl bg-surface ${wide ? "md:col-span-2 lg:grid lg:grid-cols-[1.55fr_1fr]" : "flex flex-col"}`}>
    <div className={`relative overflow-hidden bg-ink ${wide ? "aspect-[16/10] lg:aspect-auto lg:min-h-[30rem]" : "aspect-[16/10]"}`}>
      {study.id === "upi" ? <BeforeAfter study={study} /> : <Picture name={study.cover} alt={study.alt} sizes={wide ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 768px) 50vw, 100vw"} className="case-img" />}
    </div>
    <div className={`flex flex-1 flex-col p-6 sm:p-8 ${wide ? "lg:justify-between lg:p-10" : ""}`}>
      <div>
        <p className="font-semibold text-muted">
          {study.product} · {study.period.match(/\d{4}$/)[0]}
        </p>
        <h3 className={`mt-2 font-serif leading-[1.12] ${wide ? "text-3xl lg:text-[2.6rem]" : "text-2xl sm:text-3xl"}`}>
          <button type="button" data-track="Case opened" data-track-label={study.product} onClick={onOpen} className="text-left after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none">
            {study.hook}
          </button>
        </h3>
      </div>
      <div className="mt-6 flex items-end justify-between gap-4">
        <p>
          <span className="block font-serif text-4xl leading-none text-accent sm:text-5xl">{study.metric}</span>
          <span className="mt-1.5 block text-muted">{study.metricNote}</span>
        </p>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-ink text-xl text-white transition group-hover:bg-accent" aria-hidden="true">
          →
        </span>
      </div>
    </div>
  </Reveal>
);

const CaseFiles = () => {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);

  // The chat, the summary and the stories can open a case too.
  useEffect(() => {
    const on = (e) => setOpen(e.detail?.index ?? 0);
    window.addEventListener("case:open", on);
    return () => window.removeEventListener("case:open", on);
  }, []);

  return (
    <section id="work" className="section">
      <Reveal>
        <h2 className="title">Six problems, and what changed.</h2>
        <p className="lede">Every case starts with a customer or a shopkeeper who was stuck. Open one to see what I did about it.</p>
      </Reveal>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:gap-7">
        {caseFiles.map((study, i) => (
          <Card key={study.id} study={study} wide={study.id === "upi" || study.id === "pos"} onOpen={() => setOpen(i)} />
        ))}
      </div>
      {open !== null && createPortal(<CaseModal index={open} onClose={close} onNext={() => setOpen((open + 1) % caseFiles.length)} />, document.body)}
    </section>
  );
};

export default CaseFiles;
