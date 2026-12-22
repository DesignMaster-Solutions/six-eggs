// Six Eggs, the rules: braille cells and the lesson. Pure TypeScript with no Lens Studio imports,
// so Node can test it. One file because Lens Studio and Node disagree on import extensions.
//
// The braille cell as an egg carton: 2 columns, 3 rows, cups numbered like braille dots.
//   1 4
//   2 5
//   3 6
// Plain (uncontracted) letters a-z only.

// Checked against the liblouis table by tests/check_liblouis.mjs.
const LETTER_DOTS: {[letter: string]: number[]} = {
  a: [1], b: [1, 2], c: [1, 4], d: [1, 4, 5], e: [1, 5], f: [1, 2, 4], g: [1, 2, 4, 5],
  h: [1, 2, 5], i: [2, 4], j: [2, 4, 5], k: [1, 3], l: [1, 2, 3], m: [1, 3, 4],
  n: [1, 3, 4, 5], o: [1, 3, 5], p: [1, 2, 3, 4], q: [1, 2, 3, 4, 5], r: [1, 2, 3, 5],
  s: [2, 3, 4], t: [2, 3, 4, 5], u: [1, 3, 6], v: [1, 2, 3, 6], w: [2, 4, 5, 6],
  x: [1, 3, 4, 6], y: [1, 3, 4, 5, 6], z: [1, 3, 5, 6]
}

// Printed braille spacing in mm (NLS Specification 800): dot to dot, and cell to cell.
const DOT_MM = 2.34
const CELL_MM = 6.2

export interface PrintedDot {
  cell: number
  xMm: number
  yMm: number
}

export const ALPHABET: string[] = Object.keys(LETTER_DOTS)

export const dotsOf = (letter: string): number[] => LETTER_DOTS[letter]

/** Bit 0 is dot 1, bit 5 is dot 6: the same order Unicode uses from U+2800. */
export const maskOf = (letter: string): number => dotsOf(letter).reduce((m, d) => m | (1 << (d - 1)), 0)

/** The letter these eggs say, or null when they say none. */
export const letterOf = (mask: number): string | null => ALPHABET.find((c) => maskOf(c) === mask) ?? null

/** The other letter you get by flipping the cell left to right, or null if there is none. */
export function mirrorOf(letter: string): string | null {
  const mask = maskOf(letter)
  const flipped = letterOf(((mask & 7) << 3) | (mask >> 3))
  return flipped === letter ? null : flipped
}

export const toBraille = (mask: number): string => String.fromCharCode(0x2800 + mask)

export const nameToBraille = (name: string): string => [...name].map((c) => toBraille(maskOf(c))).join("")

/** Where each raised dot of the name falls at printed size, from the top left of the first cell. */
export function printedLayout(name: string): PrintedDot[] {
  return [...name].flatMap((c, cell) =>
    dotsOf(c).map((d) => ({cell, xMm: cell * CELL_MM + (d > 3 ? DOT_MM : 0), yMm: ((d - 1) % 3) * DOT_MM}))
  )
}

// ---------------------------------------------------------------- the carton

/** Centre to centre of two cups, in cm. */
export const CUP_CM = 4.7

/** Centre of a cup, from the centre of the carton: x to the right, z toward the parent. */
export const cupAt = (cup: number): {x: number; z: number} => ({
  x: (cup > 3 ? 0.5 : -0.5) * CUP_CM,
  z: (((cup - 1) % 3) - 1) * CUP_CM
})

/** The cup an egg let go at (x, z) falls into, 0 when none is within 3 cm. */
export function nearestCup(x: number, z: number): number {
  const dist = (cup: number) => Math.hypot(x - cupAt(cup).x, z - cupAt(cup).z)
  const best = [1, 2, 3, 4, 5, 6].reduce((a, b) => (dist(b) < dist(a) ? b : a))
  return dist(best) <= 3 ? best : 0
}

// ---------------------------------------------------------------- the lesson

// Learn each letter of the name with the cups lit, then spell the name with no lights.

const MAX_LETTERS = 10
const MISSES_BEFORE_HINT = 2

export type Phase = "learn" | "spell" | "done"

export interface Reading {
  ok: boolean
  /** The letter the eggs really say, null when they say none. */
  says: string | null
  message: string
}

/** Why this name cannot be taught here, or null when it can. */
export function nameProblem(name: string): string | null {
  const n = name.trim()
  if (!n) return "Type your child's first name."
  if (!/^[a-z]+$/i.test(n)) return "This lesson only knows the letters A to Z, with no accents, spaces or hyphens."
  if (n.length > MAX_LETTERS) return `This lesson fits names of up to ${MAX_LETTERS} letters.`
  return null
}

export class Lesson {
  readonly name: string
  phase: Phase = "learn"
  /** The cup each of the six eggs is in, 0 for the tray. */
  readonly cupOf: number[] = [0, 0, 0, 0, 0, 0]
  private queue: string[]
  private index = 0
  private misses = 0
  private hinted: string[] = []

  constructor(name: string) {
    const problem = nameProblem(name)
    if (problem) throw new Error(problem)
    this.name = name.trim().toLowerCase()
    this.queue = [...new Set(this.name)]
  }

  /** The letter to build now, "" once the name is done. */
  get target(): string {
    return (this.phase === "learn" ? this.queue[this.index] : this.name[this.index]) ?? ""
  }

  /** Cups to light: always while learning, only after two misses while spelling. */
  get litCups(): number[] {
    const show = this.phase === "learn" || (this.phase === "spell" && this.misses >= MISSES_BEFORE_HINT)
    return show ? dotsOf(this.target) : []
  }

  /** The part of the name already spelled, in braille. */
  get written(): string {
    return this.phase === "learn" ? "" : nameToBraille(this.name.slice(0, this.index))
  }

  /** Letters of the name spelled so far without the cups lighting up. */
  get fromMemory(): number {
    return this.phase === "learn" ? 0 : this.index - this.hinted.length
  }

  get toPractice(): string[] {
    return [...new Set(this.hinted)]
  }

  /** The carton as a cell: bit 0 is cup 1. */
  get eggs(): number {
    return this.cupOf.reduce((m, cup) => (cup ? m | (1 << (cup - 1)) : m), 0)
  }

  /** Pinch a cup: an egg from the tray goes in, or the one there goes back. */
  toggleEgg(cup: number): void {
    if (!(Number.isInteger(cup) && cup >= 1 && cup <= 6)) throw new Error(`No cup ${cup}`)
    const inCup = this.cupOf.indexOf(cup)
    if (inCup >= 0) this.moveEgg(inCup, 0)
    else this.moveEgg(this.cupOf.indexOf(0), cup)
  }

  /** Drop an egg in a cup, or in the tray (0). A cup that already has an egg refuses it. */
  moveEgg(egg: number, cup: number): void {
    if (this.phase === "done" || (cup && this.cupOf.includes(cup))) return
    this.cupOf[egg] = cup
  }

  /** Reads the carton. Wrong eggs stay in place so the parent can fix them. */
  read(): Reading {
    if (this.phase === "done") throw new Error("The name is already written")
    const want = this.target
    const says = letterOf(this.eggs)
    if (says !== want) {
      this.misses++
      return {ok: false, says, message: this.missMessage(says, want)}
    }
    if (this.phase === "spell" && this.misses >= MISSES_BEFORE_HINT) this.hinted.push(want)
    this.cupOf.fill(0)
    this.misses = 0
    this.index++
    if (this.phase === "learn" && this.index === this.queue.length) this.startSpelling()
    else if (this.phase === "spell" && this.index === this.name.length) this.phase = "done"
    return {ok: true, says, message: `Yes, that is ${want.toUpperCase()}.`}
  }

  /** Teach only the letters that needed light, then spell the whole name again. */
  again(): void {
    this.queue = this.toPractice
    this.cupOf.fill(0)
    this.misses = 0
    this.index = 0
    this.phase = "learn"
    if (!this.queue.length) this.startSpelling()
  }

  private startSpelling(): void {
    this.phase = "spell"
    this.index = 0
    this.hinted = []
  }

  private missMessage(says: string | null, want: string): string {
    const W = want.toUpperCase()
    if (this.eggs === 0) return `The carton is empty. Put in the eggs for ${W}.`
    if (!says) return `That is not a letter yet. You need ${W}.`
    const S = says.toUpperCase()
    if (mirrorOf(want) === says) return `That says ${S}. ${W} is the same shape, flipped left to right.`
    return `That says ${S}. You need ${W}.`
  }
}
