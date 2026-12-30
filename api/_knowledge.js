// Turns the site's own copy into the only source the chat may answer from.
// Everything here already appears on swapnilmitkari.com, so the chat can't say more than the site does.
import { profile, snapshot, caseFiles, archive, path, habitsQuote, habits, leadership, numbers, beyond, recommendations, toolkit, film } from "../src/data/content.js";
import { paymentSystems, paymentOverviews } from "../src/data/payments.js";
import { experiments } from "../src/data/experiments.js";
import { resume } from "./_resume.js";

const lines = (items) => items.filter(Boolean).join("\n");
const text = (v) => (typeof v === "string" ? v : Array.isArray(v) ? v.map(text).join(" · ") : v && typeof v === "object" ? Object.values(v).map(text).join(" · ") : String(v ?? ""));

export const knowledge = lines([
  "# Profile",
  `${profile.name}, ${profile.role}. ${profile.origin}. ${profile.originNote}`,
  `Sides: ${profile.sides.join(", ")}.`,
  `Contact: email ${profile.email}, LinkedIn ${profile.linkedin}.`,
  "",
  "# The 30-second read",
  ...snapshot.map((s) => `- ${s.q}: ${s.a}`),
  "",
  "# Case files (work at RBL Bank)",
  ...caseFiles.map((c) =>
    lines([
      `## ${c.product} (${c.org}) — ${c.pain}`,
      `Role: ${c.role}, ${c.period}. Scope: ${c.scope}.`,
      `Problem: ${c.problem}`,
      `What he did: ${(c.steps || []).join(" ")}`,
      `Results: ${(c.results || []).map((r) => `${r.value} ${r.label}`).join("; ")}.`,
    ]),
  ),
  "",
  "# Leading people",
  `${leadership.people} people led so far, including a cross-functional pod of six.`,
  ...leadership.lines.map((l) => `- ${l.label}: ${l.from} to ${l.to}. ${l.how}`),
  "",
  "# Career path (newest first)",
  ...path.map((p) => `- ${p.period}: ${p.role}, ${p.org}. ${p.note}`),
  "",
  "# More work (archive)",
  ...archive.map((a) => `- ${text(a)}`),
  "",
  "# How he works",
  text(habitsQuote),
  ...habits.map((h) => `- ${text(h)}`),
  "",
  "# Numbers and recognition",
  `${numbers.hero.value}: ${numbers.hero.label}`,
  ...numbers.tiles.map((t) => `- ${t.value}: ${t.label}`),
  ...numbers.recognition.map((r) => `- ${r.title}: ${r.note}`),
  "",
  "# Off the clock",
  ...Object.values(beyond).map((b) => `- ${b.title}: ${b.body}`),
  "",
  "# What colleagues say (LinkedIn recommendations, quote word for word)",
  ...recommendations.map((r) => `- ${r.name} (${[r.role, r.company].filter(Boolean).join(", ")}): "${r.pull}"`),
  "",
  "# Toolkit",
  `Business: ${toolkit.business.join(", ")}. Technical: ${toolkit.technical.join(", ")}. Certifications: ${toolkit.certifications.join(", ")}.`,
  "",
  "# The one-minute film (captions)",
  film.captions.map((c) => c.text).join(" "),
  "",
  "# Payments knowledge on the site",
  ...paymentSystems.map((s) => lines([`## ${s.name} (${s.country}, ${s.year})`, s.summary, s.sat ? `Where Swapnil sat: ${s.sat.title} ${s.sat.body}` : ""])),
  `Also covered briefly: ${paymentOverviews.map((o) => o.name).join(", ")}.`,
  "",
  "# Playground concepts (his own unvalidated ideas, not shipped products)",
  ...experiments.map((e) => `- ${e.brand}: ${e.title}. ${text(e.what)}`),
  "",
  "# Resume (full text; downloadable on the site)",
  resume,
]);
