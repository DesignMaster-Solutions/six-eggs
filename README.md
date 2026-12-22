# Six Eggs

Your child is learning braille and you can't read it yet. Six Eggs is a Lens for SPECS that teaches a parent who sees the letters of their child's name, by putting eggs in a six-egg carton.

A six-egg carton has the shape of a braille cell: two across, three down. The Lens lights the cups for each letter in the name. Then the lights go off and you spell the name yourself. When you finish, the eggs shrink to the size of real braille.

**Status, 22 Dec 2026:** started today for [Learn AR with SPECS](https://learn-specs.devpost.com/) Round 3. The design brief and the lesson rules are here and tested. The Lens itself (scene, carton, eggs) is not built yet.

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

- `Assets/Scripts/SixEggsLesson.ts`: the braille cell and the lesson, with no Lens Studio imports
- `devpost/design-brief.md`: the brief the Lens will be built from
- `devpost/planning-notes.md`: why it is the way it is, with sources

Made by Design Master Solutions LLC. MIT license.
