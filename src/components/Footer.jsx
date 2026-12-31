import { profile, toolkit } from "../data/content";

const Footer = () => {
  return (
    <footer className="mx-auto max-w-page px-6 pb-28 sm:px-10 sm:pb-10">
      <p className="text-[19vw] font-semibold leading-none tracking-tighter sm:text-[10rem] lg:text-[12rem]">
        {profile.firstName[0]}.<em className="font-serif font-normal text-accent">{profile.lastName}</em>
      </p>
      <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted">
        <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-xs text-accent2">● Now</span>
        PGP in Technology & Business Management at Masters' Union.
      </p>

      <div className="mt-12 grid gap-8 border-t border-line pt-8 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Business</p>
          <p className="mt-2 leading-relaxed">{toolkit.business.join(" · ")}</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Technical</p>
          <p className="mt-2 leading-relaxed">{toolkit.technical.join(" · ")}</p>
          <p className="mt-2 text-muted">Certified: {toolkit.certifications.join(" · ")}</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Colour</p>
          <p className="mt-2 flex items-center gap-1.5">
            {["bg-ink", "bg-accent", "bg-accent-soft", "bg-paper ring-1 ring-line"].map((swatch) => (
              <span key={swatch} className={`h-4 w-4 rounded-full ${swatch}`} />
            ))}
          </p>
          <p className="mt-2 text-muted">Black for words, red for what matters.</p>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Made with</p>
          <p className="mt-2 leading-relaxed text-muted">Designed and built by me in React and Tailwind. The 60-second film stars my pixel-art alter ego.</p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <p className="w-full max-w-xl sm:order-last">
          All logos and trademarks belong to their respective companies. They are used only to identify the products discussed and do not imply affiliation or endorsement.
        </p>
        <span className="flex gap-5">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="inline-block py-2 hover:text-ink">
            GitHub ↗
          </a>
          <a href="#home" className="inline-block py-2 hover:text-ink">
            Back to top ↑
          </a>
        </span>
      </div>
    </footer>
  );
};

export default Footer;
