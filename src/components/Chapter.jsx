import Reveal from "./Reveal";

// A chapter divider. Each one answers a recruiter's question in one line.
const Chapter = ({ id, n, title, answer }) => (
  <section id={id} aria-label={title} className="mx-auto max-w-page scroll-mt-20 px-6 pt-12 sm:px-10">
    <Reveal className="chapter relative grid gap-4 pt-6 md:grid-cols-[auto_1fr] md:items-baseline md:gap-10">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Chapter {n}</p>
      <div>
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          {title.split(" ").map((word, i) => (
            <span key={i}>
              <span className="chapter-word">
                <span style={{ "--d": `${250 + i * 80}ms` }}>{word}</span>
              </span>{" "}
            </span>
          ))}
        </h2>
        <p className="mt-2 max-w-2xl text-lg text-muted">{answer}</p>
      </div>
    </Reveal>
  </section>
);

export default Chapter;
