// Prepared answers for the chat, used when the live one can't be reached.
// Every fact comes from the site's own content, so the two can't disagree.
import { beyond, caseFiles, leadership, profile } from "../data/content";
import { paymentSystems } from "../data/payments";

const caseAnswer = (id) => {
  const c = caseFiles.find((x) => x.id === id);
  return `The problem: ${c.pain}\n\nWhat I did:\n${c.steps.map((x) => `- ${x}`).join("\n")}\n\nThe result:\n${c.results.map((r) => `${r.value}: ${r.label}`).join("\n")}\n\nThe full case is under Work.`;
};

const topics = [
  [/new to|explain|how does (upi|a payment)|what is upi/, () => paymentSystems.find((s) => s.id === "upi").eli5],
  [/hire|why you|right for|strength/, () => "I have six years in payments at RBL Bank, from trainee to AVP. UPI success went from 79% to 92% in four months, drop-off after a failed payment fell from 18% to 12%, and Paytm POS reached 400+ merchants in six months. I have also led almost 8 people so far."],
  [/off the clock|hobb|outside|free time|fun|poe|horse|cook/, () => ["rider", "poet", "cook", "speaker"].map((k) => beyond[k].body).join("\n\n")],
  [/\bled\b|lead|team|people|manage/, () => `I have led almost 8 people so far, including a cross-functional pod of six.\n\n${leadership.lines.map((l) => `${l.label}: ${l.from} to ${l.to}`).join("\n")}`],
  [/contact|email|call|reach|meet|resume|cv/, () => `Email me at ${profile.email}, or use Book 15 minutes at the bottom of the page. My resume is there too.`],
  [/pos\b|paytm|merchant/, () => caseAnswer("pos")],
  [/fail|recover|drop/, () => caseAnswer("recovery")],
  [/settle|corporate/, () => caseAnswer("settlement")],
  [/deposit|whatsapp|gift/, () => caseAnswer("deposits")],
  [/\bapis?\b|partner|integrat/, () => caseAnswer("api")],
  [/upi|79|92|success/, () => caseAnswer("upi")],
];

const prepared = (question) => {
  const q = question.toLowerCase();
  const hit = topics.find(([pattern]) => pattern.test(q));
  return hit
    ? `The live chat is off right now, so here is a prepared answer.\n\n${hit[1]()}`
    : `The live chat is off right now, and I have no prepared answer for that. Email me at ${profile.email}, or ask about UPI, failed payments, Paytm POS, APIs or the people I have led.`;
};

export default prepared;
