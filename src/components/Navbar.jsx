import { navLinks, profile } from "../data/content";

const Navbar = () => (
  <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
    <div className="mx-auto flex h-[4.2rem] max-w-[78rem] items-center justify-between gap-4 px-6 sm:px-10">
      <a href="#home" className="whitespace-nowrap py-2 font-serif text-[1.3rem] leading-none min-[360px]:text-2xl">
        {profile.name}
      </a>
      <nav aria-label="Sections" className="flex items-center gap-7 text-[15px] font-semibold">
        {navLinks.map((link) => (
          <a key={link.href} href={link.href} className="hidden py-2 decoration-accent decoration-2 underline-offset-8 hover:underline md:inline">
            {link.label}
          </a>
        ))}
        <a href="#contact" className="btn-dark whitespace-nowrap !bg-accent hover:!bg-ink">
          Say hello
        </a>
      </nav>
    </div>
  </header>
);

export default Navbar;
