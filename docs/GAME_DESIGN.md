# CLUE HEIST — Game Design Document

**Tagline:** Know More. Risk More. Win More.  
**Developer:** Romil Namdeo  
**Platform:** Mobile-first Consumer Entertainment Web Game (Browser / Static SPA)

---

## 1. Executive Summary

CLUE HEIST is a risk-versus-reward deduction trivia game designed for short, high-tension mobile entertainment sessions (2–4 minutes per 10-round game). Instead of binary right/wrong multiple-choice questions, each round presents four progressively easier clues behind a descending point stakes ladder (`100 → 75 → 50 → 25`). Players must constantly weigh confidence against information cost.

---

## 2. Target Audience

- **Primary:** Mobile-first casual and mid-core trivia players (ages 16–35) who enjoy daily puzzle habits (Wordle, Connections, trivia challenges) and pop-culture knowledge.
- **Secondary:** Sports, cinema, and general-knowledge enthusiasts looking for quick, shareable competitive benchmarks with friends.

---

## 3. Core Gameplay Loop

1. **Reveal:** Clue 1 (hardest) appears automatically. Potential reward: **100 points**.
2. **Decide:** The player chooses to:
   - **Submit an Answer** (high risk, high reward),
   - **Unlock Next Clue** (irreversible; costs 25 potential points per clue), or
   - **Skip Round** (0 points, preserves mental momentum).
3. **Resolve:** Immediate visual and audio feedback reveals the canonical answer, points earned, current streak, and a concise verified fact.
4. **Progress:** Advance through 10 rounds (or survive with 3 lives in Survival mode), culminating in a spoiler-free shareable summary card.

---

## 4. Risk-Versus-Reward Design & Scoring System

| Clues Revealed | Potential Points | Information Level |
| :--- | :---: | :--- |
| Clue 1 only | **100 pts** | Obscure / specialist milestone |
| Clue 1 + 2 | **75 pts** | Recognizable signature trait |
| Clue 1 + 2 + 3 | **50 pts** | Major mainstream accomplishment |
| All 4 Clues | **25 pts** | Defining identity / nickname |
| Incorrect / Skip / Timeout | **0 pts** | Resets current streak |

- **Maximum Standard Session Score:** 1,000 points (10 rounds × 100 pts).
- **Why it works:** Every clue unlock is an active, irreversible micro-decision. Solving on Clue 1 creates a memorable "aha!" moment, while unlocking Clue 4 acts as a safety valve to avoid 0 points.

---

## 5. Game Modes & Difficulty Progression

- **Daily Heist:** 10 deterministic puzzles selected via UTC date seed (`YYYY-MM-DD`). Everyone gets the same challenge, with idempotent completion protection and daily streak tracking.
- **Practice Heist:** Untimed, category-filtered (Cricket, Football, Bollywood, General Knowledge, Brands & Pop Culture, or Mixed) with difficulty filters (`easy`, `medium`, `hard`, `mixed`) and non-repeating shuffle until the pool is exhausted.
- **Speed Heist:** 10 rounds with a wall-clock-anchored 30-second countdown per round.
- **Survival Heist:** 3 lives; incorrect answers or skips cost 1 life. Continues until lives reach 0 or the pool is completed.

---

## 6. Player Onboarding & Accessibility

- **Zero-Friction Start:** No login, no account creation, no forced tutorial. A new visitor can click **Play Daily Heist** or **Quick Practice** in one tap.
- **Accessibility:** Keyboard navigation, Enter-to-submit, visible focus rings, tabular-numeral scores, screen-reader labels, and a **Reduced Motion** toggle in Settings.

---

## 7. Engagement Hypotheses vs. Measured Results

*Note: The benefits below are design hypotheses to be validated through playtesting; no global engagement metrics are claimed.*

- **Hypothesis 1 (Tension):** Descending point stakes (`100 → 75 → 50 → 25`) are expected to increase per-round engagement compared to flat 10-point trivia.
- **Hypothesis 2 (Habit):** A shared daily UTC challenge with spoiler-free emoji grids and streaks is expected to drive repeat daily visits.
- **Potential Weaknesses:** Free-text typing can frustrate mobile users on obscure spellings; mitigated via explicit alias normalization (capitalization, diacritics, punctuation, whitespace).
- **Future Opportunities:** Hint tokens, themed weekly mini-events, and verified community-submitted puzzle packs.
