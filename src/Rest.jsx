import { Fragment, useEffect, useState } from "react";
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
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Recommendations from "./components/Recommendations";
import StoryMode, { isPhone } from "./components/StoryMode";

// Everything below the first screen, one section at a time, top to bottom. Each is drawn in a quiet moment,
// so the page answers taps and scrolls while it fills in (it takes well under a second).
// Laptop-only sections stay hidden on phones, where StoryMode plays them, but still open their pop-ups.
// So phones skip drawing them until the visitor first touches or scrolls.
const laptop = (node) => <div className="max-sm:hidden">{node}</div>;
const sections = [
  <StoryMode key="stories" />,
  laptop(<Snapshot />),
  laptop(<Chapter id="can-do" n="02" title="What I can do" answer="I understand payments end to end, from the tap to the bank ledger, and I design products people trust." />),
  laptop(<Payments />),
  <BreakPayment key="break" />,
  laptop(<Playground />),
  laptop(<Chapter id="done" n="03" title="What I've done" answer="Five products built from customer pain, the numbers they moved, and six years from trainee to AVP." />),
  laptop(<CaseFiles />),
  laptop(<Numbers />),
  laptop(<Path />),
  laptop(<Archive />),
  laptop(<Chapter id="person" n="04" title="How I am as a person" answer="How I work with people and problems, and the numbers each habit moved." />),
  laptop(<Habits />),
  <Recommendations key="people" />,
  <Contact key="contact" />,
];

const hiddenOnPhones = (section) => section.type === "div";

const Rest = () => {
  const [touched, setTouched] = useState(() => !isPhone());
  useEffect(() => {
    if (touched) return undefined;
    const wake = () => setTouched(true);
    const kinds = ["scroll", "pointerdown", "keydown", "stories:open"];
    kinds.forEach((k) => window.addEventListener(k, wake, { passive: true }));
    return () => kinds.forEach((k) => window.removeEventListener(k, wake));
  }, [touched]);

  // Arriving at an #anchor, or part-way down after a reload, needs the full page at once.
  const [count, setCount] = useState(() => (window.location.hash || window.scrollY > 0 ? sections.length : 1));
  const done = count >= sections.length;

  useEffect(() => {
    if (done) return undefined;
    const next = () => setCount((n) => n + 1);
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(next, 30);
      return () => clearTimeout(timer);
    }
    const id = requestIdleCallback(next, { timeout: 200 });
    return () => cancelIdleCallback(id);
  }, [count, done]);

  // Any link, tour or shortcut to a section that isn't drawn yet finishes the page first.
  useEffect(() => {
    if (done) return undefined;
    const all = () => setCount(sections.length);
    window.addEventListener("click", all, { capture: true, once: true });
    return () => window.removeEventListener("click", all, { capture: true });
  }, [done]);

  return (
    <>
      {sections.slice(0, count).map((section, i) => (
        <Fragment key={i}>{touched || !hiddenOnPhones(section) ? section : null}</Fragment>
      ))}
      {!done && <div className="h-[400vh]" />}
    </>
  );
};

export { Footer };
export default Rest;
