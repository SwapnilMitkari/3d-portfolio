import { useCallback, useEffect, useRef, useState } from "react";

import Reveal from "./Reveal";
import VaultModal from "./VaultModal";
import { caseFiles } from "../data/content";

const variants = {
  dark: { card: "bg-ink text-white", meta: "text-white/60", open: "bg-white text-ink hover:bg-accent hover:text-white", vault: "bg-white/10 text-white ring-1 ring-white/30 hover:bg-white/20" },
  red: { card: "bg-accent text-white", meta: "text-white/75", open: "bg-ink text-white hover:bg-white hover:text-ink", vault: "bg-white/20 text-white ring-1 ring-white/40 hover:bg-white/30" },
  light: { card: "border border-line bg-surface text-ink", meta: "text-muted", open: "bg-ink text-white hover:bg-accent", vault: "bg-ink/5 text-ink ring-1 ring-ink/20 hover:bg-ink/10" },
  soft: { card: "bg-accent-soft text-ink", meta: "text-muted", open: "bg-ink text-white hover:bg-accent", vault: "bg-white/60 text-ink ring-1 ring-ink/20 hover:bg-white" },
};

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

const CaseModal = ({ study, index, onClose }) => {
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

  return (
    <section id="work" className="section">
      <Reveal className="grid gap-6 md:grid-cols-2 md:items-end">
        <div>
          <p className="eyebrow">Selected work</p>
          <h2 className="title">
            Five case <em>files.</em>
          </h2>
        </div>
        <p className="text-lg text-muted md:max-w-md md:justify-self-end">
          Five products, each built from a customer pain point. Open one to see the pain, what I did, and what changed.
        </p>
      </Reveal>

      <div className="mt-14 grid gap-5 md:grid-cols-2">
        {caseFiles.map((study, index) => {
          const look = variants[study.variant];
          return (
            <Reveal
              key={study.id}
              data-tour={index === 0 ? "case-1" : undefined}
              delay={(index % 2) * 120}
              className={`flex flex-col justify-between rounded-3xl p-7 sm:p-9 ${look.card} ${index === caseFiles.length - 1 ? "md:col-span-2" : ""}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold">{study.org}</p>
                  <p className={`text-sm ${look.meta}`}>{study.product}</p>
                </div>
                <p className={`font-mono text-xs ${look.meta}`}>
                  {pad(index + 1)} / {pad(caseFiles.length)}
                </p>
              </div>

              <div className="mt-10">
                <p className={`font-mono text-[11px] uppercase tracking-[0.18em] ${look.meta}`}>Pain point</p>
                <p className="mt-1 text-lg">{study.pain}</p>
                <p className="mt-8 text-5xl font-semibold tracking-tight min-[380px]:text-6xl sm:text-7xl">{study.confidential ? <Masked /> : study.metric}</p>
                <p className="mt-4 max-w-xl text-xl font-semibold leading-snug">{study.hook}</p>
                <p className={`mt-3 text-sm ${look.meta}`}>
                  {study.role} · {study.period}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                {study.confidential && (
                  <button type="button" data-cursor="peek" onClick={() => setVaultIndex(index)} className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${look.vault}`}>
                    See the real numbers 🔒
                  </button>
                )}
                <button type="button" data-cursor="open" onClick={() => setOpenIndex(index)} className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${look.open}`}>
                  Open the case →
                </button>
              </div>
            </Reveal>
          );
        })}
      </div>

      {openIndex !== null && <CaseModal study={caseFiles[openIndex]} index={openIndex} onClose={closeCase} />}
      {vaultIndex !== null && <VaultModal caseTitle={caseFiles[vaultIndex].product} onClose={closeVault} />}
    </section>
  );
};

export default CaseFiles;
