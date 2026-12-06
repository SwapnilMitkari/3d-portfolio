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
  // Uber: a photo of the exact gate, and the car heading to where riders really meet.
  if (scene === "gate")
    return (
      <div className="relative h-full overflow-hidden bg-[#1b1b1b]">
        <StatusBar dark />
        <svg viewBox="0 0 146 150" className="absolute inset-x-0 top-6 h-[48%] w-full" aria-hidden="true">
          <rect x="28" y="28" width="90" height="80" rx="6" fill="#2b2b2b" stroke="#444" strokeWidth="2" />
          <text x="73" y="72" textAnchor="middle" fontSize="8" fill="#777">Tech Park</text>
          {[
            [73, 28, "1"],
            [118, 68, "2"],
            [73, 108, "3"],
            [28, 68, "4"],
          ].map(([x, y, n]) => (
            <g key={n}>
              <circle cx={x} cy={y} r={n === "3" ? 7 : 5} fill={n === "3" ? "#E1262D" : "#555"} className={n === "3" ? "xp-blink" : ""} />
              <text x={x} y={y + 2.5} textAnchor="middle" fontSize="6" fontWeight="700" fill="#fff">
                {n}
              </text>
            </g>
          ))}
          <path id="xp-gate-route" d="M140 140 L140 128 L73 128 L73 116" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="-5" y="-3.5" width="10" height="7" rx="2" fill="#fff">
            <animateMotion dur="4s" repeatCount="indefinite" rotate="auto">
              <mpath href="#xp-gate-route" />
            </animateMotion>
          </rect>
        </svg>
        <div className="xp-at1 absolute inset-x-2 bottom-2 rounded-2xl bg-white p-2.5">
          <div className="flex gap-2">
            <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-gradient-to-b from-[#9cc3e6] to-[#d9d9d9]">
              <span className="absolute bottom-0 left-1 h-8 w-1.5 bg-ink/70" />
              <span className="absolute bottom-0 right-1 h-8 w-1.5 bg-ink/70" />
              <span className="absolute left-1 right-1 top-2 rounded-sm bg-[#E1262D] py-0.5 text-center text-[6px] font-bold text-white">GATE 3</span>
              <span className="absolute bottom-0 left-3 right-3 h-3 bg-ink/40" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold leading-tight">Meet at Gate 3</p>
              <p className="text-[7.5px] leading-tight text-muted">Photo from riders · last week</p>
              <p className="xp-at2 mt-1 text-[8px] font-semibold text-[#E1262D]">
                73% of riders meet here
              </p>
            </div>
          </div>
          <p className="mt-1.5 text-[8px] text-muted">Driver is heading to the same gate</p>
        </div>
      </div>
    );

  // Rapido: rain mode, with a spare raincoat, an honest ETA and a fair way out.
  if (scene === "rain")
    return (
      <div className="relative h-full overflow-hidden bg-[#2f3a45]">
        {range(14).map((i) => (
          <span key={i} className="xp-rain absolute top-0 h-5 w-px bg-white/40" style={{ left: `${(i * 37) % 100}%`, "--i": i }} />
        ))}
        <StatusBar dark />
        <div className="mx-3 mt-1 flex items-center gap-1.5 rounded-xl bg-[#F9C935] px-2.5 py-1.5 text-[9px] font-bold text-ink">🌧 It's raining · Rain mode on</div>
        <div className="mx-3 mt-2 space-y-1.5">
          <div className="xp-at1 flex items-center justify-between rounded-xl bg-white px-2.5 py-2 text-[9px]">
            <span className="font-semibold">Captain Ravi · Bike</span>
            <span className="rounded-full bg-[#FDF3CF] px-1.5 py-0.5 text-[7.5px] font-bold">☂ spare raincoat</span>
          </div>
          <div className="xp-at2 flex items-center justify-between rounded-xl bg-white px-2.5 py-2 text-[9px]">
            <span className="font-semibold">Arrives in 9 min</span>
            <span className="text-[7.5px] text-muted">+3 min for rain</span>
          </div>
        </div>
        <div className="absolute inset-x-3 bottom-3 space-y-1.5">
          <div className="rounded-xl bg-ink py-2 text-center text-[10px] font-bold text-[#F9C935]">Book bike · ₹49</div>
          <div className="xp-at3 rounded-xl border border-white/40 py-1.5 text-center text-[9px] font-semibold text-white">
            Stay dry: switch to auto · ₹89 max
          </div>
        </div>
      </div>
    );

  // Swiggy: spice level as diners actually experienced it.
  if (scene === "spice")
    return (
      <div className="relative h-full overflow-hidden bg-white">
        <div className="bg-[#FC8019] pb-2 text-white">
          <StatusBar dark />
          <p className="px-3 text-[11px] font-bold">Paneer Tikka Masala</p>
        </div>
        <p className="mx-3 mt-3 text-[8px] font-semibold uppercase tracking-wider text-muted">How spicy it really is</p>
        <div className="mx-3 mt-1.5 flex gap-1 text-base">
          {range(5).map((i) => (
            <span key={i} className="xp-heat" style={{ "--i": i }}>
              🌶
            </span>
          ))}
        </div>
        <div className="xp-at2 mx-3 mt-2 rounded-xl bg-[#FFE8D6] p-2 text-[8.5px] leading-snug text-[#8a3d00]">
          <b>Too spicy for 38%</b> of people who chose Medium
        </div>
        <div className="mx-3 mt-2.5 grid grid-cols-3 gap-1 text-[8.5px] font-semibold">
          {["Mild", "Medium", "Hot"].map((level) => (
            <span key={level} className={`rounded-lg border py-1.5 text-center ${level === "Mild" ? "xp-pick-a" : level === "Medium" ? "xp-pick-b" : "border-ink/10"}`}>
              {level}
            </span>
          ))}
        </div>
        <p className="xp-at4 mx-3 mt-1.5 text-[7.5px] text-muted">
          Most people like you were happy with Mild
        </p>
        <div className="absolute inset-x-3 bottom-3 flex justify-between rounded-xl bg-[#FC8019] px-3 py-2 text-[10px] font-bold text-white">
          <span>Add · Mild</span>
          <span>₹289</span>
        </div>
      </div>
    );

  // Zomato: how many people a portion really feeds, voted by diners.
  if (scene === "portion")
    return (
      <div className="relative h-full overflow-hidden bg-white">
        <StatusBar />
        <p className="px-3 text-[11px] font-bold">Chicken Biryani · Full</p>
        <div className="relative mx-auto mt-2 h-20 w-20 rounded-full border-[5px] border-[#f1f1f1] bg-[#fafafa] shadow-inner">
          <span className="xp-pile absolute inset-3 rounded-full bg-gradient-to-br from-[#f2b45a] to-[#c9772d]" />
          <span className="absolute -right-6 bottom-0 text-[7px] text-muted">27 cm plate</span>
        </div>
        <p className="mx-3 mt-2 text-[8px] font-semibold uppercase tracking-wider text-muted">Feeds how many?</p>
        <div className="mx-3 mt-1 space-y-1">
          {[
            ["1 person", "18%"],
            ["2 people", "71%"],
            ["3 people", "11%"],
          ].map(([label, w], i) => (
            <div key={label} className="flex items-center gap-1.5 text-[8px]">
              <span className={`w-11 ${i === 1 ? "font-bold" : "text-muted"}`}>{label}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/5">
                <span className={`xp-grow block h-full rounded-full ${i === 1 ? "bg-[#E23744]" : "bg-[#E23744]/30"}`} style={{ "--w": w, "--i": i }} />
              </span>
            </div>
          ))}
        </div>
        <div className="xp-at3 absolute inset-x-3 bottom-3 rounded-xl bg-[#FCE1E4] py-2 text-center text-[10px] font-bold text-[#9e1b2a]">
          Feeds 2 · 412 diners agree
        </div>
      </div>
    );

  // Blinkit: dates shown before you buy, like picking from the shelf yourself.
  if (scene === "fresh")
    return (
      <div className="relative h-full overflow-hidden bg-white">
        <div className="bg-[#F8CB46] pb-2">
          <StatusBar />
          <p className="px-3 text-[11px] font-bold">Dairy, bread & eggs</p>
        </div>
        <div className="mx-3 mt-2 space-y-1.5">
          {[
            ["🥛", "Toned milk 500 ml", "Packed today", "Use by 9 Dec"],
            ["🍞", "Brown bread", "Baked this morning", "Fresh for 4 days"],
            ["🥚", "Eggs · 6", "Laid 2 days ago", "Good till 20 Dec"],
          ].map(([icon, name, packed, use], i) => (
            <div key={name} className="flex items-center gap-2 rounded-xl border border-ink/10 p-1.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E0F2DF] text-sm">{icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[8.5px] font-semibold">{name}</span>
                <span className={`block text-[7.5px] font-semibold text-[#0C831F] ${["xp-at1", "xp-at2", "xp-at3"][i]}`}>
                  {packed} · {use}
                </span>
              </span>
            </div>
          ))}
        </div>
        <div className="xp-at3 absolute inset-x-3 bottom-3 rounded-xl bg-[#0C831F] py-2 text-center text-[9.5px] font-bold text-white">
          Freshest batch picked for you
        </div>
      </div>
    );

  // Paytm: one QR, everyone pays their share, the sound box counts it in.
  if (scene === "split")
    return (
      <div className="relative h-full overflow-hidden bg-[#002E6E] text-white">
        <StatusBar dark />
        <p className="px-3 text-[10px] font-bold">Sharma Tea Stall · split bill</p>
        <div className="mx-auto mt-2 w-fit rounded-xl bg-white p-2">
          <div className="grid grid-cols-7 gap-[2px]">
            {qr.split("").map((cell, i) => (
              <span key={i} className={`h-[8px] w-[8px] rounded-[1px] ${cell === "1" ? "bg-ink" : ""}`} />
            ))}
          </div>
        </div>
        <p className="mt-2 text-center text-[10px] font-bold">₹500 · 5 friends · ₹100 each</p>
        <div className="mt-2 flex justify-center gap-1.5">
          {["A", "R", "S", "M", "K"].map((n, i) => (
            <span key={n} className="xp-paid-dot flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold" style={{ "--i": i }}>
              {n}
            </span>
          ))}
        </div>
        <div className="mx-4 mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div className="xp-split-fill h-full rounded-full bg-[#00BAF2]" />
        </div>
        <div className="xp-at4 absolute inset-x-3 bottom-3 flex items-center justify-center gap-1.5 rounded-xl bg-[#00BAF2] py-2 text-[10px] font-bold">
          <Tick className="h-3.5 w-3.5" /> Bill covered · ₹500 received
        </div>
      </div>
    );

  // Razorpay: a refund timeline with the reference number the bank asks for.
  if (scene === "refund")
    return (
      <div className="relative h-full overflow-hidden bg-[#F2F5FB]">
        <div className="bg-[#072654] pb-3 text-white">
          <StatusBar dark />
          <p className="px-3 text-[8px] opacity-70">Refund from Bluestone Coffee</p>
          <p className="px-3 text-lg font-bold">₹480</p>
        </div>
        <ol className="mx-4 mt-3 space-y-2.5">
          {["Refund started by the shop", "Sent from Razorpay", "At your bank · day 2 of 5–7", "Back in your account"].map((step, i) => (
            <li key={step} className="flex items-center gap-2 text-[8.5px]">
              <span className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full ${i < 2 ? "bg-[#3395FF] text-white" : i === 2 ? "xp-blink bg-[#3395FF]" : "border-2 border-ink/20"}`}>
                {i < 2 && <Tick className="h-2.5 w-2.5" />}
              </span>
              <span className={i === 2 ? "font-bold" : i === 3 ? "text-muted" : ""}>{step}</span>
            </li>
          ))}
        </ol>
        <div className="xp-at2 mx-3 mt-3 rounded-xl bg-white p-2">
          <p className="text-[7.5px] text-muted">Bank reference number (ARN)</p>
          <p className="flex items-center justify-between font-mono text-[9px] font-semibold">
            74210093118 <span className="rounded bg-[#DDE8FF] px-1.5 py-0.5 font-sans text-[7.5px] text-[#072654]">Copy</span>
          </p>
        </div>
        <p className="absolute inset-x-3 bottom-3 text-center text-[8px] text-muted">Expected by 12 Dec. Quote the ARN if your bank asks.</p>
      </div>
    );

  // PayU: the real total of an EMI plan, shown before you choose.
  if (scene === "emi")
    return (
      <div className="relative h-full overflow-hidden bg-white">
        <StatusBar />
        <p className="px-3 text-[8px] text-muted">Phone · ₹30,000</p>
        <p className="px-3 text-[11px] font-bold">Choose an EMI plan</p>
        <div className="mx-3 mt-2 space-y-1.5">
          {[
            ["3 months", "₹10,000/mo", "₹30,412"],
            ["6 months", "₹5,000/mo", "₹30,780"],
          ].map(([term, mo, total], i) => (
            <div key={term} className={`rounded-xl border-2 p-2 ${i === 0 ? "border-[#7DA60A]" : "border-ink/10"}`}>
              <p className="flex justify-between text-[9px] font-semibold">
                <span>{term}</span>
                <span className="relative">
                  No-cost EMI
                  <span className="xp-strike absolute left-0 top-1/2 h-px bg-red-500" />
                </span>
              </p>
              <p className="text-[8px] text-muted">{mo}</p>
              <p className={`mt-0.5 text-[8.5px] font-bold ${i === 0 ? "xp-at2" : "xp-at3"}`}>
                You pay {total} in total
              </p>
            </div>
          ))}
        </div>
        <div className="xp-at3 absolute inset-x-3 bottom-3 rounded-xl bg-[#EEF5D6] p-2 text-center">
          <p className="text-lg font-bold leading-none text-[#4d6b00]">+₹412</p>
          <p className="mt-0.5 text-[7.5px] text-[#4d6b00]">processing fee and GST, shown before you pay</p>
        </div>
      </div>
    );

  return null;
};

export default ExperimentScene;
