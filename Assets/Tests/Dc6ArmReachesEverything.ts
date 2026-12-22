import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {IKBodyInteractor} from "Leaf.lspkg/Interactors/interactor/ik/IKBodyInteractor"
import {SixEggsLeaf} from "./SixEggsLeaf"

const MAX_PINCH_TO_CENTER_CM = 3
const REACH_TIMEOUT_S = 15

// DC6: the arm model of a seated parent touches every egg, cup and button directly, ending within
// 3 cm of its centre. This is about reach; what each pinch does is covered by DC2 to DC5.
@component
export class Dc6ArmReachesEverything extends Scenario {
  async run(): Promise<void> {
    const t = new SixEggsLeaf()
    await t.freshStart()
    const body = new IKBodyInteractor()
    const report: string[] = []
    const reach = async (name: string, hand: "left" | "right"): Promise<void> => {
      const target = t.find(name)
      if (body[hand].isIndirect(target)) throw new Error(`${name} is beyond the ${hand} arm`)
      const center = target.getSceneObject().getTransform().getWorldPosition()
      const ikHand = (body[hand] as any)._hand
      let closest = Number.MAX_VALUE
      const watch = this.createEvent("UpdateEvent")
      watch.bind(() => {
        const p: vec3 | undefined = ikHand?.pinchEndpointWorld
        if (p) closest = Math.min(closest, p.distance(center))
      })
      // The arm has no timeout of its own: a reach that never lands must fail, not hang.
      const timer = this.createEvent("DelayedCallbackEvent")
      const timeout = new Promise<never>((_, reject) => {
        timer.bind(() => reject(new Error(`${name}: the ${hand} arm did not land in ${REACH_TIMEOUT_S} s`)))
        timer.reset(REACH_TIMEOUT_S)
      })
      try {
        await Promise.race([body.trigger(target, hand), timeout])
      } finally {
        timer.cancel()
        this.removeEvent(watch)
      }
      report.push(`${name} ${closest.toFixed(1)}`)
      expect(closest).toBeLessThan(MAX_PINCH_TO_CENTER_CM)
      await sleep(400)
    }
    try {
      for (let i = 1; i <= 6; i++) await reach(`Egg_${i}`, "right")
      for (let i = 1; i <= 6; i++) {
        t.lens.reset() // an empty carton, so the cup is there to be touched
        await sleep(300)
        await reach(`Cup_${i}`, i > 3 ? "right" : "left")
      }
      await reach("ReadButton", "right")
      await reach("StartOverButton", "left")
      await reach("NameButton", "right")
      print(`dc6 pinch to centre, cm: ${report.join(" | ")}`)
    } finally {
      body.destroy()
    }
  }
}
