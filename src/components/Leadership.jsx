import Picture from "./Picture";
import Reveal from "./Reveal";
import { leadership } from "../data/content";

const Leadership = () => (
  <section id="lead" className="section">
    <div className="overflow-hidden rounded-3xl bg-maroon text-[#fbf6e9]">
      <Picture name="team" alt="Eight glasses of chai lined up on one counter in morning light, beside a soundbox and a kettle" sizes="(min-width: 1248px) 1168px, 100vw" className="aspect-[4/3] w-full object-cover sm:aspect-[21/9]" />
      <div className="p-6 sm:p-12 lg:p-16">
        <Reveal className="grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <h2 className="title">{leadership.people} people. One counter.</h2>
          <p className="text-lg leading-relaxed text-[#eeddc9]">
            I have led almost eight people so far, including a cross-functional pod of six at RBL Bank. This is what changed for the team and for the people it served.
          </p>
        </Reveal>
        <dl className="mt-10 grid gap-8 border-t border-white/25 pt-8 md:grid-cols-3 md:gap-10">
          {leadership.lines.map((line) => (
            <Reveal key={line.label}>
              <dt className="font-semibold">{line.label}</dt>
              <dd className="mt-2">
                <span className="flex flex-wrap items-baseline gap-x-3 font-serif leading-none">
                  <span className="text-2xl text-[#d9b9a4]">{line.from}</span>
                  <span className="text-xl" aria-label="to">→</span>
                  <span className="text-5xl text-lamp">{line.to}</span>
                </span>
                <span className="mt-4 block leading-relaxed text-[#eeddc9]">{line.how}</span>
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </div>
  </section>
);

export default Leadership;
