# Planning notes: Six Eggs

Planned on 22 Dec 2026 with the `plan-lens` skill (challengepost/learn-specs 5d8bc08) after Round 3 opened. The idea was posted in the Devpost Learn feedback channel the same morning. There was no code before the submission period.

How the interview was answered: our coding agent went through the plan-lens topics using the idea note the team wrote on 21 Dec. It was not a live question-and-answer session. The brief stays `draft` until a person on the team has read it and said yes.

## Decisions
- **Who it is for.** The parent who sees, not the blind child. The PDRIB page of common questions from parents asks "Should a parent learn Braille, too?" and answers "YES! YES! YES!" (https://www.pdrib.com/pages/commonquestions).
- **Why eggs.** A six-egg carton has the layout of a braille cell. Teachers already use it: https://www.pathstoliteracy.org/strategies/well-just-cracks-me . The idea of the carton is theirs; the lesson around it is ours.
- **Ends on a name.** An alphabet has no finish line. A child's name has one, and it is the first word a parent will want to recognize.
- **Say what it says.** Of the 156 ways to get one egg wrong in one letter, 102 (65%) spell another real letter (`tests/one_egg_wrong.mjs`). So "wrong" is a poor answer. The card reads the cell out: "That says F."
- **Name the flip.** Eight letters turn into another letter when flipped left to right: d/f, e/i, h/j, r/w. The card says so when that is the mistake.
- **"Read it" is a button.** If the carton judged each egg as it landed, a parent could finish by trying cups until one stuck.
- **The shrink is the ending.** Eggs are the comfortable size to learn on. The last thing the parent sees is the size the child reads: 2.34 mm between dots, 6.2 mm between letters (Braille Authority of North America, https://www.brailleauthority.org/size-and-spacing-braille-characters).

## Dropped
- A CPR rhythm coach, our first idea for this round: at least six projects in Rounds 1 and 2 already do it.

## Closest thing we found
- Braille Coop, on Devpost: same family, but there the phone reads for the parent. Here the parent learns to read.
