# Swapnil Mitkari — Portfolio

Personal portfolio of Swapnil Mitkari, Product Manager in digital payments and
banking. Built with React, Vite and Tailwind CSS.

## Sections
- **Hero** — headline with design-tool annotations, "mini Swapnil" (an SVG
  avatar), and an animated payment-flow card
- **Case files** — five fintech case studies from RBL Bank (UPI success rate,
  failed-transaction recovery, real-time settlement, term deposits, API banking).
  Each opens into the problem, what was done, and what changed
- **Archive** — more work and side projects, with links to the documents in `public/`
- **Path** — roles and education
- **Habits** — four ways of working, each with the number it moved
- **Playground** — concept phone screens for everyday apps (not affiliated)
- **At scale** — key numbers and recognition
- **Beyond the desk** — rider, poet, speaker, volunteer
- **Say hello** — contact

The nav guide pill follows the section in view.

## Editing content
All copy lives in `src/data/content.js`. Concept screens are in
`src/data/experiments.js`. To show poems in the Poet card, add them to `poems`
in `content.js` as `{ title, body }`.

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Pushes to `main` deploy on Vercel. It's a standard Vite app.
