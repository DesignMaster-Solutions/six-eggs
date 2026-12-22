# Six Eggs

Your child is learning braille and you can't read it yet. Six Eggs is a Lens for SPECS that teaches a parent who sees the letters of their child's name, by putting eggs in a six-egg carton.

A six-egg carton has the shape of a braille cell: two across, three down. The Lens lights the cups for each letter in the name. Then the lights go off and you spell the name yourself. When you finish, the eggs shrink to the size of real braille.

**Status, 22 Dec 2026:** started today for [Learn AR with SPECS](https://learn-specs.devpost.com/) Round 3. The lesson rules are tested in Node. The Lens (table, carton, eggs, card, buttons) and its six LEAF scenarios are written, but they have not been compiled or run in Lens Studio yet, so expect fixes.

## What the rules do

- Teach each different letter of the name once, with the cups lit, then ask for the whole name with no lights.
- Read a wrong carton out loud on the card instead of just rejecting it: "That says F. D is the same shape, flipped left to right." One wrong egg spells another real letter 65% of the time, so this matters.
- Light the cups after two misses, and don't count that letter as written from memory. "Again" goes back over only those letters.
- Refuse names they can't write correctly (accents, spaces, hyphens, more than 10 letters) and say why.

## What it does not do

It teaches reading by eye, not by touch, and only plain letters, with no contractions. No parent or braille teacher has tried it yet.

## Run the checks

Needs Node 22.18 or newer. Nothing to install.

```
node --test tests/lesson.test.ts   # the lesson, start to finish
node tests/check_liblouis.mjs      # our 26 letters against liblouis, the open braille translator (needs internet)
node tests/one_egg_wrong.mjs       # where the 65% comes from
```

## Files

- `SixEggs.esproj`: the Lens Studio 5.25.1 project
- `Assets/Scripts/SixEggs.ts`: the Lens: carton, eggs, card, buttons, pinch and drag
- `Assets/Scripts/SixEggsLesson.ts`: the braille cell, the cups and the lesson, with no Lens Studio imports
- `Assets/Tests/`: one LEAF scenario per done criterion of the brief
- `devpost/design-brief.md`: the brief the Lens will be built from
- `devpost/planning-notes.md`: why it is the way it is, with sources

The project shell (Snap's packages, camera, hands, wood table and two plain materials) comes from our Round 2 Lens, [Pill Week](https://github.com/DesignMaster-Solutions/pill-week). The lesson, the carton, the eggs and the tests are new.

Made by Design Master Solutions LLC. MIT license.
