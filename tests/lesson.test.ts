// Run: node --test tests/lesson.test.ts  (Node >= 22.18 strips the types)
import test from "node:test"
import assert from "node:assert/strict"
import {
  ALPHABET, cupAt, dotsOf, Lesson, letterOf, maskOf, mirrorOf, nameProblem, nameToBraille, nearestCup, printedLayout, toBraille
} from "../Assets/Scripts/SixEggsLesson.ts"

const put = (l: Lesson, letter: string) => dotsOf(letter).forEach((d) => l.toggleEgg(d))
const solve = (l: Lesson) => { put(l, l.target); return l.read() }
const learnAll = (l: Lesson) => { while (l.phase === "learn") assert.ok(solve(l).ok) } // the assert also stops an endless loop

test("26 letters, all different, and each one reads back as itself", () => {
  assert.equal(ALPHABET.length, 26)
  assert.equal(new Set(ALPHABET.map(maskOf)).size, 26)
  ALPHABET.forEach((c) => assert.equal(letterOf(maskOf(c)), c))
  assert.equal(nameToBraille("maya"), "⠍⠁⠽⠁")
  assert.equal(toBraille(0), "⠀")
})

test("an arrangement that is no letter is null, not a guess", () => {
  assert.equal(letterOf(0), null)
  assert.equal(letterOf(0b111111), null)
})

test("left-right mirrors: the pairs beginners swap", () => {
  assert.equal(mirrorOf("d"), "f")
  assert.equal(mirrorOf("h"), "j")
  assert.equal(mirrorOf("e"), "i")
  assert.equal(mirrorOf("c"), null) // its own mirror
  assert.equal(mirrorOf("a"), null) // mirror is dot 4 alone, not a letter
})

test("only names this lesson can write correctly are accepted", () => {
  assert.equal(nameProblem("Maya"), null)
  for (const bad of ["", "  ", "José", "Ana Lu", "Anne-Marie", "M4ya", "Maximilianus"]) assert.ok(nameProblem(bad), bad)
  assert.throws(() => new Lesson("José"))
})

test("each different letter is taught once, in the order of the name", () => {
  const l = new Lesson("Maya")
  const seen: string[] = []
  while (l.phase === "learn") { seen.push(l.target); assert.deepEqual(l.litCups, dotsOf(l.target)); assert.equal(solve(l).ok, true) }
  assert.deepEqual(seen, ["m", "a", "y"])
  assert.equal(l.phase, "spell")
  assert.deepEqual(l.litCups, []) // no hints once spelling starts
})

test("a wrong cell is read out as the letter it really says", () => {
  const l = new Lesson("Dev")
  put(l, "f")
  const r = l.read()
  assert.equal(r.ok, false)
  assert.equal(r.says, "f")
  assert.equal(r.message, "That says F. D is the same shape, flipped left to right.")
  assert.equal(l.eggs, maskOf("f")) // the eggs stay, so the parent fixes them
  assert.equal(l.target, "d")
  dotsOf("f").forEach((d) => l.toggleEgg(d))
  assert.equal(l.read().message, "The carton is empty. Put in the eggs for D.")
  l.toggleEgg(2)
  assert.equal(l.read().message, "That is not a letter yet. You need D.")
})

test("eggs go in and come out; cup 7 does not exist", () => {
  const l = new Lesson("Al")
  l.toggleEgg(1); assert.equal(l.eggs, 1)
  l.toggleEgg(1); assert.equal(l.eggs, 0)
  assert.throws(() => l.toggleEgg(7))
})

test("an egg let go falls into the nearest cup, or misses the carton", () => {
  for (let cup = 1; cup <= 6; cup++) {
    const {x, z} = cupAt(cup)
    assert.equal(nearestCup(x + 1.5, z - 1.5), cup)
  }
  assert.deepEqual([cupAt(1).x < 0, cupAt(1).z < 0], [true, true]) // dot 1 is far left
  assert.equal(nearestCup(13, 0), 0) // the tray
  assert.equal(nearestCup(-5.5, -4.7), 0) // 3.15 cm off cup 1
})

test("dragging: cup to cup, back to the tray, and never two eggs in one cup", () => {
  const l = new Lesson("Al")
  l.moveEgg(5, 2)
  assert.deepEqual(l.cupOf, [0, 0, 0, 0, 0, 2])
  l.moveEgg(0, 2) // taken
  assert.deepEqual(l.cupOf, [0, 0, 0, 0, 0, 2])
  l.moveEgg(5, 1)
  assert.equal(l.eggs, 1)
  l.toggleEgg(3)
  assert.deepEqual(l.cupOf, [3, 0, 0, 0, 0, 1])
  l.moveEgg(0, 0)
  assert.ok(l.read().ok) // a = dot 1
  assert.equal(l.eggs, 0) // a right letter empties the carton
})

test("name spelled from memory finishes clean, repeated letters included", () => {
  const l = new Lesson("Anna")
  learnAll(l)
  assert.equal(l.written, "")
  for (let i = 0; i < 4; i++) solve(l)
  assert.equal(l.phase, "done")
  assert.equal(l.written, "⠁⠝⠝⠁")
  assert.equal(l.fromMemory, 4)
  assert.deepEqual(l.toPractice, [])
  assert.throws(() => l.read())
})

test("two misses light the cups, and that letter does not count as memory", () => {
  const l = new Lesson("Ed")
  learnAll(l)
  put(l, "i"); l.read()
  assert.deepEqual(l.litCups, [])
  l.read()
  assert.deepEqual(l.litCups, dotsOf("e"))
  dotsOf("i").forEach((d) => l.toggleEgg(d))
  solve(l); solve(l)
  assert.equal(l.phase, "done")
  assert.equal(l.fromMemory, 1)
  assert.deepEqual(l.toPractice, ["e"])
  l.again()
  assert.equal(l.phase, "learn")
  assert.equal(l.target, "e")
  solve(l)
  assert.equal(l.phase, "spell") // only the missed letter is taught again, then the whole name
  solve(l); solve(l)
  assert.equal(l.fromMemory, 2)
})

test("the finished name shrinks to printed braille size", () => {
  const dots = printedLayout("maya")
  assert.equal(dots.length, [..."maya"].reduce((n, c) => n + dotsOf(c).length, 0))
  const m = dots.filter((d) => d.cell === 0) // m = dots 1, 3, 4
  assert.deepEqual(m.map((d) => [+d.xMm.toFixed(2), +d.yMm.toFixed(2)]), [[0, 0], [0, 4.68], [2.34, 0]])
  assert.equal(+(dots.find((d) => d.cell === 1)!.xMm).toFixed(2), 6.2)
})
