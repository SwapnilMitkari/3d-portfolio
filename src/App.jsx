import { Suspense, lazy, useEffect } from "react";
import Backdrop from "./components/Backdrop";
import Cursor from "./components/Cursor";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import AskMini from "./components/AskMini";
import QuickView from "./components/QuickView";

// The first screen comes in the first download. The rest is asked for straight away but drawn after it.
const loadRest = import("./Rest.jsx");
const Rest = lazy(() => loadRest);
const Footer = lazy(() => loadRest.then((m) => ({ default: m.Footer })));

// Arriving straight at an #anchor: the section only exists once the rest has been drawn.
const Arrive = () => {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);
  return null;
};

const App = () => {
  return (
    <>
      <a href="#more" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Backdrop />
      <Cursor />
      <Navbar />
      <main>
        <Hero />
        <div id="more" className="scroll-mt-20" />
        <Suspense fallback={<div className="h-[400vh]" />}>
          <Rest />
          <Arrive />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
      <AskMini />
      <QuickView />
    </>
  );
};

export default App;
