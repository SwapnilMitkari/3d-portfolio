import { useEffect, useState } from "react";

import Avatar from "./Avatar";
import { guide, navLinks, profile } from "../data/content";

// The guide pill follows whichever section is in the middle of the screen.
const useActiveSection = () => {
  const [active, setActive] = useState(guide[0].id);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    guide.forEach(({ id }) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  return guide.find((item) => item.id === active) || guide[0];
};

const Navbar = () => {
  const current = useActiveSection();

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3 sm:px-10">
        <a href="#home" className="text-lg font-semibold tracking-tight">
          {profile.firstName[0]}.{profile.lastName}
        </a>

        <a
          href={`#${current.id}`}
          className="flex min-w-0 items-center gap-3 rounded-full bg-ink py-1.5 pl-1.5 pr-3 text-white shadow-lg sm:min-w-[240px]"
          aria-live="polite"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white">
            <Avatar face className="h-7 w-7" />
          </span>
          <span className="hidden min-w-0 flex-1 leading-tight sm:block">
            <span className="block truncate text-xs font-semibold">{current.title}</span>
            <span className="block truncate text-[11px] text-white/60">{current.note}</span>
          </span>
          <span className="guide-ring h-4 w-4 shrink-0 rounded-full border-2 border-white/20 border-t-accent" aria-hidden="true" />
        </a>

        <nav className="hidden items-center gap-7 text-sm text-muted md:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="transition hover:text-ink">
              {link.label}
            </a>
          ))}
          <a href="#contact" className="btn-dark !py-2">
            Say hello
          </a>
        </nav>

        <a href="#contact" className="btn-dark !px-4 !py-2 md:hidden">
          Hello
        </a>
      </div>
    </header>
  );
};

export default Navbar;
