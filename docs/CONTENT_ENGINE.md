# CLUE HEIST — Content Engine & Operations

## 1. Puzzle JSON Schema

All puzzles are stored as structured JSON (`src/data/puzzles.json`) and validated at build/test time and inside the Content Studio:

```json
{
  "id": "cricket-001",
  "category": "cricket",
  "subcategory": "players",
  "answer": "MS Dhoni",
  "aliases": ["M S Dhoni", "Mahendra Singh Dhoni", "Dhoni", "MSD"],
  "clues": [
    "I made my international cricket debut in December 2004 against Bangladesh.",
    "I am famously associated with the helicopter shot.",
    "I captained India to the 2011 ODI World Cup victory in Mumbai.",
    "I am popularly known as Captain Cool."
  ],
  "difficulty": "easy",
  "fact": "MS Dhoni is the only captain to win all three major ICC white-ball trophies...",
  "tags": ["cricket", "india", "captain", "wicketkeeper"],
  "sources": ["https://en.wikipedia.org/wiki/MS_Dhoni"],
  "verificationStatus": "verified",
  "publicationStatus": "published",
  "version": 1
}
```

---

## 2. Editorial Workflow & Fact-Checking

1. **Drafting:** Authors create drafts using one of six templates in the Content Studio (*Cricketer, Footballer, Movie, Celebrity, Brand, Landmark*).
2. **Difficulty Calibration:**
   - **Clue 1 (100 pts):** Verifiable early-career or specialist fact (no answer giveaway).
   - **Clue 2 (75 pts):** Signature achievement or recognizable trait.
   - **Clue 3 (50 pts):** Broadly known milestone.
   - **Clue 4 (25 pts):** Iconic nickname, slogan, or defining identity.
3. **Verification:** Every claim is checked against reliable public references (e.g., Wikipedia, official league/studio records) and recorded in `sources[]`.
4. **Gating:** Only records with `verificationStatus === "verified"` AND `publicationStatus === "published"` enter `PUBLIC_PUZZLES`. Drafts and pending records are automatically excluded from gameplay.

---

## 3. Automated Validation & Duplicate Detection

`src/features/content-studio/validator.ts` enforces:
- Unique `id` across the entire catalog.
- No duplicate normalized answers within the same `category`.
- Exactly 4 non-empty, non-duplicate clues.
- Non-empty `answer`, `aliases[]`, `fact`, `subcategory`.
- Valid `category`, `difficulty`, `verificationStatus`, and `publicationStatus`.
- Published puzzles cannot remain `pending` or `flagged`.

---

## 4. Scaling from 50 to 1,000+ Puzzles (Without Code Changes)

Because the game engine reads `PUBLIC_PUZZLES` dynamically:
- **Adding puzzles:** Export validated JSON from the Content Studio, merge into `src/data/puzzles.json`, run `npm test`, and redeploy.
- **Adding categories:** Add one metadata entry to `src/data/categories.ts` and tag new puzzles with the category ID.

### Sample 100-Puzzle Expansion Plan
1. **Batch Allocation (20 per category × 5 categories = 100 puzzles):**
   - Cricket (20): Women's cricket icons, iconic Test venues, World Cup finals.
   - Football (20): Premier League legends, World Cup moments, European clubs.
   - Bollywood (20): 90s/2000s classics, playback singers, directors.
   - General Knowledge (20): Nobel laureates, inventions, world rivers & monuments.
   - Brands & Pop Culture (20): Indian unicorns, classic video games, global consumer brands.
2. **Review Cycle:** Author in batches of 10 using Content Studio templates → run automated duplicate/schema validation → peer-verify facts & add source URLs → flip status to `verified` + `published` → commit & deploy.
