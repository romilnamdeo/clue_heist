# CLUE HEIST

**Know More. Risk More. Win More.**

A mobile-first, zero-backend risk-versus-reward trivia game built by **Romil Namdeo** as a Game Design portfolio demonstration.

- **Live Game:** https://clue-heist.vercel.app
- **GitHub Repository:** https://github.com/romilnamdeo/clue_heist

> **Disclaimer:** CLUE HEIST is an independent AI-assisted portfolio project created for a Game Design Internship demonstration and is not an official dubdub product.

---

## Overview

In **CLUE HEIST**, every mystery round starts at **100 points** with only Clue 1 revealed. Players must decide whether to risk an immediate answer for maximum points or unlock additional clues (`100 → 75 → 50 → 25`) to narrow down the mystery.

### Relevance to Consumer Entertainment Game Design
- **High-tension micro-decisions** in every 15–30 second round.
- **Short-session friendly** (10-round Daily & Speed modes).
- **Habit-forming without dark patterns:** Deterministic UTC daily challenges, streaks, category mastery, and spoiler-free social sharing.
- **Data-driven scalability:** New puzzles and categories scale via validated JSON without modifying gameplay logic.

---

## Game Modes

- **Daily Heist:** 10 deterministic mysteries per UTC day (`YYYY-MM-DD`), idempotent completion, and daily streak tracking.
- **Practice Heist:** Untimed, category & difficulty filtered, non-repeating shuffle across the verified pool.
- **Speed Heist:** 10 rounds with a 30-second countdown per round.
- **Survival Heist:** 3 lives; continue until lives are exhausted or the puzzle pool is cleared.

---

## Categories & Content Architecture

- **5 Primary Categories + Mixed:** Cricket, Football, Bollywood, General Knowledge, Brands & Pop Culture.
- **Starter Dataset:** 55 verified published puzzles (11 per primary category) + 2 pending draft puzzles (excluded from public rotation).
- **Content Studio (`/studio`):** Local editorial workflow with 6 templates, duplicate detection, schema validation, JSON import/export, and live gameplay preview.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **UI & Motion:** Lucide React, Motion
- **Audio & Sharing:** Web Audio API (synthesized SFX), Canvas API (PNG result card), Web Share API
- **Persistence & Analytics:** Versioned LocalStorage (`clue_heist_v1_*`)
- **Testing:** Vitest, Testing Library

---

## Local Development & Testing

```bash
npm install
npm run dev
```

### Verification Commands & Results

```bash
npx tsc --noEmit
npm run lint
npm run test
npm run build
```

- **TypeScript (`tsc --noEmit`):** 0 errors
- **ESLint (`npm run lint`):** 0 errors, 0 warnings
- **Vitest (`npm run test`):** 4 test files, **14/14 tests passing** (`engine.test.ts`, `content.test.ts`, `persistence.test.ts`, `app.test.tsx`)
- **Production Build (`npm run build`):** Succeeded (`dist/` generated)

---

## Deployment (Vercel Static Hosting)

- **Automatic Production Deploys:** Connected to `romilnamdeo/clue_heist` (`main` production branch). Every push to `main` automatically builds and deploys to https://clue-heist.vercel.app.
- **Configuration ([vercel.json](vercel.json)):**
  - **Framework Preset:** Vite
  - **Build Command:** `npm run build`
  - **Output Directory:** `dist`
  - **Install Command:** `npm ci`
  - **SPA Routing:** Rewrites all routes to `/index.html`

---

## Documentation

- [Game Design Document](docs/GAME_DESIGN.md)
- [Content Engine & Operations](docs/CONTENT_ENGINE.md)
- [Product Experiments](docs/PRODUCT_EXPERIMENTS.md)
- [Portfolio Case Study](docs/CASE_STUDY.md)

---

## Known Limitations

- The starter library contains 55 verified public puzzles; expanding it requires adding verified JSON records and redeploying.
- Analytics and Content Studio drafts are stored locally in the user's browser with no backend database.

---

**Developer:** Romil Namdeo
