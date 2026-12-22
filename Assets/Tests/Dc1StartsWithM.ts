import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {SixEggsLeaf} from "./SixEggsLeaf"

// DC1: the card asks for M and cups 1, 3 and 4 are the lit ones.
@component
export class Dc1StartsWithM extends Scenario {
  async run(): Promise<void> {
    const t = new SixEggsLeaf()
    await t.freshStart()
    expect(t.cardShows("This is M")).toBe(true)
    expect(t.lens.lesson.litCups.join()).toBe("1,3,4")

    // Another child's name restarts the lesson; one it cannot write changes nothing and says why.
    t.lens.setName("Theo")
    expect(t.cardShows("This is T")).toBe(true)
    expect(t.stripShows()).toBe("THEO")
    t.lens.setName("Zoë")
    expect(t.cardShows("This is T")).toBe(true)
    expect(t.cardShows("no accents")).toBe(true)
  }
}
