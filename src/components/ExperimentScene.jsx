// Looping phone-screen animations for the Playground section.
// Each `scene` key in src/data/experiments.js picks one of these. All motion is CSS (see .xp-* in index.css).

const range = (n) => Array.from({ length: n }, (_, i) => i);

// 7x7 QR-style grid. 1 = filled module.
const qr = "1110111100010110101011001101010001011010111101011";

const StatusBar = ({ dark }) => (
  <div className={`flex items-center justify-between px-4 pb-1 pt-2 text-[8px] font-semibold ${dark ? "text-white" : "text-ink"}`}>
    <span>9:41</span>
    <span className={`h-3 w-12 rounded-full ${dark ? "bg-black" : "bg-ink"}`} />
    <span className="flex gap-0.5">
      {range(3).map((i) => (
        <span key={i} className={`h-1.5 w-1 rounded-sm ${dark ? "bg-white" : "bg-ink"}`} style={{ opacity: 0.4 + i * 0.3 }} />
      ))}
    </span>
  </div>
);

const Tick = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ExperimentScene = ({ scene }) => {
  if (scene === "route")
    return (
      <div className="relative h-full bg-[#1b1b1b]">
        <StatusBar dark />
        <svg viewBox="0 0 146 200" className="absolute inset-x-0 top-6 h-[62%] w-full" aria-hidden="true">
          {[30, 70, 110, 150].map((y) => (
            <line key={y} x1="0" y1={y} x2="146" y2={y} stroke="#333" strokeWidth="6" />
          ))}
          {[25, 75, 120].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="200" stroke="#333" strokeWidth="6" />
          ))}
          <path id="xp-route" d="M25 170 L25 110 L75 110 L75 70 L120 70 L120 30" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="5 4" />
          <circle cx="120" cy="30" r="7" fill="#E1262D" stroke="#fff" strokeWidth="2" />
          <rect x="-6" y="-4" width="12" height="8" rx="2" fill="#fff">
            <animateMotion dur="4s" repeatCount="indefinite" rotate="auto">
              <mpath href="#xp-route" />
            </animateMotion>
          </rect>
        </svg>
        <div className="absolute inset-x-2 bottom-2 rounded-2xl bg-white p-3">
          <p className="text-[11px] font-bold">Arriving in 4 min</p>
          <p className="text-[8px] text-muted">White hatchback · MH 12 4821</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
            <div className="xp-fill h-full rounded-full bg-ink" />
          </div>
        </div>
      </div>
    );

  if (scene === "speed")
    return (
      <div className="relative h-full overflow-hidden bg-[#F9C935]">
        <StatusBar />
        <div className="mx-3 mt-1 space-y-1.5 rounded-xl bg-white/80 p-2 text-[8px] font-semibold">
          {[
            ["Bike", "12 min", "xp-race-a bg-ink"],
            ["Cab", "31 min", "xp-race-b bg-ink/30"],
          ].map(([label, time, bar]) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className="w-6">{label}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                <span className={`block h-full rounded-full ${bar}`} />
              </span>
              <span className="w-8 text-right">{time}</span>
            </div>
          ))}
        </div>
        <div className="relative mx-3 mt-3 h-28 rounded-xl bg-[#3a3a3a]">
          {range(3).map((row) =>
            range(3).map((col) => (
              <span key={`${row}-${col}`} className="absolute h-4 w-7 rounded bg-white/25" style={{ top: 10 + row * 34, left: 8 + col * 40 + (row % 2) * 14 }} />
            ))
          )}
          <span className="xp-bike absolute top-[52px] h-3 w-3 rounded-full bg-[#F9C935] shadow-[0_0_0_3px_rgba(249,201,53,0.35)]" />
          {range(3).map((i) => (
            <span key={i} className="xp-streak absolute h-px w-8 bg-[#F9C935]" style={{ top: 50 + i * 3, "--i": i }} />
          ))}
        </div>
        <div className="absolute inset-x-3 bottom-3 rounded-xl bg-ink py-2 text-center text-[10px] font-bold text-[#F9C935]">Book bike · ₹49</div>
      </div>
    );

  if (scene === "bowl")
    return (
      <div className="relative h-full overflow-hidden bg-white">
        <div className="bg-[#FC8019] pb-2 text-white">
          <StatusBar dark />
          <p className="px-3 text-[11px] font-bold">Build your bowl</p>
        </div>
        <div className="relative mx-auto mt-2 h-24 w-32">
          {["#F4D58D", "#7BC67E", "#E4572E", "#8B5E3C"].map((color, i) => (
            <span key={color} className="xp-drop absolute top-0 h-4 w-4 rounded-full" style={{ background: color, left: `${18 + i * 18}%`, "--i": i }} />
          ))}
          <div className="absolute bottom-0 left-1/2 h-12 w-28 -translate-x-1/2 rounded-b-full border-4 border-ink bg-[#FFE8D6]" />
        </div>
        <ul className="mx-3 mt-2 space-y-1 text-[9px]">
          {[
            ["Brown rice", "₹80"],
            ["Grilled paneer", "₹90"],
            ["Salsa", "₹30"],
            ["Crunchy seeds", "₹49"],
          ].map(([item, price], i) => (
            <li key={item} className="xp-line flex justify-between border-b border-ink/10 pb-1" style={{ "--i": i }}>
              <span>+ {item}</span>
              <span className="font-semibold">{price}</span>
            </li>
          ))}
        </ul>
        <div className="xp-total absolute inset-x-3 bottom-3 flex justify-between rounded-xl bg-[#FC8019] px-3 py-2 text-[10px] font-bold text-white">
          <span>Add to cart</span>
          <span>₹249</span>
        </div>
      </div>
    );

  if (scene === "rating")
    return (
      <div className="relative h-full overflow-hidden bg-white">
        <StatusBar />
        <div className="mx-3 mt-1 h-20 rounded-2xl bg-gradient-to-br from-[#E23744] to-[#9e1b2a] p-2 text-white">
          <p className="text-[8px] opacity-80">Trending near you</p>
          <p className="mt-6 text-[11px] font-bold">Butter Chicken Bowl</p>
        </div>
        <div className="mt-3 flex justify-center gap-1 text-xl">
          {range(5).map((i) => (
            <span key={i} className="xp-star" style={{ "--i": i }}>
              ★
            </span>
          ))}
        </div>
        <p className="text-center text-[9px] text-muted">4.6 · 2,140 ratings</p>
        {[
          ["Great flavour", "left-3 bottom-16"],
          ["Arrived hot", "right-3 bottom-9"],
          ["Ordering again", "left-6 bottom-3"],
        ].map(([text, spot], i) => (
          <span key={text} className={`xp-float absolute rounded-full bg-[#FCE1E4] px-2.5 py-1 text-[9px] font-semibold text-[#9e1b2a] ${spot}`} style={{ "--i": i }}>
            {text}
          </span>
        ))}
      </div>
    );

  if (scene === "countdown")
    return (
      <div className="relative h-full overflow-hidden bg-white">
        <div className="bg-[#F8CB46] pb-2">
          <StatusBar />
          <p className="px-3 text-[11px] font-bold">Arriving in 10 minutes</p>
        </div>
        <div className="relative mx-auto mt-3 h-24 w-24">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#E0F2DF" strokeWidth="9" />
            <circle cx="50" cy="50" r="42" fill="none" stroke="#0C831F" strokeWidth="9" strokeLinecap="round" strokeDasharray="264" className="xp-ring" />
          </svg>
          <span className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold leading-none">8:42</span>
            <span className="text-[8px] text-muted">min left</span>
          </span>
        </div>
        <div className="mt-3 flex justify-center gap-1.5">
          {["🥛", "🍞", "🍌", "🥚"].map((item, i) => (
            <span key={item} className="xp-pop flex h-7 w-7 items-center justify-center rounded-lg bg-[#E0F2DF] text-sm" style={{ "--i": i }}>
              {item}
            </span>
          ))}
        </div>
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between text-[8px] font-semibold">
          {["Packed", "On the way", "Here"].map((step, i) => (
            <span key={step} className="flex flex-col items-center gap-1">
              <span className={`h-2.5 w-2.5 rounded-full ${i < 2 ? "bg-[#0C831F]" : "xp-blink bg-[#0C831F]/30"}`} />
              {step}
            </span>
          ))}
        </div>
      </div>
    );

  if (scene === "qr")
    return (
      <div className="relative h-full overflow-hidden bg-[#002E6E]">
        <StatusBar dark />
        <p className="px-3 text-[10px] font-bold text-white">Scan any QR</p>
        <div className="relative mx-auto mt-4 w-fit rounded-xl bg-white p-2.5">
          <div className="grid grid-cols-7 gap-[2px]">
            {qr.split("").map((cell, i) => (
              <span key={i} className={`h-[11px] w-[11px] rounded-[2px] ${cell === "1" ? "bg-ink" : ""}`} />
            ))}
          </div>
          <span className="xp-scan absolute inset-x-1 h-0.5 rounded bg-[#00BAF2] shadow-[0_0_8px_2px_rgba(0,186,242,0.7)]" />
        </div>
        <p className="mt-3 text-center text-[9px] text-white/70">Chaiwala · Pune</p>
        <div className="xp-paid absolute inset-0 flex flex-col items-center justify-center bg-[#00BAF2]">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#00BAF2]">
            <Tick className="h-8 w-8" />
          </span>
          <p className="mt-3 text-lg font-bold text-white">₹480 paid</p>
          <p className="text-[9px] text-white/80">to Chaiwala · just now</p>
        </div>
      </div>
    );

  if (scene === "checkout")
    return (
      <div className="relative h-full overflow-hidden bg-[#F2F5FB]">
        <div className="bg-[#072654] pb-3 text-white">
          <StatusBar dark />
          <p className="px-3 text-[8px] opacity-70">Paying Bluestone Coffee</p>
          <p className="px-3 text-lg font-bold">₹480</p>
        </div>
        <div className="mx-3 mt-3 space-y-1.5">
          {[
            ["UPI · your usual", true],
            ["Card •••• 4821", false],
            ["Netbanking", false],
          ].map(([method, pick]) => (
            <div key={method} className={`flex items-center justify-between rounded-xl border-2 bg-white px-2.5 py-2 text-[9px] font-semibold ${pick ? "xp-select" : "border-transparent"}`}>
              {method}
              <span className={`h-2.5 w-2.5 rounded-full border-2 ${pick ? "xp-radio border-[#3395FF]" : "border-ink/20"}`} />
            </div>
          ))}
        </div>
        <div className="xp-pay absolute inset-x-3 bottom-3 rounded-xl py-2.5 text-center text-[10px] font-bold text-white">Pay ₹480</div>
        <div className="xp-done absolute inset-0 flex flex-col items-center justify-center bg-[#072654] text-white">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#3395FF]">
            <Tick className="h-7 w-7" />
          </span>
          <p className="mt-3 text-sm font-bold">Paid in one tap</p>
        </div>
      </div>
    );

  if (scene === "retry")
    return (
      <div className="relative h-full overflow-hidden bg-white">
        <StatusBar />
        <p className="px-3 text-[10px] font-bold">Order #4821 · ₹480</p>
        <div className="relative mx-3 mt-4 h-24">
          <div className="xp-state-a absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <span className="text-2xl font-bold">!</span>
            <span className="text-[10px] font-bold">Bank didn't respond</span>
          </div>
          <div className="xp-state-b absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <span className="xp-spin h-6 w-6 rounded-full border-[3px] border-amber-200 border-t-amber-600" />
            <span className="mt-2 text-[10px] font-bold">Retrying on a backup route</span>
          </div>
          <div className="xp-state-c absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-[#EEF5D6] text-[#4d6b00]">
            <Tick className="h-7 w-7" />
            <span className="text-[10px] font-bold">Payment successful</span>
          </div>
        </div>
        <ol className="mx-4 mt-4 space-y-2 text-[9px]">
          {["Attempt 1 timed out", "Switched route", "Confirmed by bank"].map((step, i) => (
            <li key={step} className="xp-line flex items-center gap-2" style={{ "--i": i }}>
              <span className={`h-2 w-2 rounded-full ${i === 0 ? "bg-red-500" : i === 1 ? "bg-amber-500" : "bg-[#7DA60A]"}`} />
              {step}
            </li>
          ))}
        </ol>
        <p className="absolute inset-x-3 bottom-3 text-center text-[8px] text-muted">Your money is safe. No double charge.</p>
      </div>
    );

  return null;
};

export default ExperimentScene;
