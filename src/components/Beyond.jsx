import Avatar from "./Avatar";
import Reveal from "./Reveal";
import PhoneStack from "./PhoneStack";
import { beyond, poems, profile } from "../data/content";

const Card = ({ label, title, children, className = "" }) => (
  <div className={`h-full rounded-3xl border border-line bg-surface p-7 ${className}`}>
    <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">{label}</p>
    <h4 className="mt-3 font-serif text-4xl italic">{title}</h4>
    <div className="mt-3 leading-relaxed text-muted">{children}</div>
  </div>
);

// A horseshoe, drawn simply.
const Horseshoe = () => (
  <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0" aria-hidden="true">
    <path d="M14 52 L14 30 A18 18 0 0 1 50 30 L50 52" fill="none" stroke="#e1262d" strokeWidth="8" strokeLinecap="round" />
    {[[14, 36], [14, 46], [50, 36], [50, 46], [22, 18], [42, 18]].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#fff" />
    ))}
  </svg>
);

const Beyond = () => {
  return (
    <section id="beyond" className="section">
      <Reveal>
        <p className="eyebrow">Off the clock</p>
        <h3 className="title">
          Beyond the <em>desk.</em>
        </h3>
      </Reveal>

      <PhoneStack
        label="Beyond the desk"
        preview={2}
        className="mt-10"
        grid="sm:grid sm:grid-cols-2 sm:gap-5 md:grid-cols-3"
        spans={["md:row-span-2", "", "", "", "", "sm:col-span-2 md:col-span-3"]}
      >
        <div className="relative flex h-full min-h-[360px] sm:min-h-[420px] flex-col justify-between overflow-hidden rounded-3xl bg-accent-soft p-7 md:row-span-2">
          <div
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{ backgroundImage: "radial-gradient(rgba(225,38,45,0.25) 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }}
            aria-hidden="true"
          />
          <p className="relative font-mono text-xs uppercase tracking-[0.18em] text-accent">Mini me</p>
          <div className="avatar-bob relative flex justify-center">
            <Avatar className="h-auto w-full max-w-[18rem]" />
          </div>
          <div className="relative">
            <p className="font-serif text-3xl italic">Hello, I'm {profile.firstName}.</p>
            <p className="text-sm text-muted">Product manager, poet, rider, cook.</p>
          </div>
        </div>

        <Card label="Equestrian" title={beyond.rider.title}>
          <div className="flex items-start gap-4">
            <Horseshoe />
            <p>{beyond.rider.body}</p>
          </div>
        </Card>

        <Card label="Words" title={beyond.poet.title}>
          <p>{beyond.poet.body}</p>
          <p className="mt-4 text-sm font-medium text-ink">{beyond.poet.audioTitle}</p>
          <audio controls preload="none" className="mt-2 w-full">
            <source src={beyond.poet.audio} type="audio/mpeg" />
          </audio>
          {poems.map((poem) => (
            <blockquote key={poem.title} className="mt-5 whitespace-pre-line border-l-2 border-accent pl-4 font-serif text-xl italic text-ink">
              {poem.body}
            </blockquote>
          ))}
        </Card>

        <Card label="Kitchen" title={beyond.cook.title}>
          <p>{beyond.cook.body}</p>
        </Card>

        <Card label="Stage" title={beyond.speaker.title}>
          <p>{beyond.speaker.body}</p>
        </Card>

        <Card label="Giving back" title={beyond.volunteer.title}>
          <p>{beyond.volunteer.body}</p>
        </Card>
      </PhoneStack>
    </section>
  );
};

export default Beyond;
