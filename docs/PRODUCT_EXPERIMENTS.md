# CLUE HEIST — Product Experimentation Roadmap

*Note: All experiments below are proposed A/B tests for live player cohorts. None are presented as completed.*

---

## Experiment A: Clue Deduction Curve (25-pt vs. Steeper Early Drop)
- **Hypothesis:** A steeper drop after Clue 1 (`100 → 60 → 35 → 15`) will heighten early-clue risk-taking compared to linear `-25` deductions (`100 → 75 → 50 → 25`).
- **Proposed Change:** Test `100 / 60 / 35 / 15` against the control `100 / 75 / 50 / 25`.
- **Primary Success Metric:** First-clue answer attempt rate (% of rounds submitted on Clue 1).
- **Secondary Metric:** Session completion rate and average fun rating.
- **Potential Trade-offs:** Steeper penalties may discourage casual players who feel punished for needing Clue 2.

---

## Experiment B: Session Length (5-Round Sprint vs. 10-Round Standard)
- **Hypothesis:** A 5-round Daily Heist will increase daily completion rate among mobile commuters without hurting share rate.
- **Proposed Change:** Compare 5-round sessions (500 max pts) against 10-round sessions (1,000 max pts).
- **Primary Success Metric:** Session completion rate (`game_completed / game_started`).
- **Secondary Metric:** Next-day return rate and `share_requested` clicks per completed game.
- **Potential Trade-offs:** Shorter sessions reduce total time-in-app and limit category variety per daily run.

---

## Experiment C: Timed vs. Untimed Default Onboarding
- **Hypothesis:** Making the first session untimed (Practice/Daily) yields higher completion than introducing a 30-second timer immediately.
- **Proposed Change:** Route new visitors to untimed Daily Heist (Control) vs. 30s Speed Heist (Variant).
- **Primary Success Metric:** Day-1 first-game completion rate.
- **Secondary Metric:** Average round duration and incorrect-answer/timeout rate.
- **Potential Trade-offs:** Untimed rounds can feel less urgent for players who prefer fast arcade pacing.

---

## Experiment D: Free-Text Alias Input vs. Multiple-Choice Fallback on Clue 4
- **Hypothesis:** Offering 4 multiple-choice options only after unlocking Clue 4 (for 15 pts instead of 25) reduces frustration on hard puzzles while preserving free-text skill on Clues 1–3.
- **Proposed Change:** Keep Clues 1–3 free-text; offer an optional "Show 4 Choices" assist on Clue 4.
- **Primary Success Metric:** Round solve rate on `hard` puzzles.
- **Secondary Metric:** First-clue solve rate (ensuring Clue 1–3 skill isn't cannibalized) and clue clarity rating.
- **Potential Trade-offs:** Could reduce perceived difficulty or encourage players to wait for Clue 4.
