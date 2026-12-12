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
    <section id="contact" className="mx-auto max-w-6xl px-6 py-12 sm:px-10 sm:py-16">
      <Reveal className="relative overflow-hidden rounded-[2rem] bg-accent p-6 text-white sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/20" aria-hidden="true" />

        <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10">
          <div>
            <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-white/70 before:h-px before:w-6 before:bg-white/60 before:content-['']">
              Contact
            </p>
            <h2 className="mt-3 text-4xl font-semibold leading-none tracking-tight sm:text-5xl">
              Hiring a doer? <em className="font-serif font-normal">Let's talk.</em>
            </h2>
            <p className="mt-3 max-w-lg text-white/90">
              Fifteen minutes is enough to walk you through a case file, or to see if I fit your team.
            </p>
          </div>

          <div className="flex min-w-0 flex-col gap-3 lg:min-w-[20rem]">
            <a
              href={profile.booking}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[3rem] items-center justify-center gap-2 rounded-full bg-white px-6 text-base font-semibold text-accent transition hover:bg-ink hover:text-white"
            >
              Book 15 min ↗
            </a>
            <div className="flex min-h-[3rem] items-center rounded-full bg-white/15 ring-1 ring-white/30">
              <a href={`mailto:${profile.email}`} className="min-w-0 flex-1 truncate px-5 text-sm font-medium hover:underline">
                {profile.email}
              </a>
              <button
                type="button"
                data-cursor="copy"
                onClick={copyEmail}
                className="mr-1 shrink-0 rounded-full bg-white/20 px-4 py-2 text-xs font-semibold transition hover:bg-white/30"
              >
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-medium lg:justify-start lg:px-5">
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-block py-2 underline-offset-4 hover:underline">
                LinkedIn ↗
              </a>
              <a href={profile.resume} download className="inline-block py-2 underline-offset-4 hover:underline">
                ↓ Resume
              </a>
              <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="inline-block py-2 underline-offset-4 hover:underline">
                {profile.phone}
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
};

export default Contact;
