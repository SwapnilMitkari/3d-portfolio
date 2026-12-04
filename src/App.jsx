import Backdrop from "./components/Backdrop";
import Cursor from "./components/Cursor";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import CaseFiles from "./components/CaseFiles";
import Payments from "./components/Payments";
import Archive from "./components/Archive";
import Path from "./components/Path";
import Habits from "./components/Habits";
import Playground from "./components/Playground";
import Numbers from "./components/Numbers";
import Beyond from "./components/Beyond";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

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
        <CaseFiles />
        <Payments />
        <Archive />
        <Path />
        <Habits />
        <Playground />
        <Numbers />
        <Beyond />
        <Contact />
      </main>
      <Footer />
    </>
  );
};

export default App;
