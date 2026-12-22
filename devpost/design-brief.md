---
status: draft
---

# Design brief: Six Eggs

<!-- Planned with plan-lens. How the answers were given is in planning-notes.md. Values nobody chose are marked (default). -->

## The one spatial moment
A sample parent, who sees, has a blind daughter called Maya who is starting to learn braille. In the parent's words: I'm at the kitchen table with a six-egg carton in front of me, turned upright: two cups across, three down, the same shape as a braille cell. I pick up eggs and set them in the cups to build the letters of her name. At the end the last letter goes in with no lights to help me, and the whole name shrinks from eggs to the size of real braille on paper.

## Why it belongs on glasses
- Uses: draws in the world (the cell sits on the table at hand size), leaves your body free (I build each letter by placing things, not by tapping a chart).
- Why it's better than the phone or laptop version: a braille chart on a phone is something I look at. Here I build the letter with my hand, at a size where the six places are easy to tell apart, and then see how small the real thing is that my child reads with a fingertip.

## Product or overlay
- Type: product. The virtual carton is the lesson.
- What the real version would sense: nothing. A real six-egg carton could be lined up under it later, but this version does not need one.
- Stand-in for the preview: a virtual table at real height with a life-size carton on it. No recognition is faked.

## Where things live
- Where the user is looking during the main task: down at the carton, about 50 cm ahead and 40 cm below eye level (default; seated).
- Table (stand-in): 80 x 50 cm, light wood (default), near edge 25 cm in front of the user.
- Carton: 10 cm wide x 15 cm deep, cups 4.7 cm apart (default), dot 1 at the far left. Light material so the additive display shows it.
- Egg tray: on the right of the carton, six eggs, each about 4.3 cm wide (default).
- Letter card: stands just behind the carton, 20 x 10 cm (default). Shows the letter to build and, after "Read it", what the carton says.
- Name strip: above the card. One slot per letter; each finished letter lands there in braille with the print letter under it.
- Buttons: "Read it" in front of the carton, 12 x 6 cm; "Start over" at the left end of the table edge, "Child's name" at the right end (default).

## Hands and input
- Put an egg in: pinch an egg in the tray, drag it, let go over a cup. It drops into the nearest cup within 3 cm, or rolls back to the tray (default).
- Take an egg out: drag it off the cup.
- The same with one pinch: pinching a cup puts an egg in or takes it out.
- Check the letter: pinch "Read it". Nothing is judged before that, so I can't find the answer by trying cups one by one.
- Targets are big and highlight when aimed at.
- Change the name: pinch "Child's name", type it on the system keyboard, press Done. A name the lesson cannot write is refused with the reason, and the lesson stays where it was.
- Voice (if any) and the button that does the same job: none.

## When things show
- Learning a letter: the cups that need an egg glow. Each different letter in the name is taught once.
- Spelling the name: no glow. After two wrong readings of the same letter its cups glow, and that letter does not count as written from memory.
- After "Read it" with a wrong cell: the card says what the eggs really spell, for example "That says F. D is the same shape, flipped left to right." The eggs stay where they are so I can fix them.
- After the last letter: carton, tray and buttons go away. The name stands there in eggs, then shrinks to printed braille size (dots 2.34 mm apart, letters 6.2 mm apart) and stays on the table. The card says how many letters came from memory.
- "Again": shows at the end if some letters needed the glow. It teaches only those, then asks for the whole name once more.
- If something needs attention out of view: none. Everything fits in one view.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. At start the card asks for M and exactly cups 1, 3 and 4 glow.
2. Dragging an egg over a cup drops it in; dragging it off takes it out; pinching the cup does the same.
3. Building F when the card asks for D and pinching "Read it" shows "That says F. D is the same shape, flipped left to right.", and the eggs stay.
4. After M, A and Y are learned, spelling starts with no cup glowing. Two wrong readings light the cups of that letter.
5. Spelling M, A, Y, A shows "4 of 4 letters from memory", and the name shrinks to printed size.
6. Every egg, cup and button is within arm's reach of a seated user (LEAF IK reach check).

## Out of scope
- Contractions, numbers, punctuation, accented letters, other languages. A name the lesson can't write correctly is refused, not approximated.
- Teaching a blind child. This is for the person who sees and wants to read what the child writes.
- Reading real braille through the camera.
- Saving between sessions.

## Risks and open questions
- Reading by eye is not reading by touch. The Lens says so and does not claim otherwise.
- A real carton on the table might be better than a virtual one. Asked in the Devpost Learn feedback channel on 22 Dec; no answer yet.
- No parent or braille teacher has tried it yet.
- How well real hands pick up a 4 cm virtual egg is unproven without glasses. That is why pinching a cup does the same job.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
