import { useEffect, useRef, useState } from "react";

import { announce, isMuted, receipt, setMuted } from "../lib/stall";
import { track } from "../track";
import { tills } from "../data/content";

// The counter. The visitor pays an amount, the soundbox lights up and says it out loud,
// and each amount turns out to be a number from the work. The scene's layout and first image
// live in index.html so they paint before this file loads.

const STATES = ["lit", "green", "red"];

// The lit versions of the scene, stacked over the idle one. Loaded once the page is quiet.
const Lights = ({ tod, on }) =>
  STATES.map((state) => (
    <picture key={state} aria-hidden="true">
      <source media="(max-width: 1023px)" type="image/avif" srcSet={`/stall/m-${tod}-${state}.avif`} />
      <source media="(max-width: 1023px)" type="image/webp" srcSet={`/stall/m-${tod}-${state}.webp`} />
      <source type="image/avif" srcSet={`/stall/${tod}-${state}.avif`} />
      <img src={`/stall/${tod}-${state}.webp`} alt="" width="1600" height="900" fetchpriority="low" decoding="async" className={`scene-light ${on === state ? "is-on" : ""}`} />
    </picture>
  ));

const Hero = () => {
  const tod = document.documentElement.dataset.tod || "day";
  const [paid, setPaid] = useState(null);
  const [flash, setFlash] = useState(0);
  const [lights, setLights] = useState(false);
  const [quiet, setQuiet] = useState(isMuted());
  const sceneRef = useRef(null);
  const till = paid === null ? null : tills[paid];

  useEffect(() => {
    const start = () => (window.requestIdleCallback || ((f) => setTimeout(f, 400)))(() => setLights(true));
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  // A few pixels of depth as the pointer moves. Mouse only, and never with reduced motion.
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    if (!fine.matches) return undefined;
    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (window.scrollY > window.innerHeight || !sceneRef.current) return;
        const x = (e.clientX / window.innerWidth - 0.5) * -14;
        const y = (e.clientY / window.innerHeight - 0.5) * -8;
        sceneRef.current.style.transform = `scale(1.02) translate(${x}px, ${y}px)`;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const pay = (i) => {
    const t = tills[i];
    setLights(true);
    setPaid(i);
    setFlash((n) => n + 1);
    announce({ say: t.say, audio: t.audio, failed: t.state === "red" });
    receipt.add(t.title.replace(/\.$/, ""), `₹${t.amount}`);
    track("Counter paid", { amount: t.amount });
  };

  return (
    <section id="home" className="hero" aria-label="Introduction">
      <div className="hero-copy">
        <h1>I make payments go through.</h1>
        <p className="hero-sub">I'm Swapnil Mitkari, a payments product manager. Six years at RBL Bank, from trainee to AVP. Now at Masters' Union.</p>
      </div>

      <div className="stall">
        <div ref={sceneRef} className="scene">
          {lights && <Lights tod={tod} on={till?.state} />}
          <button type="button" onClick={() => pay(paid === null ? 0 : (paid + 1) % tills.length)} className="scene-box" aria-label={till ? "Pay the next amount" : "Pay 20 rupees at the soundbox"} />
          <span className={`scene-screen ${till ? `is-${till.state}` : ""}`} aria-hidden="true">
            <span key={flash} className={till ? "screen-in" : ""}>
              {till ? `₹${till.amount}` : "PAY ₹20"}
            </span>
          </span>
        </div>
      </div>

      <div className="hero-pay">
        <p id="till-label" className="text-[15px] font-semibold lg:mt-7 sm:text-base">
          Pay an amount. Each one is a number from my work.
        </p>
        <div className="mt-3 flex max-w-xl flex-wrap gap-2" role="group" aria-labelledby="till-label">
          {tills.map((t, i) => (
            <button key={t.amount} type="button" onClick={() => pay(i)} aria-pressed={paid === i} className={`till ${paid === i ? "is-paid" : ""}`}>
              ₹{t.amount}
            </button>
          ))}
        </div>

        <div className="mt-4 min-h-[6.75rem] max-w-md sm:min-h-[7rem]" aria-live="polite">
          {till ? (
            <div key={flash} className="caption-in">
              <p className="font-serif text-2xl leading-tight sm:text-[1.75rem]">{till.title}</p>
              <p className="mt-1 leading-snug text-[#f1e8d3]">
                {till.body}{" "}
                {till.href && (
                  <a href={till.href} className="whitespace-nowrap font-semibold text-lamp underline decoration-1 underline-offset-4 hover:text-white">
                    {till.link}
                  </a>
                )}
              </p>
            </div>
          ) : (
            <p className="leading-snug text-[#e4dac4]">The box on the counter answers out loud. Nothing is charged; it&apos;s only a demo.</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] font-semibold">
          <button type="button" onClick={() => window.dispatchEvent(new Event("quick:open"))} className="min-h-[2.75rem] rounded-md bg-[#fbf6e9] px-5 text-ink transition hover:bg-lamp">
            60-second summary
          </button>
          <button
            type="button"
            aria-pressed={!quiet}
            onClick={() => {
              setMuted(!quiet);
              setQuiet(!quiet);
            }}
            className="min-h-[2.75rem] underline decoration-1 underline-offset-4 hover:text-lamp"
          >
            Sound {quiet ? "off" : "on"}
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
