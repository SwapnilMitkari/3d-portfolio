import { lazy, Suspense, useEffect, useState } from "react";

import Hero from "./components/Hero";
import Navbar from "./components/Navbar";

// Everything below the first screen loads separately, so the counter is ready first.
const CaseFiles = lazy(() => import("./components/CaseFiles"));
const ThousandPayments = lazy(() => import("./components/ThousandPayments"));
const Leadership = lazy(() => import("./components/Leadership"));
const Film = lazy(() => import("./components/Film"));
const StoryMode = lazy(() => import("./components/StoryMode"));
const Payments = lazy(() => import("./components/Payments"));
const BreakPayment = lazy(() => import("./components/BreakPayment"));
const Playground = lazy(() => import("./components/Playground"));
const Passbook = lazy(() => import("./components/Passbook"));
const Archive = lazy(() => import("./components/Archive"));
const Habits = lazy(() => import("./components/Habits"));
const Recommendations = lazy(() => import("./components/Recommendations"));
const Contact = lazy(() => import("./components/Contact"));
const Footer = lazy(() => import("./components/Footer"));
const AskMini = lazy(() => import("./components/AskMini"));
const QuickView = lazy(() => import("./components/QuickView"));

const App = () => {
  const [rest, setRest] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setRest(true), 60);
    return () => clearTimeout(id);
  }, []);

  return (
    <>
      <a href="#work" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to the work
      </a>
      <Navbar />
      <main>
        <Hero />
        {rest && (
          <Suspense fallback={<div className="min-h-screen" />}>
            <CaseFiles />
            <ThousandPayments />
            <Leadership />
            <Film />
            {/* Phones get the three longest sections as stories they can tap through. */}
            <StoryMode />
            <div className="max-sm:hidden">
              <Payments />
            </div>
            <BreakPayment />
            <div className="max-sm:hidden">
              <Playground />
            </div>
            <Passbook />
            <Archive />
            <div className="max-sm:hidden">
              <Habits />
            </div>
            <Recommendations />
            <Contact />
          </Suspense>
        )}
      </main>
      {rest && (
        <Suspense fallback={null}>
          <Footer />
          <AskMini />
          <QuickView />
        </Suspense>
      )}
    </>
  );
};

export default App;
