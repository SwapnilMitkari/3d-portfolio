import Reveal from "./Reveal";
import { path } from "../data/content";

// Text badge in place of a company logo.
const Mark = ({ org }) => {
  const initials = org
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
  return (
    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink font-mono text-sm font-medium text-white" aria-hidden="true">
      {initials}
    </span>
  );
};

const Path = () => {
  return (
    <section id="path" className="section">
      <Reveal className="grid gap-6 md:grid-cols-2 md:items-end">
        <div>
          <p className="eyebrow">Six years</p>
          <h2 className="title">
            The <em>path.</em>
          </h2>
        </div>
        <p className="text-lg text-muted md:max-w-md md:justify-self-end">
          A startup of my own, then nearly six years at one bank, from trainee to AVP. Now back in the classroom. The titles changed. The work kept getting closer to the customer.
        </p>
      </Reveal>

      <ol className="mt-14 border-t border-line">
        {path.map((step, index) => (
          <Reveal
            as="li"
            key={step.role}
            delay={index * 60}
            className="grid gap-3 border-b border-line py-6 sm:grid-cols-[1fr_auto] md:grid-cols-[180px_56px_1.1fr_1.6fr_auto] md:items-center md:gap-6"
          >
            <p className="text-lg font-semibold">{step.org}</p>
            <span className="hidden md:block">
              <Mark org={step.org} />
            </span>
            <p className="text-sm font-medium md:text-base">{step.role}</p>
            <p className="text-sm leading-relaxed text-muted">{step.note}</p>
            <span
              className={`justify-self-start whitespace-nowrap rounded-full px-3 py-1 font-mono text-xs md:justify-self-end ${
                step.now ? "bg-accent-soft text-accent" : "bg-surface text-muted ring-1 ring-line"
              }`}
            >
              {step.now && "● "}
              {step.period}
            </span>
          </Reveal>
        ))}
      </ol>
    </section>
  );
};

export default Path;
