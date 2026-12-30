import Reveal from "./Reveal";
import { numbers, path } from "../data/content";

// Six years as a bank passbook: one entry per job, the totals carried forward, and the awards as stamps.
const entries = [...path].sort((a, b) => a.since - b.since);
const tilt = ["-rotate-6", "rotate-3", "-rotate-2", "rotate-6"];

const Passbook = () => (
  <section id="passbook" className="section">
    <Reveal>
      <h2 className="title">The passbook.</h2>
      <p className="lede">A startup of my own, then nearly six years at one bank. Read it top to bottom, like any other account.</p>
    </Reveal>

    <Reveal className="passbook mt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-2 border-ink px-5 py-4 sm:px-8">
        <p className="font-serif text-2xl">Swapnil Mitkari</p>
        <p className="font-mono text-sm">Account opened 2017 · Pune</p>
      </div>
      <table className="w-full text-left">
        <caption className="sr-only">Career, oldest first</caption>
        <thead className="hidden text-sm text-muted sm:table-header-group">
          <tr>
            <th scope="col" className="w-[13rem] px-8 py-3 font-semibold">Date</th>
            <th scope="col" className="px-4 py-3 font-semibold">Role</th>
            <th scope="col" className="px-8 py-3 font-semibold">What it added</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e, i) => (
            <tr key={e.role} className="print block border-t border-line px-5 py-4 sm:table-row sm:p-0" style={{ "--i": i }}>
              <td className="block font-mono text-sm sm:table-cell sm:px-8 sm:py-4 sm:align-top sm:leading-7">{e.period}</td>
              <td className="block sm:table-cell sm:w-[34%] sm:px-4 sm:py-4 sm:align-top">
                <span className={`block text-lg font-semibold leading-7 ${e.now ? "text-accent" : ""}`}>{e.role}</span>
                <span className="block text-muted">{e.org}</span>
              </td>
              <td className="mt-1 block leading-relaxed sm:mt-0 sm:table-cell sm:px-8 sm:py-4 sm:align-top">{e.note}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="grid gap-8 border-t-2 border-ink px-5 py-8 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
        <div>
          <p className="font-semibold">Balance carried forward</p>
          <p className="mt-1 font-serif text-6xl leading-none text-accent sm:text-7xl">{numbers.hero.value}</p>
          <p className="mt-3 max-w-md leading-relaxed text-muted">{numbers.hero.label}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6">
          {numbers.tiles.map((t) => (
            <div key={t.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 leading-snug text-muted">{t.label}</dt>
              <dd className="font-serif text-3xl leading-none sm:text-4xl">{t.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ul aria-label="Awards" className="grid gap-6 border-t border-line px-5 pb-10 pt-8 min-[420px]:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {numbers.recognition.map((r, i) => (
          <li key={r.title}>
            <span className={`stamp ${tilt[i % 4]}`}>{r.title}</span>
            <span className="mt-4 block leading-snug text-muted">{r.note}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  </section>
);

export default Passbook;
