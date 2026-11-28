import ExperimentScene from "./ExperimentScene";
import Reveal from "./Reveal";
import { experiments } from "../data/experiments";

const Playground = () => {
  return (
    <section id="playground" className="section">
      <Reveal className="grid gap-6 md:grid-cols-2 md:items-end">
        <div>
          <p className="eyebrow">On the side</p>
          <h2 className="title">
            The <em>playground.</em>
          </h2>
        </div>
        <p className="text-lg text-muted md:max-w-md md:justify-self-end">
          Concept motion for apps I use every day. Speculative practice, not affiliated with any of these brands.
        </p>
      </Reveal>

      <div className="-mx-6 mt-14 flex snap-x gap-6 overflow-x-auto px-6 pb-6 sm:-mx-10 sm:px-10">
        {experiments.map((experiment) => (
          <figure key={experiment.brand} className="w-56 shrink-0 snap-start">
            <div className="flex justify-center rounded-3xl bg-surface p-6 ring-1 ring-line">
              <div className="phone">
                <ExperimentScene scene={experiment.scene} />
              </div>
            </div>
            <figcaption className="mt-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Concept for {experiment.brand}</p>
              <p className="mt-1 font-semibold">{experiment.title}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};

export default Playground;
