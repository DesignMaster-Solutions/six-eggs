import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {SixEggsLeaf} from "./SixEggsLeaf"

// DC4: after M, A and Y no cup is lit. Two wrong readings light that letter.
@component
export class Dc4SpellingHasNoLights extends Scenario {
  async run(): Promise<void> {
    const t = new SixEggsLeaf()
    await t.freshStart()
    for (const c of ["m", "a", "y"]) await t.build(c)
    expect(t.lens.lesson.phase).toBe("spell")
    expect(t.lens.lesson.litCups.length).toBe(0)
    await t.pinch("ReadButton")
    expect(t.lens.lesson.litCups.length).toBe(0)
    await t.pinch("ReadButton")
    expect(t.lens.lesson.litCups.join()).toBe("1,3,4")
  }
}
