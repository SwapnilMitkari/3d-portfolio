import Reveal from "./Reveal";
import { numbers } from "../data/content";

const Numbers = () => {
  return (
    <section id="numbers" className="section">
      <Reveal className="grid gap-6 md:grid-cols-2 md:items-end">
        <div>
          <p className="eyebrow">The receipts</p>
          <h2 className="title">
            At <em>scale.</em>
          </h2>
        </div>
        <p className="text-lg text-muted md:max-w-md md:justify-self-end">The size of the products I worked on, and what they moved.</p>
      </Reveal>

      <div className="mt-14 grid gap-5 md:grid-cols-4">
        <Reveal className="flex flex-col justify-end rounded-3xl bg-ink p-8 text-white md:col-span-2 md:row-span-2">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/50">Business impact · RBL Bank</p>
          <p className="mt-20 text-7xl font-semibold tracking-tight sm:text-8xl">
            <span className="text-accent">₹</span>
            {numbers.hero.value.replace("₹", "")}
          </p>
          <p className="mt-4 max-w-sm text-white/70">{numbers.hero.label}</p>
        </Reveal>

        {numbers.tiles.map((tile, index) => (
          <Reveal key={tile.label} delay={index * 80} className="rounded-3xl border border-line bg-surface p-6">
            <p className="text-4xl font-semibold tracking-tight">{tile.value}</p>
            <p className="mt-2 text-sm text-muted">{tile.label}</p>
          </Reveal>
        ))}

        <Reveal className="rounded-3xl bg-accent p-7 text-white md:col-span-4">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/70">Recognition</p>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {numbers.recognition.map((item) => (
              <div key={item.title}>
                <p className="text-2xl font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-white/80">{item.note}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Numbers;
