# CLUE HEIST — Portfolio Case Study

**Developer:** Romil Namdeo  
**Tagline:** Know More. Risk More. Win More.  
**Context:** Independent Portfolio Project for a Game Design Internship at dubdub (not an official dubdub product)

---

## 1. Project Overview & Problem Statement

Standard mobile trivia apps often feel passive: players tap one of four options, get a flat point reward, and move on. There is little strategic tension between *what you know* and *what you are willing to risk*.

**CLUE HEIST** solves this by turning every round into a four-step deduction wager:
- Clue 1 is free and worth **100 points**.
- Each additional clue costs **25 points** (`100 → 75 → 50 → 25`), irreversibly.
- Players only get **one final answer submission** per round.

---

## 2. Target Audience & Product Fit

Designed for mobile-first consumer entertainment:
- **2–4 minute sessions** (10 rounds) ideal for quick daily breaks.
- **Zero-friction entry:** No login, no paywalls, no ads.
- **Culturally resonant categories:** Cricket, Football, Bollywood, General Knowledge, and Brands & Pop Culture.

---

## 3. Core Mechanics & Replayability

- **Daily Heist:** Deterministic UTC date-seeded 10-round challenge so all players face the same puzzles on any given day, with idempotent completion protection and daily streaks.
- **Practice Heist:** Untimed category + difficulty selection with non-repeating shuffle.
- **Speed Heist:** 30-second wall-clock-anchored timer per round (resistant to tab throttling).
- **Survival Heist:** 3-life endurance mode.
- **Progression:** 7 unlockable achievement badges, category mastery tracking, and spoiler-free shareable text & PNG result cards.

---

## 4. Technical Architecture & Content Scalability

- **Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Motion, Vitest, Web Audio API, LocalStorage.
- **Separation of Concerns:**
  - `src/data/` — Structured JSON puzzle catalog (`55` verified published + `2` pending draft records).
  - `src/features/game/engine.ts` — Pure scoring, Unicode/punctuation alias normalization, and idempotent round state transitions.
  - `src/features/content-studio/` — Editorial templates, schema validation, duplicate detection, JSON import/export, and live puzzle preview.
  - `src/features/analytics/` — Privacy-friendly local browser event tracking and playtest feedback collection.

---

## 5. Development Process & AI-Assisted Disclosure

This project was built using AI-assisted software development workflows alongside product design, content curation, and automated verification. All puzzle facts in the public rotation include explicit source references and pass automated schema/duplicate validation.

---

## 6. Testing Results & Known Limitations

- **Automated Verification:** Unit, content validation, persistence recovery, and React Testing Library integration tests run via `npm run test` (Vitest) alongside `npm run lint` and `npm run build`.
- **Measured Playtest Results:** *Pending genuine user playtesting.* Local analytics and playtest feedback forms are built into `/stats` to collect and export real player data.
- **Known Limitations:**
  - Puzzle dataset is finite (`55` verified public puzzles at launch).
  - Content Studio edits persist locally in the editor's browser; publishing to all users requires exporting JSON, committing to the repository, and redeploying.
  - No server-side global leaderboard (by design for zero-cost static hosting).

---

## 7. Future Roadmap

1. Expand verified catalog from 55 to 250+ puzzles using Content Studio batches.
2. Run A/B experiments documented in `docs/PRODUCT_EXPERIMENTS.md`.
3. Add optional themed weekly challenge packs.
