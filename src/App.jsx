import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Work from "./components/Work";
import Experiments from "./components/Experiments";
import Growth from "./components/Growth";
import Skills from "./components/Skills";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

const App = () => {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Experience />
        <Work />
        <Experiments />
        <Growth />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
};

export default App;
