import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {SixEggsLeaf} from "./SixEggsLeaf"

// DC2: a drag puts an egg in a cup and takes it out; pinching the cup or its egg does the same.
@component
export class Dc2EggsGoInAndOut extends Scenario {
  async run(): Promise<void> {
    const t = new SixEggsLeaf()
    await t.freshStart()
    await t.dragEggToCup(1, 4)
    expect(t.lens.lesson.cupOf.join()).toBe("4,0,0,0,0,0")
    await t.dragEggToCup(1, 2)
    expect(t.lens.lesson.cupOf.join()).toBe("2,0,0,0,0,0")
    await t.dragEgg(1, 13, 0)
    expect(t.lens.lesson.eggs).toBe(0)
    await t.pinch("Cup_3")
    expect(t.lens.lesson.cupOf.join()).toBe("3,0,0,0,0,0")
    await sleep(400)
    await t.pinch("Egg_1")
    expect(t.lens.lesson.eggs).toBe(0)
  }
}
