import { skills } from "../data";
import SectionTitle from "./SectionTitle";

const groups = ["Business", "Technical"];

const Skills = () => {
  return (
    <section id="skills" className="section">
      <div className="relative">
        <SectionTitle lead="Skills" accent="toolkit" />
        <span className="absolute -right-2 -top-6 rotate-[10deg] font-script text-2xl text-accent sm:right-10">SKILLS!</span>
      </div>

      <div className="mt-14 grid gap-12">
        {groups.map((group) => (
          <div key={group}>
            <h3 className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent">{group}</h3>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {skills
                .filter((skill) => skill.type === group)
                .map((skill) => (
                  <div
                    key={skill.name}
                    className="flex aspect-[4/3] items-center justify-center border-2 border-ink bg-surface p-4 text-center font-display text-xl uppercase leading-tight shadow-[5px_5px_0_#ff2b3a] transition hover:-translate-y-1"
                  >
                    {skill.name}
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Skills;
