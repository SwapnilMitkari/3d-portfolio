import { experiences } from "../data";
import SectionTitle from "./SectionTitle";

const Experience = () => {
  return (
    <section id="experience" className="section !pt-0">
      <SectionTitle lead="Where I've" accent="worked" />

      <ol className="mt-14 grid gap-6">
        {experiences.map((experience) => (
          <li key={experience.company_name + experience.title} className="rounded-none border-2 border-ink bg-surface p-7 shadow-[6px_6px_0_#ff2b3a] md:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-xs font-bold uppercase tracking-wide text-muted">{experience.date}</p>
              <p className="font-script text-2xl text-accent">{experience.company_name}</p>
            </div>
            <h3 className="mt-4 font-display text-3xl leading-tight sm:text-4xl">{experience.title}</h3>
            <ul className="mt-6 grid gap-3 text-muted">
              {experience.points.map((point) => (
                <li key={point} className="relative pl-6 leading-relaxed before:absolute before:left-0 before:top-[0.1em] before:text-accent before:content-['▸']">
                  {point}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default Experience;
