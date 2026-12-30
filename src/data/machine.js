// What each part of the machine stands for. `index` opens that case file (see caseFiles in content.js).
export const machineParts = [
  { part: "screen", side: "left", name: "Screen", title: "UPI payments", metric: "79→92%", index: 0, why: "The screen gives the answer. One UPI payment in five was failing, and four months later it was fewer than one in ten." },
  { part: "keypad", side: "right", name: "Keypad", title: "Failed payments", metric: "18→12%", index: 1, why: "The keypad is where people try again. We built a way back after a failed payment, so fewer of them gave up." },
  { part: "antenna", side: "left", name: "Antenna", title: "API banking", metric: "320+ APIs", index: 4, why: "The antenna lets others connect. Partners like Pine Labs, CRED and Razorpay plugged in twice as fast." },
  { part: "board", side: "right", name: "Circuit board", title: "Corporate settlement", metric: "80% less manual work", index: 2, why: "The board does the work nobody sees. Settlement moved from people doing it by hand to real time." },
  { part: "printer", side: "left", name: "Printer", title: "Deposits on WhatsApp", metric: "5,000+ in 2 months", index: 3, why: "The printer hands you proof. People could open a deposit in a chat and have it confirmed there." },
  { part: "reader", side: "right", name: "Card reader", title: "Paytm card machines", metric: "400+ shops", index: null, why: "The reader is the real thing. These machines went live with 400+ merchants and ₹30 Cr in six months, and won the CEO Award in 2024." },
];

export const receiptRows = [
  ["UPI payments that went through", "79 → 92%"],
  ["Gave up after a failed payment", "18 → 12%"],
  ["Shops live on Paytm machines", "400+"],
  ["Business impact", "₹197 Cr+"],
];
