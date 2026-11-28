import { profile } from "../data";

const About = () => {
  return (
    <section id="about" className="section">
      <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-end">
        <div>
          <p className="font-display text-7xl leading-none sm:text-8xl">I AM</p>
          <p className="-mt-2 font-script text-5xl text-accent sm:text-6xl">{profile.name.split(" ")[0]}</p>
        </div>
        <p className="text-lg leading-relaxed text-muted">{profile.about}</p>
      </div>
    </section>
  );
};

export default About;
