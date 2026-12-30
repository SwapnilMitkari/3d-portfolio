import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import Reveal from "./Reveal";
import { receipt } from "../lib/stall";

const StoryPlayer = lazy(() => import("./StoryPlayer"));

const Film = () => {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const play = useCallback(() => {
    setOpen(true);
    receipt.add("The 60-second film", "1:00");
  }, []);

  useEffect(() => {
    window.addEventListener("story:open", play);
    return () => window.removeEventListener("story:open", play);
  }, [play]);

  return (
    <section id="film" className="section !pt-0">
      <Reveal>
        <button type="button" onClick={play} data-track="Film opened" className="group relative block w-full overflow-hidden rounded-3xl bg-ink text-left text-white">
          <picture>
            <source type="image/avif" srcSet="/film/poster.avif" />
            <img src="/film/poster.webp" alt="" width="1280" height="720" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover sm:aspect-[2/1]" />
          </picture>
          <span className="flex flex-col gap-5 bg-ink p-6 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <span>
              <span className="block font-serif text-4xl leading-[1.05] sm:text-6xl">A day at the counter</span>
              <span className="mt-2 block max-w-xl text-lg text-[#f1e8d3]">My work in one minute, from the first ₹20 of the morning to the last light at night.</span>
            </span>
            <span className="inline-flex min-h-[3rem] shrink-0 items-center gap-3 self-start rounded-md bg-accent px-6 font-semibold transition group-hover:bg-lamp group-hover:text-ink sm:self-auto">
              <span aria-hidden="true">▶</span> Watch the film
            </span>
          </span>
        </button>
      </Reveal>
      {open && (
        <Suspense fallback={null}>
          <StoryPlayer onClose={close} />
        </Suspense>
      )}
    </section>
  );
};

export default Film;
