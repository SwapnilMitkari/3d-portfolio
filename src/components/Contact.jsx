import { useState } from "react";

import Reveal from "./Reveal";
import { profile } from "../data/content";

const Contact = () => {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section id="contact" className="mx-auto max-w-6xl px-6 py-20 sm:px-10">
      <Reveal className="relative overflow-hidden rounded-[2rem] bg-accent p-8 text-white sm:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/20" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full border border-white/20" aria-hidden="true" />

        <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-white/70 before:h-px before:w-6 before:bg-white/60 before:content-['']">
          Contact
        </p>
        <h2 className="mt-4 text-6xl font-semibold tracking-tight sm:text-8xl">
          Say <em className="font-serif font-normal">hello.</em>
        </h2>
        <p className="mt-6 max-w-xl text-lg text-white/90">
          Hiring a product manager who starts from the customer? Want a walkthrough of a case file? Or just want to talk about horses and poems? Write to me.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="max-w-full break-all rounded-full bg-white px-5 py-2.5 text-sm font-medium text-accent transition hover:bg-ink hover:text-white">
            {profile.email}
          </a>
          <button type="button" data-cursor="copy" onClick={copyEmail} className="btn-light">
            {copied ? "Copied ✓" : "Copy email"}
          </button>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn-light">
            LinkedIn ↗
          </a>
          <a href={profile.booking} target="_blank" rel="noopener noreferrer" className="btn-light">
            Book 15 min ↗
          </a>
          <a href={profile.resume} download className="btn-light">
            ↓ Resume
          </a>
        </div>

        <dl className="mt-12 grid gap-6 border-t border-white/25 pt-8 text-sm sm:grid-cols-3">
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">Now</dt>
            <dd className="mt-2">PGP, Technology & Business Management · Masters' Union</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">Before</dt>
            <dd className="mt-2">RBL Bank · QuickFarm · Grad2Live · Zenex Partners</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">Elsewhere</dt>
            <dd className="mt-2">
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className="inline-block py-2 underline underline-offset-4">
                GitHub
              </a>{" "}
              · {profile.phone}
            </dd>
          </div>
        </dl>
      </Reveal>
    </section>
  );
};

export default Contact;
