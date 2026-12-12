import Backdrop from "./components/Backdrop";
import Cursor from "./components/Cursor";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Snapshot from "./components/Snapshot";
import Chapter from "./components/Chapter";
import CaseFiles from "./components/CaseFiles";
import Payments from "./components/Payments";
import BreakPayment from "./components/BreakPayment";
import Archive from "./components/Archive";
import Path from "./components/Path";
import Habits from "./components/Habits";
import Playground from "./components/Playground";
import Numbers from "./components/Numbers";
import Beyond from "./components/Beyond";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import AskMini from "./components/AskMini";
import QuickView from "./components/QuickView";
import Recommendations from "./components/Recommendations";
import StoryMode from "./components/StoryMode";

const App = () => {
  return (
    <>
      <a href="#work" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Backdrop />
      <Cursor />
      <Navbar />
      <main>
        <Hero />
        {/* Phones: these chapters play as stories instead of one long scroll. */}
        <StoryMode />
        <div className="max-sm:hidden">
          <Snapshot />
          <Chapter id="can-do" n="02" title="What I can do" answer="I understand payments end to end, from the tap to the bank ledger, and I design products people trust." />
          <Payments />
        </div>
        <BreakPayment />
        <div className="max-sm:hidden">
          <Playground />
          <Chapter id="done" n="03" title="What I've done" answer="Five products built from customer pain, the numbers they moved, and six years from trainee to AVP." />
          <CaseFiles />
          <Numbers />
          <Path />
          <Archive />
          <Chapter id="person" n="04" title="How I am as a person" answer="How I work with people and problems, and who I am when I'm off the clock." />
          <Habits />
          <Beyond />
        </div>
        <Recommendations />
        <Contact />
      </main>
      <Footer />
      <AskMini />
      <QuickView />
    </>
  );
};

export default App;
