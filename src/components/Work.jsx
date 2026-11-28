import { projects } from "../data";
import ProjectVisual from "./ProjectVisual";
import SectionTitle from "./SectionTitle";

const tints = ["bg-surface", "bg-surface", "bg-surface", "bg-surface", "bg-surface", "bg-surface", "bg-surface"];

const ExternalLink = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent hover:underline">
    {children} →
  </a>
);

const Work = () => {
  return (
    <section id="work" className="section">
      <SectionTitle lead="Selected" accent="work" />
      <p className="mt-4 max-w-2xl text-muted">Shipped product work, research, and a few things I built just because they were fun.</p>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {projects.map((project, index) => (
          <article key={project.name} className={`flex flex-col rounded-none border-2 border-ink shadow-[6px_6px_0_#ff2b3a] p-8 transition hover:-translate-y-1 ${tints[index % tints.length]}`}>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{project.tag}</p>
            <h3 className="mt-4 font-display text-2xl font-semibold leading-snug">{project.name}</h3>
            <p className="mt-4 text-sm leading-relaxed text-ink/75">{project.description}</p>

            {project.visual && <ProjectVisual type={project.visual} />}

            {project.audioUrl && (
              <audio controls className="mt-6 w-full">
                <source src={project.audioUrl} type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            )}

            <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-6 text-sm">
              {project.link && project.link !== "#" && <ExternalLink href={project.link}>{project.linkLabel || "View"}</ExternalLink>}
              {project.secondaryLink && <ExternalLink href={project.secondaryLink}>{project.secondaryLabel}</ExternalLink>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Work;
