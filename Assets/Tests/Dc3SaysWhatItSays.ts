import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {SixEggsLeaf} from "./SixEggsLeaf"

// DC3: a wrong carton is read out, the flip is named, and the eggs stay. Uses the name Dev.
@component
export class Dc3SaysWhatItSays extends Scenario {
  async run(): Promise<void> {
    const t = new SixEggsLeaf()
    await t.freshStart()
    const name = t.lens.childName
    t.lens.childName = "Dev"
    t.lens.reset()
    try {
      await t.build("f")
      expect(t.cardShows("That says F. D is the same shape, flipped left to right.")).toBe(true)
      expect(t.lens.lesson.eggs).toBe(0b001011)
    } finally {
      t.lens.childName = name
      t.lens.reset()
    }
  }
}
