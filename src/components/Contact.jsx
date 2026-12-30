import { useEffect, useState, useSyncExternalStore } from "react";

import Reveal from "./Reveal";
import qr from "../data/qr";
import { receipt } from "../lib/stall";
import { profile } from "../data/content";
import { track } from "../track";

const SITE = "swapnilmitkari.com";
const HINT = [{ label: "One visit", value: "₹0" }];

const Qr = () => (
  <svg viewBox={`0 0 ${qr.length} ${qr.length}`} className="mx-auto h-28 w-28" shapeRendering="crispEdges" role="img" aria-label={`QR code for ${SITE}`}>
    <path fill="currentColor" d={qr.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ""))).join("")} />
  </svg>
);

// The receipt as a picture the visitor can keep, drawn at three times screen size.
const savePng = async (lines, stamp) => {
  await Promise.all([document.fonts.load("40px 'Rozha One'"), document.fonts.load("16px 'Plex Mono'")]);
  const W = 360;
  const H = 470 + lines.length * 30;
  const c = document.createElement("canvas");
  c.width = W * 3;
  c.height = H * 3;
  const g = c.getContext("2d");
  g.scale(3, 3);
  g.fillStyle = "#FFFEF8";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#21120D";
  g.textAlign = "center";
  g.font = "34px 'Rozha One'";
  g.fillText("Swapnil Mitkari", W / 2, 56);
  g.font = "13px 'Plex Mono'";
  g.fillText("Product Manager, Payments", W / 2, 80);
  g.fillText(stamp, W / 2, 100);
  const rule = (y) => {
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(24, y);
    g.lineTo(W - 24, y);
    g.strokeStyle = "#21120D";
    g.stroke();
  };
  rule(118);
  let y = 146;
  lines.forEach(({ label, value }) => {
    g.textAlign = "left";
    g.fillText(label.length > 28 ? `${label.slice(0, 27)}…` : label, 24, y);
    g.textAlign = "right";
    g.fillText(value, W - 24, y);
    y += 30;
  });
  rule(y - 12);
  g.textAlign = "center";
  g.fillText(profile.email, W / 2, y + 20, W - 40);
  g.fillText(profile.phone, W / 2, y + 42);
  const cell = 6;
  const left = (W - qr.length * cell) / 2;
  qr.forEach((row, r) => row.forEach((on, k) => on && g.fillRect(left + k * cell, y + 66 + r * cell, cell, cell)));
  g.fillText(SITE, W / 2, y + 66 + qr.length * cell + 28);
  const a = document.createElement("a");
  a.href = c.toDataURL("image/png");
  a.download = "swapnil-mitkari-receipt.png";
  a.click();
};

const Receipt = () => {
  const items = useSyncExternalStore(receipt.subscribe, receipt.get, receipt.server);
  const [stamp, setStamp] = useState("");
  useEffect(() => {
    setStamp(new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }));
  }, []);
  const lines = items.length ? items : HINT;

  return (
    <div className="mx-auto w-full max-w-[22rem]">
      <div className="receipt">
        <p className="text-center font-serif text-3xl leading-none">Your receipt</p>
        <p className="mt-2 text-center text-sm">{stamp || "\u00a0"}</p>
        <ul className="mt-4 grid gap-1.5 border-y border-dashed border-ink/60 py-4 text-sm">
          {lines.map((item) => (
            <li key={item.label} className="flex justify-between gap-4">
              <span>{item.label}</span>
              <span className="shrink-0">{item.value}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-center text-sm leading-snug">{items.length ? "What you opened today. Keep it as my card." : "Pay at the counter or open a case, and it prints here."}</p>
        <div className="mt-4">
          <Qr />
        </div>
        <p className="mt-2 text-center text-sm">{SITE}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          track("Receipt saved", { lines: items.length });
          savePng(lines, stamp);
        }}
        className="mx-auto mt-5 flex min-h-[2.75rem] items-center rounded-md border border-white/50 px-5 font-semibold text-white transition hover:bg-white hover:text-ink"
      >
        Save the receipt
      </button>
    </div>
  );
};

const Contact = () => {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section id="contact" className="mt-10 overflow-hidden bg-accent2 text-white">
      <div className="mx-auto grid max-w-[78rem] gap-14 px-6 py-16 sm:px-10 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-center">
        <Reveal>
          <h2 className="font-serif text-5xl leading-none sm:text-7xl">Let&apos;s talk about payments.</h2>
          <p className="mt-5 max-w-lg text-xl leading-relaxed">Fifteen minutes is enough to walk through a case, or to see if I fit your team.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={profile.booking} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[3.25rem] items-center rounded-md bg-[#fbf6e9] px-7 text-lg font-semibold text-ink transition hover:bg-lamp">
              Book 15 minutes
            </a>
            <a href={profile.resume} download className="inline-flex min-h-[3.25rem] items-center rounded-md border border-white/60 px-7 text-lg font-semibold transition hover:bg-white hover:text-ink">
              Download resume
            </a>
          </div>
          <ul className="mt-10 grid gap-1 text-lg">
            <li className="flex flex-wrap items-center gap-x-4">
              <a href={`mailto:${profile.email}`} className="break-all py-1.5 underline decoration-1 underline-offset-4 hover:decoration-2">
                {profile.email}
              </a>
              <button type="button" onClick={copyEmail} className="min-h-[2.5rem] rounded-md bg-black/20 px-4 text-base font-semibold hover:bg-black/40">
                {copied ? "Copied" : "Copy"}
              </button>
            </li>
            <li>
              <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="inline-block py-1.5 underline decoration-1 underline-offset-4 hover:decoration-2">
                {profile.phone}
              </a>
            </li>
            <li>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-block py-1.5 underline decoration-1 underline-offset-4 hover:decoration-2">
                LinkedIn
              </a>
            </li>
          </ul>
        </Reveal>
        <Receipt />
      </div>
    </section>
  );
};

export default Contact;
