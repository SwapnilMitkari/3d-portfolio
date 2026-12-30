import Reveal from "./Reveal";
import { archive } from "../data/content";

const linked = archive.filter((a) => a.href);
const plain = archive.filter((a) => !a.href);

const Archive = () => (
  <section id="archive" className="section !pt-0">
    <Reveal className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
      <div>
        <h2 className="font-serif text-4xl leading-tight sm:text-5xl">Smaller entries.</h2>
        <p className="mt-3 max-w-md text-lg leading-relaxed text-muted">Side projects, coursework and other work from the bank. The underlined ones open the actual file.</p>
      </div>
      <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
        <ul className="divide-y divide-line border-y border-line">
          {linked.map((a) => (
            <li key={a.label}>
              <a href={a.href} target="_blank" rel="noopener noreferrer" className="block py-3 font-semibold underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                {a.label}
              </a>
            </li>
          ))}
        </ul>
        <ul className="divide-y divide-line border-y border-line">
          {plain.map((a) => (
            <li key={a.label} className="py-3 leading-snug">
              {a.label}
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  </section>
);

export default Archive;
