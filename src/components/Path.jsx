import Reveal from "./Reveal";
import PhoneStack from "./PhoneStack";
import { path } from "../data/content";

// Official logos where we have them; trademarks belong to their owners.
const orgLogos = {
  "Masters' Union": { file: "mastersunion.png", alt: "Masters' Union University" },
  "RBL Bank": { file: "rbl.png", alt: "RBL Bank, Emirates NBD" },
  QuickFarm: { file: "quickfarm.png", alt: "QuickFarm, Fresh & Organic", round: true },
  "PICT, Pune": { file: "pict.jpg", alt: "Pune Institute of Computer Technology", round: true },
};

const Logo = ({ org, className = "" }) => {
  const logo = orgLogos[org];
  if (!logo) return <Mark org={org} />;
  return (
    <span className={`flex h-12 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-line ${logo.round ? "w-12 p-0.5" : "w-[7.5rem] px-2.5"} ${className}`}>
      <img src={`${import.meta.env.BASE_URL}logos/${logo.file}`} alt={logo.alt} loading="lazy" decoding="async" className={`max-h-full w-auto object-contain ${logo.round ? "h-full rounded-full" : "h-7"}`} />
    </span>
  );
};

// Text badge for organisations without a logo file.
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
          <h3 className="title">
            The <em>path.</em>
          </h3>
        </div>
        <p className="text-lg text-muted md:max-w-md md:justify-self-end">
          A startup of my own, then nearly six years at one bank, from trainee to AVP. Now back in the classroom. The titles changed. The work kept getting closer to the customer.
        </p>
      </Reveal>

      <PhoneStack label="Career path" className="mt-8 sm:hidden">
        {path.map((step, index) => (
          <div key={step.role} className={`flex h-full flex-col rounded-3xl p-6 ${step.now ? "bg-accent text-white" : "border border-line bg-surface"}`}>
            <span className={`font-mono text-[11px] ${step.now ? "text-white" : "text-muted"}`}>
              {step.now && "● "}
              {step.period} · {String(index + 1).padStart(2, "0")}/{String(path.length).padStart(2, "0")}
            </span>
            <span className="mt-4 flex items-center gap-3">
              <Logo org={step.org} />
            </span>
            <span className="mt-3 text-xl font-semibold">{step.org}</span>
            <span className={`mt-1 text-sm font-medium ${step.now ? "" : "text-accent"}`}>{step.role}</span>
            <span className={`mt-3 text-sm leading-relaxed ${step.now ? "text-white/85" : "text-muted"}`}>{step.note}</span>
          </div>
        ))}
      </PhoneStack>

      <ol className="mt-14 hidden border-t border-line sm:block">
        {path.map((step, index) => (
          <Reveal
            as="li"
            key={step.role}
            delay={index * 60}
            className="grid gap-3 border-b border-line py-6 sm:grid-cols-[1fr_auto] md:grid-cols-[160px_120px_1.1fr_1.6fr_auto] md:items-center md:gap-6"
          >
            <p className="text-lg font-semibold">{step.org}</p>
            <span className="hidden md:flex">
              <Logo org={step.org} />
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
