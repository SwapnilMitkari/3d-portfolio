// All copy on the site lives here. Every number comes from Swapnil's resume.

export const profile = {
  firstName: "Swapnil",
  lastName: "Mitkari",
  name: "Swapnil Mitkari",
  role: "Product Manager",
  // The chip above the hero headline: the non-standard path, on purpose.
  origin: "Ex-AVP, Payments · RBL Bank",
  originNote: "Now at Masters' Union.",
  // Hover the name in the hero to roll through these.
  sides: ["product builder", "pain-point hunter", "poet", "horse rider", "home cook"],
  email: "swapnil.mitkari2027@mastersunion.org",
  phone: "+91 8329924760",
  linkedin: "https://www.linkedin.com/in/swapnil-mitkari-4ab337171",
  github: "https://github.com/SwapnilMitkari",
  resume: "/Swapnil_Mitkari_Resume.pdf",
  // "Book 15 min": a ready Google Calendar invite with Swapnil as a guest. The visitor picks the time.
  // Swap in an appointment-schedule link here later to offer his free slots instead.
  booking:
    "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
    encodeURIComponent("15 min with Swapnil Mitkari") +
    "&details=" +
    encodeURIComponent("Quick intro call after seeing swapnilmitkari.com.") +
    "&add=" +
    encodeURIComponent("swapnil.mitkari2027@mastersunion.org"),
};

// The three numbers in the hero, so the proof is visible before anyone scrolls.
export const proof = [
  { value: "79→92%", label: "UPI payment success, in 4 months", href: "#work" },
  { value: "₹192 Cr+", label: "Business impact at RBL Bank", href: "#work" },
  { value: "320+", label: "APIs in the portfolio I managed", href: "#work" },
];

// Recommendation quotes, one per case file. Each stays hidden until filled in.
// To add one, replace null with: { text: "…", name: "Full Name", role: "Their title, Company", relation: "Managed me at RBL Bank", link: "https://www.linkedin.com/in/…" }
// Keep the text to one or two sentences, copied word for word from the LinkedIn recommendation.
export const quotes = {
  upi: null,
  recovery: null,
  settlement: null,
  deposits: null,
  api: null,
};

// LinkedIn recommendations, shown word for word. Each person agreed to be featured.
// short: a few words lifted verbatim for the hero strip.
// photo: put the image in public/people/ and set e.g. "/people/tirth.webp"; without one, initials show.
// role and company: their current LinkedIn headline (Dec 2026); each shows only when set.
export const recommendations = [
  {
    name: "Tirth Shah",
    role: "Product",
    company: "NPCI International",
    photo: "/people/tirth.webp",
    link: "https://www.linkedin.com/in/tirth-shah-308849190/",
    short: "Strategic vision, product thinking and people-centric leadership.",
    pull: "His ability to connect technology with business objectives, identify opportunities and think beyond the obvious truly sets him apart.",
    text: [
      "Swapnil is a strategic thinker with a strong techno-functional understanding, a sharp product mindset and an incredible vision for the bigger picture. His ability to connect technology with business objectives, identify opportunities and think beyond the obvious truly sets him apart.",
      "What makes him stand out even more is his approachable nature, supportive attitude and genuine willingness to empower people. He creates an environment where people feel encouraged to learn, take ownership and grow.",
      "A combination of strategic vision, product thinking and people-centric leadership. He is the kind of professional and leader every team would be fortunate to have.",
    ],
  },
  {
    name: "Sachin Singh",
    role: "Senior Associate",
    company: "PwC India",
    photo: null,
    link: "https://www.linkedin.com/in/sachin-singh-s60/",
    short: "Brings clarity to complexity.",
    pull: "He is gem of a person who brings clarity to complexity.",
    text: [
      "It was a privilege to have worked alongside with Swapnil in Digital Payments project. He is gem of a person who brings clarity to complexity. Sharp, analytical and solution-oriented, to break down challenges and turn into practical solutions.",
      "Equally approachable and supportive, he is someone every team would be fortunate to have.",
    ],
  },
  {
    name: "Nikhil Puri",
    role: "VP",
    company: "IndusInd Bank",
    photo: "/people/nikhil.webp",
    link: "https://www.linkedin.com/in/purinikhil/",
    short: "A strong combination of technology expertise and product-oriented thinking.",
    pull: "Swapnil has a strong combination of technology expertise and product-oriented thinking.",
    text: [
      "I had the pleasure of working with Swapnil at RBL Bank and have always appreciated his professionalism, ownership and commitment towards delivering results.",
      "Swapnil has a strong combination of technology expertise and product-oriented thinking. He demonstrates the ability to understand business requirements, translate them into effective technology solutions and drive initiatives with a clear focus on outcomes.",
      "His contributions to digital banking, product innovation, process optimisation and technology-led transformation reflect his ability to take on challenges and deliver meaningful impact.",
      "Beyond his professional capabilities, Swapnil is a dependable and collaborative individual who brings a positive attitude and a strong sense of accountability to the team.",
      "It was great working with him, and I wish him all the very best for continued growth and success in his career. I would gladly recommend him for leadership opportunities across digital technology, product management and transformation.",
    ],
  },
];

// The 30-second read under the hero: four questions a recruiter asks, answered in one line each.
export const snapshot = [
  { q: "Who I am", a: "A product manager in payments. Nearly six years at RBL Bank, from trainee to AVP, leading a pod of six. Now doing a PGP at Masters' Union.", href: "#path", link: "See the path" },
  { q: "What I can do", a: "Payments end to end, API platforms, 0-to-1 launches, partnerships and GTM, with the system design underneath.", href: "#payments", link: "See payments, globally" },
  { q: "What I've done", a: "₹192 Cr+ business impact, 8 lakh+ customers reached, and UPI success lifted from 79% to 92%.", href: "#work", link: "Open the case files" },
  { q: "How I am", a: "I start from the customer's pain and stay until it's fixed. Off the clock: horse rider, poet, cook and speaker.", href: "#habits", link: "Meet the person" },
];

// Sections the nav guide follows, in page order.
export const guide = [
  { id: "home", title: "Swapnil Mitkari", note: "Payments product leader" },
  { id: "snapshot", title: "The 30-second read", note: "Who, skills, work, person" },
  { id: "payments", title: "Payments, globally", note: "How 15 systems move money" },
  { id: "playground", title: "Playground", note: "Eight apps, and what they still miss" },
  { id: "work", title: "Case files", note: "Five pain points, five products" },
  { id: "numbers", title: "At scale", note: "The numbers behind the work" },
  { id: "path", title: "The path", note: "From trainee to AVP" },
  { id: "archive", title: "The archive", note: "More work, told quickly" },
  { id: "team", title: "How I lead", note: "A pod of six, one board" },
  { id: "habits", title: "How I work", note: "Six habits, all with receipts" },
  { id: "contact", title: "Say hello", note: "My inbox is open" },
];

export const navLinks = [
  { label: "Snapshot", href: "#snapshot" },
  { label: "Skills", href: "#can-do" },
  { label: "Work", href: "#done" },
  { label: "Person", href: "#person" },
];

// Cases marked `confidential` keep their revenue figures out of the site entirely.
export const caseFiles = [
  {
    id: "upi",
    pain: "Payments failing one time in five.",
    org: "RBL Bank",
    product: "UPI Payments",
    metric: "79→92%",
    hook: "One in five UPI payments failed. Four months later, fewer than one in ten did.",
    role: "AVP, Digital Payments & Acquiring",
    period: "Oct 2024 – Jun 2026",
    scope: "UPI payments · 6–12 month roadmap",
    variant: "dark",
    problem:
      "UPI transaction success sat at 79%, so roughly one payment in five failed. Roadmap decision cycle time across digital channels stood at 65%.",
    steps: [
      "Took ownership of the 6–12 month product roadmap for UPI payments.",
      "Tracked failed payments in Tableau, to see where they were breaking.",
      "Built a RICE-based prioritisation framework across digital channels, scoring every request on the same reach, impact, confidence and effort.",
    ],
    results: [
      { value: "79→92%", label: "UPI transaction success, in 4 months" },
      { value: "65→40%", label: "Roadmap decision cycle time" },
    ],
    tags: ["UPI", "Roadmap", "RICE prioritisation"],
  },
  {
    id: "recovery",
    pain: "No way forward after a failed payment.",
    org: "RBL Bank",
    product: "Digital Payments",
    metric: "18→12%",
    hook: "When a payment failed, people walked away. We built them a way back.",
    role: "AVP, Digital Payments & Acquiring",
    period: "Oct 2024 – Jun 2026",
    scope: "Failed-transaction journeys · 8 lakh users",
    variant: "red",
    problem:
      "After a failed transaction, 18% of users dropped off, across a base of 8 lakh users.",
    steps: [
      "Ran root-cause analysis on failed transactions to find where users were being lost.",
      "Designed and shipped a failed-transaction recovery flow.",
      "Iterated on the flow after launch.",
    ],
    results: [
      { value: "18→12%", label: "Drop-off after a failed transaction" },
      { value: "8 lakh", label: "Users with a better failure experience" },
    ],
    tags: ["Root-cause analysis", "Recovery flow", "Conversion"],
  },
  {
    id: "settlement",
    confidential: true,
    pain: "Corporate settlement stuck on manual work.",
    org: "RBL Bank",
    product: "Corporate Payments",
    metric: "",
    hook: "Corporate settlement ran on manual effort. We made it real time.",
    role: "AVP, Digital Payments & Acquiring",
    period: "Oct 2024 – Jun 2026",
    scope: "Real-time settlement · corporate clients",
    variant: "light",
    problem: "Settlement for corporate payments depended on heavy manual work.",
    steps: [
      "Defined the requirements for a real-time settlement system for corporate payments.",
    ],
    results: [
      { value: "80%", label: "Less manual effort" },
      { value: "", label: "Revenue unlocked", hidden: true },
    ],
    tags: ["Settlement", "Requirements", "Corporate payments"],
  },
  {
    id: "deposits",
    confidential: true,
    pain: "No simple digital way to open a deposit.",
    org: "RBL Bank",
    product: "Term Deposits",
    metric: "",
    hook: "Two new ways to open a deposit: on WhatsApp, and through GIFT City fund transfers.",
    role: "Senior Manager, Digital Payments",
    period: "Oct 2023 – Oct 2024",
    scope: "WhatsApp Banking · GIFT City · digital term deposits",
    variant: "soft",
    problem: "Term deposits and GIFT City fund transfers needed new digital journeys.",
    steps: [
      "Led WhatsApp Banking from product discovery to launch, optimising the process along the way.",
      "Owned the product roadmap for the GIFT City fund transfer and digital term deposit journeys.",
    ],
    results: [
      { value: "5,000+", label: "Term deposits through WhatsApp in 2 months" },
      { value: "+35%", label: "User engagement on WhatsApp Banking, with a 4% better ARPPU" },
      { value: "", label: "Business revenue from GIFT City and digital deposits", hidden: true },
    ],
    tags: ["Discovery to launch", "WhatsApp Banking", "GIFT City"],
  },
  {
    id: "api",
    pain: "Partners waiting too long to integrate.",
    org: "RBL Bank",
    product: "API Banking",
    metric: "320+ APIs",
    hook: "A bank's APIs only matter if partners can plug in fast. We made it twice as fast.",
    role: "Manager → Senior Manager → AVP",
    period: "Oct 2021 – Jun 2026",
    scope: "Enterprise API portal · partner ecosystem",
    variant: "dark",
    problem:
      "The enterprise API portal held 320+ APIs, but partner integration was slow, usage was hard to see, and support teams lacked visibility into middleware.",
    steps: [
      "Managed the 320+ API portfolio and cut partner integration time in half while scaling to 20 lakh daily calls.",
      "Drove the API banking platform strategy and onboarded 30 strategic partners, including Pine Labs, CRED and Razorpay.",
      "Scoped JWT tokenisation for enterprise API access, for full usage visibility and rate limiting in line with RBI compliance.",
      "Closed a middleware visibility gap with a metadata-tracking dashboard.",
      "Launched a 0-to-1 digital Key Fact Statement journey with e-sign and e-stamping in 1.5 months.",
    ],
    results: [
      { value: "50%", label: "Faster partner integration" },
      { value: "30", label: "Strategic partners onboarded" },
      { value: "3×", label: "Growth in API banking clients" },
      { value: "60→80%", label: "Support resolution success rate" },
    ],
    tags: ["API banking", "Partnerships", "Security"],
  },
];

export const archive = [
  { label: "Paytm POS onboarding · CEO Award '24" },
  { label: "Protectt.ai mobile banking security" },
  { label: "Disaster recovery · RTO/RPO 30→18 min" },
  { label: "Darpan · access for 400 branches, 3 days → 4 hours" },
  { label: "CRMNext across 400 branches" },
  { label: "QuickFarm · ₹0 → 4 lakh in 6 months" },
  { label: "Micro-Confidence app", href: "https://my-confidence-quest.lovable.app/" },
  { label: "Siemens onboarding in n8n", href: "/supplier-onboarding-workflow.json" },
  { label: "PoshanSetu GTM pitch", href: "/poshansetu-pitch.pptx" },
  { label: "Industrial automation sector map", href: "/sector-map-industrial-automation.pdf" },
  { label: "E20 Nash equilibrium article", href: "/e20-nash-equilibrium-article.pdf" },
  { label: "Edureka growth case", href: "/edureka-growth-strategy.pdf" },
  { label: "Gmail translation PRD", href: "/gmail-translation-prd.pdf" },
  { label: "Smart Visual Eye · YOLO on a Raspberry Pi" },
  { label: "Satellite weather forecasting with SDR" },
];

export const path = [
  { org: "Masters' Union", short: "PGP student", since: 202607, role: "PGP, Technology & Business Management", note: "Back in the classroom, in Gurugram.", period: "2026 · now", now: true },
  { org: "RBL Bank", short: "AVP", since: 202410, role: "AVP, Digital Payments & Acquiring", note: "UPI roadmap, failed-transaction recovery, real-time settlement, Paytm POS onboarding.", period: "Oct '24 – Jun '26" },
  { org: "RBL Bank", short: "Senior Manager", since: 202310, role: "Senior Manager, Digital Payments", note: "WhatsApp Banking, GIFT City and digital deposits, API partner strategy.", period: "Oct '23 – Oct '24" },
  { org: "RBL Bank", short: "Manager", since: 202110, role: "Manager, Digital Technology & API", note: "A 320+ API portfolio, mobile banking security, disaster recovery.", period: "Oct '21 – Oct '23" },
  { org: "RBL Bank", short: "Trainee", since: 202010, role: "Technology Trainee, API & Middleware", note: "Darpan access governance and the CRMNext rollout across 400 branches.", period: "Oct '20 – Oct '21" },
  { org: "QuickFarm", short: "Co-founder", since: 202005, role: "Co-founder", note: "Organic vegetables delivered to your door, before Zepto: ₹0 to 4 lakh revenue in 6 months, 180 customers in 3 weeks.", period: "May '20 – Oct '20" },
  { org: "Grad2Live", short: "BD intern", since: 202008, role: "Business Development Intern", note: "100+ leads from market research and 5 client demos.", period: "Aug '20 – Oct '20" },
  { org: "PICT, Pune", short: "BE, IT", since: 201707, role: "BE, Information Technology · 8.36 CGPA", note: "President of IEEE '18, Vice President of Inc '19.", period: "2017 – 2020" },
];

// How Swapnil works. Titles come from his LinkedIn About section; every number is his.
// Off the clock. No longer a section on the page, but the chat (api/_knowledge.js) answers from it.
export const beyond = {
  rider: { title: "Rider", body: "Professional horse rider and trainer. One of 1,030 EFI-registered members, with the Horse Riding School Club, Pune." },
  poet: { title: "Poet", body: "I write poetry. Once, I turned a whole marketing syllabus into a Hinglish rap: Need, Want, Demand, STP, the 4 Ps, Porter, BCG and Ansoff." },
  cook: { title: "Cook", body: "I'm a good cook. It's the same instinct as product: taste as you go, and make it for the people at the table." },
  speaker: { title: "Speaker", body: "2nd of 450 in Maharashtra's state-level speech competition. Won a state-level Java vs Python debate against 800 participants." },
  volunteer: { title: "Volunteer", body: "Managed hostel logistics for 1,000+ visitors at ISHA Foundation's Maha Shivratri. Tutored 50 children weekly with Bhoomi Foundation." },
};

// How Swapnil leads. Every figure is from his resume.
export const team = {
  intro: "At RBL Bank I led a cross-functional pod of six, with all our work on one JIRA board. Together we shipped 25+ user stories and cut release delays in half.",
  delay: { label: "Release delay", before: 12, after: 6 },
  facts: [
    { value: "40→72%", label: "Sprint velocity, after I started a Buddy Program and a Holiday Planner to lift team engagement." },
    { value: "100+", label: "People in the college tech community I led, as President of IEEE '18 and Vice President of Inc '19." },
  ],
};

export const habitsQuote =
  "My focus is simple: turn complex banking problems into clean, scalable digital solutions that people actually use.";

export const habits = [
  {
    title: "Build the right thing first.",
    body: "Before anything gets built, I find out what's actually broken. On failed payments, root-cause analysis split one big problem into fixable ones.",
    metric: "18% → 12%",
    metricLabel: "drop-off after a failed payment",
    art: "scan",
  },
  {
    title: "Meet customers where they already live.",
    body: "WhatsApp Banking reimagined how customers interact with their bank, on a platform they already live on.",
    metric: "+35%",
    metricLabel: "user engagement, and a 4% better ARPPU",
    art: "chat",
  },
  {
    title: "Make internal tools as good as consumer products.",
    body: "The people inside the bank are users too. The Employee Reference Feature gave branch teams the context to serve customers better, and Darpan cut access for 400 branches from 3 days to 4 hours.",
    metric: "+40%",
    metricLabel: "branch employee engagement",
    art: "tool",
  },
  {
    title: "Score the roadmap in the open.",
    body: "A RICE framework put every channel's request on the same scale, so each one was judged on the same criteria.",
    metric: "65% → 40%",
    metricLabel: "roadmap decision cycle time",
    art: "bars",
  },
  {
    title: "Spot the need before the market does.",
    body: "In 2020, before Zepto, I co-founded QuickFarm: organic vegetables delivered to your door, grown from zero.",
    metric: "₹0 → 4 lakh",
    metricLabel: "revenue in 6 months, with 180 customers in the first 3 weeks",
    art: "veg",
    tag: "My startup",
  },
  {
    title: "Look after what's already shipped.",
    body: "I built a product monitoring framework to track and govern maintenance investments across the products we'd shipped.",
    metric: "−72%",
    metricLabel: "product maintenance costs",
    art: "cost",
  },
];

export const numbers = {
  hero: { value: "₹192 Cr+", label: "Business impact through GTM strategy, partnerships, platform modernisation and cross-functional execution." },
  tiles: [
    { value: "8 lakh+", label: "Customers reached by 3 product launches" },
    { value: "80+", label: "Product features owned" },
    { value: "20 lakh", label: "API calls a day on the portal I managed" },
    { value: "400", label: "Branches on tools I rolled out" },
  ],
  recognition: [
    { title: "CEO Award '24", note: "Paytm POS: 400+ merchants and ₹30 Cr in 6 months" },
    { title: "Sensei Award", note: "Payments CSAT from 40% to 80%" },
    { title: "Star Performer × 3", note: "Fast-track promotion to AVP" },
    { title: "Smart India Hackathon", note: "Finalist, 2018 · top 1,296 of 1 lakh+ ideas" },
  ],
};


export const toolkit = {
  business: ["Roadmap planning", "GTM strategy", "Strategic partnerships", "Release management", "Stakeholder management", "Customer experience"],
  technical: ["Python", "Node.js", "Tableau", "IBM ACE", "CRMNext", "Figma", "JIRA", "AI stack"],
  certifications: ["CSPO", "PMP", "AlgoExpert"],
};

// The one-minute film behind "Who was it built for?" in the hero: Mini Swapnil's story,
// with captions timed to the video (seconds). `em` is the part set in red italics.
export const film = {
  src: "/film/story.mp4",
  poster: "/film/poster.webp",
  teaser: "/film/teaser.mp4",
  seconds: 60,
  captions: [
    { start: 0.4, end: 5.8, text: "Hi, I'm Swapnil. I love building", em: "products." },
    { start: 6.0, end: 11.8, text: "Products real people use.", em: "8 lakh+ of them." },
    { start: 12.2, end: 17.0, text: "Before AI was everywhere, I built", em: "Darpan." },
    { start: 17.2, end: 23.8, text: "Fingerprint and face recognition that unlocked Finacle. Access for 400 branches:", em: "3 days → 4 hours." },
    { start: 24.2, end: 29.0, text: "When something breaks, most people", em: "patch it." },
    { start: 29.2, end: 35.8, text: "I don't do workarounds. I find the exact cause, and fix", em: "that." },
    { start: 36.2, end: 41.0, text: "UPI success:", em: "79% → 92%." },
    { start: 41.6, end: 47.8, text: "Off the clock, I write", em: "poems…" },
    { start: 48.2, end: 52.6, text: "…cook for the people at my", em: "table…" },
    { start: 52.8, end: 56.8, text: "…and ride", em: "horses." },
    { start: 57.0, end: 60.0, text: "I'm Swapnil. Let's build something people", em: "love." },
  ],
};

// The guided tour from the nav pill. Each step scrolls to `target` and stays for 5 seconds.
export const tourSteps = [
  { target: '[data-tour="headline"]', title: "Hello", text: "A one-minute walk through Swapnil's work. Try hovering his name, or tap it on a phone." },
  { target: '[data-tour="story"]', title: "Start here", text: "This one-minute film is the fastest way to know him. Sound on.", action: "story" },
  { target: "#snapshot", title: "The 30-second read", text: "Short on time? Who he is, what he can do, what he's done and how he is, in four lines." },
  { target: '[data-tour="payments"]', title: "Payments, globally", text: "How UPI, Alipay, Pix, M-Pesa, cards and FedNow really move money, one payment at a time. It starts at a chai stall in Mumbai." },
  { target: '[data-tour="break"]', title: "Break a payment", text: "Pay ₹20 for chai, then break it. The machine shows what goes wrong and how UPI recovers. Step 5, the payer's bank, is where he worked." },
  { target: "#playground", title: "Playground", text: "Eight everyday apps, and the small pains they still miss. Each concept shows what he would change as their product manager." },
  { target: "#work", title: "Case files", text: "Five case files. Every one starts with a customer pain point." },
  { target: '[data-tour="case-1"]', title: "Inside a case", text: "Open one to see the pain, what he did, and what changed." },
  { target: "#numbers", title: "At scale", text: "The receipts: ₹192 Cr+ impact, 8 lakh+ customers and a few awards." },
  { target: "#path", title: "The path", text: "From Technology Trainee to AVP at RBL Bank, and now back in the classroom." },
  { target: "#team", title: "How he leads", text: "He led a pod of six. Release delays went from 12 days to 6." },
  { target: "#habits", title: "How he works", text: "Six habits, each on its own card. Pick one: its name is on the front, the story on the back." },
  { target: "#people", title: "What people say", text: "Three recommendations, word for word, from a VP at IndusInd Bank, Product at NPCI International and PwC India." },
  { target: "#contact", title: "That's the tour", text: "That's everything. His inbox is open." },
];
