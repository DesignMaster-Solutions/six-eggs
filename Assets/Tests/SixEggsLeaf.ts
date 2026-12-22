// LEAF helpers. Every action is a real InteractionKit pinch or drag on an egg, a cup or a button;
// the Lens is only read for assertions, plus setName() to begin from a known state (the system keyboard does not open in Preview).
import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {DEFAULT_EVENT_TIMEOUT_MS, findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {SixEggs} from "../Scripts/SixEggs"
import {cupAt, dotsOf} from "../Scripts/SixEggsLesson"

const DRAG_MS = 700
const SETTLE_MS = 500

export class SixEggsLeaf extends DefaultLeafInteractor {
  constructor() {
    super("SixEggsLeaf")
    this.eventTimeoutMs = DEFAULT_EVENT_TIMEOUT_MS
  }

  get lens(): SixEggs {
    return findSceneObjectByName("SixEggs").getComponent(SixEggs.getTypeName()) as SixEggs
  }

  async freshStart(): Promise<void> {
    await sleep(800)
    this.lens.setName("Maya")
    await sleep(SETTLE_MS)
  }

  find(name: string): Interactable {
    const it = findInteractablesByName(name, undefined, true)[0]
    if (!it) throw new Error(`"${name}" not found or not enabled`)
    return it
  }

  async pinch(name: string): Promise<void> {
    await this.trigger(this.find(name))
    await sleep(250)
  }

  /** Drags egg n until it is over (x, z) of the carton, whatever the frame rate, then lets go. */
  async dragEgg(egg: number, x: number, z: number): Promise<void> {
    const it = this.find(`Egg_${egg}`)
    const t = it.getSceneObject().getTransform()
    const from = t.getLocalPosition()
    const total = new vec3(x - from.x, 0, z - from.z)
    const step = total.uniformScale(1 / 10)
    let steps = 0
    // LEAF adds the vector on every drag frame, so stop feeding it once the egg is there.
    const stop = it.onDragUpdate.add(() => {
      steps++
      if (steps >= 10) step.x = step.y = step.z = 0
    })
    try {
      await this.drag(it, step, DRAG_MS)
    } finally {
      stop()
    }
    await sleep(SETTLE_MS)
  }

  dragEggToCup(egg: number, cup: number): Promise<void> {
    const {x, z} = cupAt(cup)
    return this.dragEgg(egg, x, z)
  }

  /** Pinches the cups of a letter, then "Read it". */
  async build(letter: string): Promise<void> {
    for (const d of dotsOf(letter)) await this.pinch(`Cup_${d}`)
    await this.pinch("ReadButton")
  }

  /** The print letters on the strip above the card. */
  stripShows(): string {
    const strip = findSceneObjectByName("NameStrip")
    let s = ""
    for (let i = 0; i < strip.getChildrenCount(); i++) {
      s += (strip.getChild(i).getChild(0).getComponent("Component.Text") as Text).text
    }
    return s
  }

  /** Every string the card shows right now. */
  cardShows(s: string): boolean {
    const card = findSceneObjectByName("LetterCard")
    return ["Title", "Message"].some((n) => {
      for (let i = 0; i < card.getChildrenCount(); i++) {
        const c = card.getChild(i)
        if (c.name === n) return (c.getComponent("Component.Text") as Text).text.indexOf(s) >= 0
      }
      return false
    })
  }
}
