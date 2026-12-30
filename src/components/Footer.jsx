import { profile, toolkit } from "../data/content";

const Footer = () => (
  <footer className="bg-ink text-[#efe4d2]">
    <div className="mx-auto max-w-[78rem] px-6 pb-28 pt-14 sm:px-10 sm:pb-14">
      <div className="grid gap-8 md:grid-cols-3">
        {[
          ["Business", toolkit.business],
          ["Technical", toolkit.technical],
          ["Certified", toolkit.certifications],
        ].map(([label, list]) => (
          <div key={label}>
            <h2 className="font-serif text-xl">{label}</h2>
            <p className="mt-2 leading-relaxed">{list.join(", ")}</p>
          </div>
        ))}
      </div>
      <p className="mt-10 max-w-3xl border-t border-white/20 pt-6 text-sm leading-relaxed">
        The stall, the soundbox and every picture of them were modelled and rendered for this site, not photographed. Company names and logos belong to their owners and only identify the products discussed.
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-sm">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <p className="flex gap-6 font-semibold">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="py-2 hover:text-lamp">
            GitHub
          </a>
          <a href="#home" className="py-2 hover:text-lamp">
            Back to the counter
          </a>
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
