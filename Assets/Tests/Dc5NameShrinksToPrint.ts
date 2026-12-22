import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {SixEggsLeaf} from "./SixEggsLeaf"

// DC5: MAYA from memory gives 4 of 4, and the name ends at printed size.
@component
export class Dc5NameShrinksToPrint extends Scenario {
  async run(): Promise<void> {
    const t = new SixEggsLeaf()
    await t.freshStart()
    for (const c of ["m", "a", "y", "m", "a", "y", "a"]) await t.build(c)
    expect(t.cardShows("4 of 4 letters from memory")).toBe(true)
    expect(t.lens.finaleScale()).toBeGreaterThan(10)
    await sleep(6000)
    expect(t.lens.finaleScale()).toBe(1)
  }
}
