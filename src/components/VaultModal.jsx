import { useEffect, useRef, useState } from "react";
import useBackToClose from "./useBackToClose";

import Mark from "./Mark";
import { playVaultSound } from "./synth";
import { profile } from "../data/content";

// A vault door: the dial spins once as the card opens.
const VaultDoor = () => (
  <svg viewBox="0 0 120 120" className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" aria-hidden="true">
    <circle cx="60" cy="60" r="56" fill="#111" />
    <circle cx="60" cy="60" r="48" fill="#2a2a2a" stroke="#111" strokeWidth="3" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
      <circle key={angle} cx={60 + 52 * Math.cos((angle * Math.PI) / 180)} cy={60 + 52 * Math.sin((angle * Math.PI) / 180)} r="3" fill="#777" />
    ))}
    <g className="vault-dial">
      <circle cx="60" cy="60" r="26" fill="#f2f2f2" stroke="#111" strokeWidth="3" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <line
          key={angle}
          x1={60 + 14 * Math.cos((angle * Math.PI) / 180)}
          y1={60 + 14 * Math.sin((angle * Math.PI) / 180)}
          x2={60 + 22 * Math.cos((angle * Math.PI) / 180)}
          y2={60 + 22 * Math.sin((angle * Math.PI) / 180)}
          stroke="#111"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      <circle cx="60" cy="60" r="7" fill="#e1262d" stroke="#111" strokeWidth="2" />
    </g>
  </svg>
);

const VaultModal = ({ caseTitle, onClose }) => {
  useBackToClose(onClose);
  const closeRef = useRef(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const ctx = playVaultSound();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      ctx?.close(); // closing the card stops its sound
    };
  }, [onClose]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const subject = encodeURIComponent(`Walkthrough: ${caseTitle}`);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <article
        role="dialog"
        aria-modal="true"
        aria-labelledby="vault-title"
        className="vault-in relative max-h-[92vh] w-full min-w-0 max-w-xl overflow-y-auto rounded-3xl border-4 border-ink bg-surface shadow-[10px_10px_0_#111]"
        onClick={(e) => e.stopPropagation()}
      >
        <header
          className="relative flex items-center justify-between gap-4 bg-accent px-6 py-6 sm:px-8"
          style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.18) 1.5px, transparent 1.5px)", backgroundSize: "10px 10px" }}
        >
          <p className="-skew-x-6 pr-2 text-2xl font-black uppercase leading-[1.05] tracking-tight text-white [text-shadow:3px_3px_0_#111] sm:text-3xl">
            What happens in the vault, stays in the vault.
          </p>
          <div className="relative shrink-0">
            <VaultDoor />
            <span className="vault-peek absolute -bottom-2 -left-4 h-10 w-10" aria-hidden="true">
              <Mark className="h-10 w-10" />
            </span>
          </div>
        </header>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink bg-surface text-sm font-bold hover:bg-ink hover:text-white"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="px-6 pb-8 pt-8 sm:px-10">
          <h3 id="vault-title" className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            Some numbers stay in the bank.
          </h3>

          <p className="mt-5 rounded-r-xl border-l-4 border-accent bg-accent-soft px-4 py-3">
            <strong className="text-accent">Yes, that button was a tease.</strong> Good products don't bait people, so this is the only trick on the site.
          </p>

          <p className="mt-5 leading-relaxed text-muted">
            The dashboards, screens and data behind these case files belong to RBL Bank. I'm happy to walk you through the decisions in person, without the confidential numbers.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 text-center">
            <a href={`mailto:${profile.email}?subject=${subject}`} className="btn-dark !px-7 !py-3">
              Request a walkthrough
            </a>
            <p className="font-serif text-xl italic text-accent">No vault. Just coffee.</p>
            <p className="text-sm text-muted">
              {profile.email}{" "}
              <button type="button" data-cursor="copy" onClick={copyEmail} className="font-semibold text-accent hover:underline">
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </p>
          </div>
        </div>
      </article>
    </div>
  );
};

export default VaultModal;
