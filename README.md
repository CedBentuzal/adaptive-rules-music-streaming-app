Name: Ced Louise R. Bentuzal Date: 24/08/2026
Section: CS4D

# Adaptive Rules for a Music Streaming App

A small browser-based music streaming demo that implements two if-then
adaptive rules. The system reacts to **implicit behavior** only (skips and
replays) - it never fabricates an explicit user action such as clicking a
"favorite" button.

## How to Run

No installation or build step required.

1. Download/clone this repository.
2. Open `index.html` directly in any modern browser (double-click it, or
   right-click -> Open With -> your browser).
3. Use the **Skip** and **Loop** buttons on songs in the Song Library to
   trigger the rules. Use **Reset Simulation** to start over.

## Adaptive Rules

**Rule 1 - Skip-based genre deprioritization**
> If a user skips 3+ songs from the same genre in a row -> Then the system
> lowers that genre's recommendation weight and deprioritizes it in
> "Recommended for You."

**Rule 2 - Replay-based reinforcement**
> If a user replays/loops the same song 3+ times -> Then the system boosts
> that song's genre weight and surfaces similar tracks under a
> "Because you replayed this" section - without touching the user's
> explicit Favorites list.

## Why These Rules Improve Personalization

Both rules are grounded in the **behavior-based / implicit data** model
from user modeling theory: the system infers preference from what a user
*does* (skips, replays) rather than requiring them to *tell* it what they
like via ratings or a favorite button.

- **Rule 1** treats repeated skipping as a negative implicit signal.
  Instead of continuing to recommend content the user is visibly not
  interested in, the system quietly lowers that genre's weight, so
  recommendations improve without requiring any explicit feedback from
  the user.
- **Rule 2** treats repeated replaying as a positive implicit signal.
  Rather than assuming the user wants the song bookmarked forever (an
  explicit action they didn't take), the system only adjusts its internal
  recommendation weighting and suggests similar tracks - keeping the
  inferred signal separate from the user's own explicit Favorites list.

Together, these rules let the app adapt continuously (the "Adaptation
Layer" of a behavior-based model) without misrepresenting inferred
behavior as an explicit user decision.

## Project Structure

```
index.html   - UI layout
style.css    - Styling
data.js      - Sample song library
script.js    - App state, the two adaptive rules, and rendering logic
README.md    - This file
```
