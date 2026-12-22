// How often does one wrong egg turn a letter into a different real letter? node tests/one_egg_wrong.mjs
import {ALPHABET, letterOf, maskOf, mirrorOf} from "../Assets/Scripts/SixEggsLesson.ts"

let real = 0
for (const c of ALPHABET) for (let bit = 0; bit < 6; bit++) if (letterOf(maskOf(c) ^ (1 << bit))) real++
const total = ALPHABET.length * 6
const mirrored = ALPHABET.filter(mirrorOf)
console.log(`${real} of ${total} one-egg mistakes (${Math.round((100 * real) / total)}%) spell another letter`)
console.log(`${mirrored.length} of 26 letters turn into another letter when flipped left to right: ${mirrored.join(" ")}`)
