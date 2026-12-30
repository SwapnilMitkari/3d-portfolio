import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import useBackToClose from "./useBackToClose";

import Reveal from "./Reveal";
import PhoneStack from "./PhoneStack";
import VaultModal from "./VaultModal";
import { caseFiles, quotes } from "../data/content";

const pad = (n) => String(n).padStart(2, "0");

// A blurred stand-in for a revenue figure that stays confidential. The real number is not in the page.
const Masked = () => (
  <span aria-label="Revenue figure kept confidential">
    ₹
    <span className="select-none blur-md" aria-hidden="true">
      88 Cr+
    </span>
  </span>
);

// A recommendation in the person's own words. Only rendered once one is added in content.js.
const Quote = ({ quote }) => (
  <figure className="mt-10 rounded-2xl border-l-4 border-accent bg-paper p-6">
    <blockquote className="font-serif text-xl italic leading-relaxed text-ink">“{quote.text}”</blockquote>
    <figcaption className="mt-4 text-sm">
      {quote.link ? (
        <a href={quote.link} target="_blank" rel="noreferrer" className="font-semibold text-ink underline-offset-4 hover:underline">
          {quote.name}
        </a>
      ) : (
        <span className="font-semibold text-ink">{quote.name}</span>
      )}
      <span className="text-muted"> · {quote.role}</span>
      {quote.relation && <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.14em] text-accent2">{quote.relation}</span>}
    </figcaption>
  </figure>
);

const CaseModal = ({ study, index, onClose, onVault }) => {
  useBackToClose(onClose);
  const closeRef = useRef(null);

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

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <article
        role="dialog"
        aria-modal="true"
        aria-labelledby={`case-${study.id}-title`}
        className="max-h-[92vh] w-full min-w-0 max-w-3xl overflow-y-auto rounded-t-3xl bg-surface p-7 shadow-2xl sm:rounded-3xl sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-6">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
            Case {pad(index + 1)} · {study.org} · {study.product}
          </p>
          <button ref={closeRef} type="button" onClick={onClose} className="rounded-full border border-line px-3 py-1 text-sm hover:border-ink">
            Close ✕
          </button>
        </div>

        <h3 id={`case-${study.id}-title`} className="mt-5 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          {study.hook}
        </h3>

        <dl className="mt-8 grid gap-4 rounded-2xl bg-paper p-5 text-sm sm:grid-cols-3">
          {[
            ["Role", study.role],
            ["When", study.period],
            ["Scope", study.scope],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{label}</dt>
              <dd className="mt-1 font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        <section className="mt-10">
          <h4 className="font-serif text-3xl italic text-accent">The pain point</h4>
          <p className="mt-3 text-lg leading-relaxed text-muted">{study.problem}</p>
        </section>

        <section className="mt-10">
          <h4 className="font-serif text-3xl italic text-accent">What I did</h4>
          <ol className="mt-4 grid gap-4">
            {study.steps.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-xs text-white">{i + 1}</span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-10">
          <h4 className="font-serif text-3xl italic text-accent">What changed</h4>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {study.results.map((result) => (
              <div key={result.label} className="rounded-2xl border border-line p-5">
                <p className="text-4xl font-semibold tracking-tight">{result.hidden ? <Masked /> : result.value}</p>
                <p className="mt-2 text-sm text-muted">{result.label}</p>
                {result.hidden && <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">🔒 Kept in the vault</p>}
              </div>
            ))}
          </div>
        </section>

        {quotes[study.id] && <Quote quote={quotes[study.id]} />}

        {study.confidential && (
          <button type="button" data-cursor="peek" onClick={onVault} className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition hover:bg-accent">
            See the real numbers 🔒
          </button>
        )}

        <div className="mt-8 flex flex-wrap gap-2">
          {study.tags.map((tag) => (
            <span key={tag} className="chip">
              {tag}
            </span>
          ))}
        </div>
      </article>
    </div>
  );
};

const CaseFiles = () => {
  const [openIndex, setOpenIndex] = useState(null);
  const [vaultIndex, setVaultIndex] = useState(null);
  const closeCase = useCallback(() => setOpenIndex(null), []);
  const closeVault = useCallback(() => setVaultIndex(null), []);
  const openVault = useCallback(() => {
    setVaultIndex(openIndex);
    setOpenIndex(null);
  }, [openIndex]);

  // On phones, stories open this section's popups while the section itself is hidden.
  useEffect(() => {
    const on = (e) => setOpenIndex(e.detail?.index ?? 0);
    window.addEventListener("case:open", on);
    return () => window.removeEventListener("case:open", on);
  }, []);

  return (
    <section id="work" className="section !pt-10">
      <Reveal className="overflow-hidden rounded-[2rem] bg-ink text-white">
        <div className="grid gap-8 p-7 sm:p-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/50">Selected work · RBL Bank</p>
            <h3 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Five products, each built from a customer <em className="font-serif font-normal text-accent">pain.</em>
            </h3>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/70">Pick any case to see the pain, what I did and what changed. Each one takes about two minutes to read.</p>
          </div>
          <dl className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              ["79→92%", "UPI success"],
              ["320+", "APIs for partners"],
              ["8 lakh+", "customers reached"],
            ].map(([value, label]) => (
              <div key={label} className="min-w-0 rounded-2xl bg-white/[0.06] p-3 sm:p-4">
                <dt className="sr-only">{label}</dt>
                <dd className="whitespace-nowrap text-lg font-semibold tracking-tight min-[380px]:text-xl sm:text-3xl">{value}</dd>
                <dd className="mt-1 text-xs text-white/60">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <PhoneStack
          label="Five case files"
          dark
          className="px-7 pb-7 sm:p-0"
          gap="gap-3 sm:gap-px"
          grid="sm:grid sm:grid-cols-2 sm:bg-white/10 lg:grid-cols-5"
        >
          {caseFiles.map((study, index) => (
            <button
              key={study.id}
              type="button"
              data-cursor="open"
              data-tour={index === 0 ? "case-1" : undefined}
              data-track="Case opened"
              data-track-label={study.product}
              onClick={() => setOpenIndex(index)}
              className="group flex h-full w-full flex-col rounded-2xl bg-white/[0.06] p-5 text-left transition hover:bg-white/[0.1] focus-visible:bg-white/[0.1] focus-visible:outline-none sm:rounded-none sm:bg-ink sm:p-6 sm:hover:bg-[#1c1c1c]"
            >
              <span className="flex items-center justify-between font-mono text-[11px] text-white/50">
                <span>Case {pad(index + 1)}</span>
                {study.confidential && <span aria-label="Revenue kept confidential">🔒</span>}
              </span>
              <span className="mt-4 text-lg font-semibold leading-snug">{study.product}</span>
              <span className="mt-2 flex-1 text-sm leading-relaxed text-white/60">{study.pain}</span>
              <span className="mt-5 text-3xl font-semibold tracking-tight text-accent">{study.confidential ? <Masked /> : study.metric}</span>
              <span className="mt-4 text-sm font-medium text-white/80 group-hover:text-white">Open the case →</span>
            </button>
          ))}
        </PhoneStack>
      </Reveal>

      {openIndex !== null && createPortal(<CaseModal study={caseFiles[openIndex]} index={openIndex} onClose={closeCase} onVault={openVault} />, document.body)}
      {vaultIndex !== null && createPortal(<VaultModal caseTitle={caseFiles[vaultIndex].product} onClose={closeVault} />, document.body)}
    </section>
  );
};

export default CaseFiles;
