import { useEffect, useState } from "react";
import useBackToClose from "./useBackToClose";
import { goToSection } from "./StoryMode";
import { profile } from "../data/content";

// The 60-second version: five proof cards and the three actions a recruiter needs.
// Opens from any "quick:open" event (navbar, hero, contact). Every fact is from the resume.

const CARDS = [
  {
    k: "Who",
    big: "Trainee → AVP",
    body: "Product manager in payments. Nearly six years at RBL Bank, where I led a pod of six. Now doing a PGP in Technology & Business Management at Masters' Union.",
    href: "#path",
    link: "The path",
  },
  {
    k: "Impact",
    stats: [
      ["79% → 92%", "UPI success in 4 months"],
      ["₹192 Cr+", "business impact"],
      ["8 lakh+", "customers, 3 launches"],
    ],
    href: "#work",
    link: "Case files",
  },
  {
    k: "Depth",
    big: "Payments, end to end",
    body: "15 payment systems explained from the tap to the ledger, a 320+ API portfolio, and 30 partners onboarded, including Pine Labs, CRED and Razorpay.",
    href: "#break",
    link: "Break a payment",
  },
  {
    k: "Recognition",
    big: "CEO Award '24",
    body: "Paytm POS: 400+ merchants and ₹30 Cr in 6 months. Also the Sensei Award (payments CSAT 40% → 80%) and Star Performer three years running.",
    href: "#numbers",
    link: "Numbers",
  },
  {
    k: "How I think",
    big: "Start from the pain",
    body: "Eight concept fixes for apps like Uber, Swiggy and Paytm, and a habit of fixing root causes instead of patching symptoms.",
    href: "#playground",
    link: "Playground",
  },
];

const Panel = ({ onClose }) => {
  useBackToClose(onClose);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const go = (href) => {
    onClose();
    // Let the back-close history entry settle before scrolling.
    setTimeout(() => goToSection(href), 120);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-title"
        onClick={(e) => e.stopPropagation()}
        className="chat-in max-h-[92vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-3xl bg-paper p-5 shadow-2xl sm:rounded-3xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow">The 60-second version</p>
            <h2 id="quick-title" className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {profile.name}, <em className="font-serif font-normal text-accent">in five cards.</em>
            </h2>
          </div>
          <button type="button" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-muted ring-1 ring-line hover:text-ink" aria-label="Close">
            ✕
          </button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {CARDS.map((c, i) => (
            <div key={c.k} className={`flex flex-col rounded-2xl bg-surface p-5 ring-1 ring-line ${i === 1 ? "sm:col-span-2" : ""}`}>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                {i + 1} · {c.k}
              </p>
              {c.stats ? (
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {c.stats.map(([v, l]) => (
                    <div key={v}>
                      <p className="text-xl font-semibold tracking-tight text-accent2 sm:text-3xl">{v}</p>
                      <p className="mt-1 text-xs leading-snug text-muted sm:text-sm">{l}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <p className="mt-2 text-xl font-semibold tracking-tight">{c.big}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{c.body}</p>
                </>
              )}
              <button type="button" onClick={() => go(c.href)} className="mt-auto self-start pt-3 text-sm font-medium text-accent2 underline-offset-4 hover:underline">
                {c.link} →
              </button>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <a href={profile.resume} download className="btn-dark !bg-accent !py-3 hover:!bg-ink">
            ↓ Download resume
          </a>
          <a href={profile.booking} target="_blank" rel="noopener noreferrer" className="btn-dark !py-3">
            Book 15 min ↗
          </a>
          <a href={`mailto:${profile.email}`} className="inline-flex items-center rounded-full bg-surface px-5 py-3 text-sm font-medium ring-1 ring-line hover:ring-ink">
            Email
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full bg-surface px-5 py-3 text-sm font-medium ring-1 ring-line hover:ring-ink">
            LinkedIn ↗
          </a>
        </div>
      </div>
    </div>
  );
};

const QuickView = () => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("quick:open", show);
    return () => window.removeEventListener("quick:open", show);
  }, []);
  return open ? <Panel onClose={() => setOpen(false)} /> : null;
};

export default QuickView;


