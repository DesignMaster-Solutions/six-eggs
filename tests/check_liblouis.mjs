// Checks our 26 letters against liblouis, the open braille translator: node tests/check_liblouis.mjs
import assert from "node:assert/strict"
import {ALPHABET, dotsOf} from "../Assets/Scripts/SixEggsLesson.ts"

const URL = "https://raw.githubusercontent.com/liblouis/liblouis/master/tables/latinLetterDef6Dots.uti"
const res = await fetch(URL, {signal: AbortSignal.timeout(20000)})
assert.ok(res.ok, `liblouis table: HTTP ${res.status}`)
const theirs = Object.fromEntries([...(await res.text()).matchAll(/^lowercase ([a-z]) (\d+)/gm)].map((m) => [m[1], m[2]]))
const ours = Object.fromEntries(ALPHABET.map((c) => [c, dotsOf(c).join("")]))
assert.equal(Object.keys(theirs).length, 26)
assert.deepEqual(ours, theirs)
console.log("26 of 26 letters match liblouis")
