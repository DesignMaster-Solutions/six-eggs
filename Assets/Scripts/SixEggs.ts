// Six Eggs, the Lens: builds the carton, the eggs, the card and the buttons, turns pinches and drags
// into Lesson calls, and draws what the Lesson says. The rules live in SixEggsLesson.ts.
// Units are cm. The eye is at the origin and the table top is at TABLE_Y.
import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {TargetingMode} from "InteractionKit.lspkg/Core/Interactor/Interactor"
import {InteractorEvent} from "InteractionKit.lspkg/Core/Interactor/InteractorEvent"
import {BackPlate} from "UIKit.lspkg/Scripts/BackPlate"
import {RectangleButton} from "UIKit.lspkg/Scripts/Components/Button/RectangleButton"
import {CUP_CM, cupAt, Lesson, nameProblem, nearestCup, printedLayout} from "./SixEggsLesson"

require("LensStudio:TextInputModule")

const BOX_MESH = requireAsset("../Meshes/Box.mesh") as RenderMesh
const UNLIT = requireAsset("../Materials/Unlit.mat") as Material

const TABLE_Y = -40
const CARTON = new vec3(0, TABLE_Y, -50)
const TRAY_X = 13 // tray centre, from the carton centre
const CARTON_H = 1.6
const EGG_CM = new vec3(3.6, 4.6, 3.6)
const EGG_Y = CARTON_H + 1.4 // egg centre when it sits in a cup or in the tray
const LIFT_CM = 3
const TAP_CM = 0.8 // moved less than this: a pinch, not a drag
const PRINTED_DOT = 0.62 // dot width over dot spacing, as in printed braille
const SHRINK_WAIT_S = 1.5
const SHRINK_S = 3

const SHELL = new vec3(1, 0.93, 0.82)
const PULP = new vec3(0.36, 0.38, 0.42)
const CUP = new vec3(0.18, 0.19, 0.22)
const GLOW = new vec3(1, 0.62, 0.12)
const WHITE = new vec3(1, 1, 1)
const AMBER = new vec3(1, 0.78, 0.35)
const DIM = new vec3(0.5, 0.52, 0.56)

const rad = (deg: number): number => (deg * Math.PI) / 180

@component
export class SixEggs extends BaseScriptComponent {
  @input
  @hint("The child's first name: letters A to Z, up to 10")
  childName: string = "Maya"

  lesson!: Lesson
  private eggMesh!: RenderMesh
  private carton!: SceneObject
  private eggs: SceneObject[] = []
  private cups: {obj: SceneObject; disc: RenderMeshVisual; hover: boolean}[] = []
  private held = -1
  private title!: Text
  private message!: Text
  private strip!: SceneObject
  private written = -1
  private finale: SceneObject | null = null
  private finaleStart = 0
  private readButton!: SceneObject
  private againButton!: SceneObject
  private resetButton!: SceneObject
  private nameButton!: SceneObject
  private note = ""

  onAwake(): void {
    this.lesson = new Lesson(this.childName)
    this.eggMesh = buildEgg()
    this.buildTable()
    this.buildCard()
    this.readButton = this.button("ReadButton", "Read it", new vec3(0, TABLE_Y + 3, -34), 12, () => this.onRead())
    this.againButton = this.button("AgainButton", "Again", new vec3(0, TABLE_Y + 3, -34), 12, () => this.onAgain())
    this.resetButton = this.button("StartOverButton", "Start over", new vec3(-17, TABLE_Y + 3, -38), 13, () => this.reset())
    this.nameButton = this.button("NameButton", "Child's name", new vec3(17, TABLE_Y + 3, -38), 13, () => this.askName())
    // UIKit finishes its own start-up on enabled objects, so hide things only after the first frame.
    let started = false
    this.createEvent("UpdateEvent").bind(() => {
      if (!started) {
        started = true
        this.render()
      }
      this.tick()
    })
  }

  // ------------------------------------------------------------ what the parent does

  reset(): void {
    this.lesson = new Lesson(this.childName)
    this.written = -1 // the strip may still show another name
    this.note = ""
    this.render()
  }

  /** Starts the lesson over with this name. One it cannot teach leaves the lesson alone and says why. */
  setName(name: string): void {
    const problem = nameProblem(name)
    if (problem) {
      this.note = problem
      this.render()
      return
    }
    this.childName = name.trim()
    this.reset()
  }

  /** The system keyboard. Closing it without Done changes nothing. */
  private askName(): void {
    let typed = ""
    const o = new TextInputSystem.KeyboardOptions()
    o.enablePreview = true
    o.keyboardType = TextInputSystem.KeyboardType.Text
    o.returnKeyType = TextInputSystem.ReturnKeyType.Done
    o.onTextChanged = (text) => (typed = text)
    o.onReturnKeyPressed = () => {
      global.textInputSystem.dismissKeyboard()
      this.setName(typed)
    }
    global.textInputSystem.requestKeyboard(o)
  }

  private onRead(): void {
    const said = this.lesson.read().message
    this.note = this.lesson.phase === "done" ? "" : said // the ending has its own message
    this.render()
  }

  private onAgain(): void {
    this.lesson.again()
    this.note = ""
    this.render()
  }

  private pinchCup(cup: number): void {
    this.lesson.toggleEgg(cup)
    this.render()
  }

  /** Pinch and drag an egg over the table. A pinch without a drag takes an egg out of its cup. */
  private makeDraggable(egg: number, it: Interactable): void {
    const t = this.eggs[egg].getTransform()
    let from = vec3.zero()
    let moved = 0
    it.onTriggerStart.add((e) => {
      const p = this.tablePoint(e)
      if (this.held >= 0 || !p) return
      this.held = egg
      from = p
      moved = 0
    })
    it.onTriggerUpdate.add((e) => {
      const p = this.held === egg ? this.tablePoint(e) : null
      if (!p) return
      moved = Math.max(moved, p.distance(from))
      if (moved < TAP_CM) return
      const home = this.restingPlace(egg)
      t.setLocalPosition(new vec3(home.x + p.x - from.x, EGG_Y + LIFT_CM, home.z + p.z - from.z))
    })
    const letGo = () => {
      if (this.held !== egg) return
      this.held = -1
      const p = t.getLocalPosition()
      this.lesson.moveEgg(egg, moved < TAP_CM ? 0 : nearestCup(p.x, p.z))
      this.render()
    }
    it.onTriggerEnd.add(letGo)
    it.onTriggerEndOutside.add(letGo)
    it.onTriggerCanceled.add(letGo)
  }

  /** Where the hand points on the plane of the eggs, or the hand itself when it is touching them. */
  private tablePoint(e: InteractorEvent): vec3 | null {
    const s = e.interactor.startPoint
    const d = e.interactor.direction
    if (!s) return null
    let world = s
    if (e.interactor.activeTargetingMode !== TargetingMode.Direct) {
      if (!d || d.y > -0.05) return null
      world = s.add(d.uniformScale((TABLE_Y + EGG_Y - s.y) / d.y))
    }
    return this.carton.getTransform().getInvertedWorldTransform().multiplyPoint(world)
  }

  // ------------------------------------------------------------ what the parent sees

  private render(): void {
    const l = this.lesson
    const done = l.phase === "done"
    const T = l.target.toUpperCase()
    const NAME = l.name.toUpperCase()

    this.carton.enabled = !done
    this.readButton.enabled = !done
    this.againButton.enabled = done && l.toPractice.length > 0
    this.cups.forEach((c, i) => {
      // An egg in the cup is the thing to pinch, so the cup stops being one.
      c.obj.getComponent("Physics.ColliderComponent").enabled = l.cupOf.indexOf(i + 1) < 0
    })

    if (done) {
      this.title.text = `${NAME}: ${l.fromMemory} of ${NAME.length} letters from memory`
      this.message.text = this.note || "This is the size your child reads, with a fingertip. You read it by eye."
    } else {
      this.title.text = l.phase === "learn" ? `This is ${T}` : `Spell ${NAME}: now ${T}`
      const idle = l.phase === "learn" ? "Put an egg in each lit cup, then pinch Read it." : "No lights now. Build it from memory."
      this.message.text = this.note || idle
    }

    const count = l.phase === "learn" ? 0 : l.written.length
    if (count !== this.written) this.buildStrip(count)
    if (done && !this.finale) this.startFinale()
    if (!done && this.finale) {
      this.finale.destroy()
      this.finale = null
    }
  }

  private tick(): void {
    const k = Math.min(1, getDeltaTime() * 12)
    this.eggs.forEach((o, i) => {
      if (i === this.held) return
      const t = o.getTransform()
      t.setLocalPosition(vec3.lerp(t.getLocalPosition(), this.restingPlace(i), k))
    })
    const lit = this.lesson.litCups
    const pulse = 0.8 + 0.2 * Math.sin(getTime() * 4)
    this.cups.forEach((c, i) => {
      const base = lit.indexOf(i + 1) >= 0 ? GLOW.uniformScale(pulse) : CUP
      paint(c.disc, c.hover ? base.add(new vec3(0.15, 0.15, 0.15)) : base)
    })
    if (this.finale) this.finale.getTransform().setLocalScale(vec3.one().uniformScale(this.finaleScale()))
  }

  /** Lives in the carton's space. The tray repeats the 2 x 3 layout to the right. */
  private restingPlace(egg: number): vec3 {
    const cup = this.lesson.cupOf[egg]
    const {x, z} = cupAt(cup || egg + 1)
    return new vec3(cup ? x : x + TRAY_X, EGG_Y, z)
  }

  // ------------------------------------------------------------ the ending

  /** The whole name on the table, built at printed size (cm) and scaled up to eggs, then let down to 1. */
  private startFinale(): void {
    const dots = printedLayout(this.lesson.name)
    const width = Math.max(...dots.map((d) => d.xMm)) / 10
    this.finale = child(this.sceneObject, "NameInEggs", new vec3(0, TABLE_Y + 0.1, CARTON.z))
    dots.forEach((d) => {
      const o = child(this.finale!, "Dot", new vec3(d.xMm / 10 - width / 2, 0, d.yMm / 10 - 0.234))
      o.getTransform().setLocalScale(vec3.one().uniformScale(PRINTED_DOT * 0.234))
      this.mesh(o, this.eggMesh, SHELL)
    })
    this.finaleBig = Math.min(CUP_CM / 0.234, 50 / width)
    this.finaleStart = getTime()
  }
  private finaleBig = 1

  /** 1 is printed size. */
  finaleScale(): number {
    const p = Math.min(1, Math.max(0, (getTime() - this.finaleStart - SHRINK_WAIT_S) / SHRINK_S))
    return Math.pow(this.finaleBig, 1 - p * p * (3 - 2 * p)) // even steps of size look like a steady shrink
  }

  // ------------------------------------------------------------ building

  private buildTable(): void {
    this.carton = child(this.sceneObject, "Carton", CARTON)
    this.box(this.carton, "Base", new vec3(0, CARTON_H / 2, 0), new vec3(10, CARTON_H, 15), PULP)
    this.box(this.carton, "Tray", new vec3(TRAY_X, 0.3, 0), new vec3(10, 0.6, 15), CUP)
    for (let cup = 1; cup <= 6; cup++) {
      const {x, z} = cupAt(cup)
      const obj = child(this.carton, `Cup_${cup}`, new vec3(x, CARTON_H, z))
      const disc = child(obj, "Disc", new vec3(0, 0, 0))
      disc.getTransform().setLocalScale(new vec3(4, 0.4, 4))
      const c = {obj, disc: this.mesh(disc, this.eggMesh, CUP), hover: false}
      const it = this.target(obj, new vec3(4.4, 2, 4.4))
      it.onHoverEnter.add(() => (c.hover = true))
      it.onHoverExit.add(() => (c.hover = false))
      it.onTriggerEnd.add(() => this.pinchCup(cup))
      this.cups.push(c)
    }
    for (let i = 0; i < 6; i++) {
      const o = child(this.carton, `Egg_${i + 1}`, this.restingPlace(i))
      const shell = child(o, "Shell", vec3.zero())
      shell.getTransform().setLocalScale(EGG_CM)
      const v = this.mesh(shell, this.eggMesh, SHELL)
      const it = this.target(o, new vec3(4.2, 4.6, 4.2))
      it.onHoverEnter.add(() => paint(v, WHITE))
      it.onHoverExit.add(() => paint(v, SHELL))
      this.eggs.push(o)
      this.makeDraggable(i, it)
    }
  }

  private buildCard(): void {
    const card = child(this.sceneObject, "LetterCard", new vec3(0, -28, -63), -28)
    card.createComponent("Component.Canvas")
    const plate = card.createComponent(BackPlate.getTypeName()) as BackPlate
    plate.size = new vec2(34, 10)
    this.title = this.text(card, "Title", new vec3(0, 2.2, 0.7), 32, 3.4, 105, WHITE)
    this.message = this.text(card, "Message", new vec3(0, -1.8, 0.7), 32, 4.6, 72, AMBER)
    this.strip = child(card, "NameStrip", new vec3(0, 9, 0.7))
  }

  /** One slot per letter: the print letter, and above it the braille once it is spelled. */
  private buildStrip(count: number): void {
    this.written = count
    for (let i = this.strip.getChildrenCount() - 1; i >= 0; i--) this.strip.getChild(i).destroy()
    const name = this.lesson.name
    const pitch = 3.4
    const x0 = (-(name.length - 1) / 2) * pitch
    ;[...name].forEach((c, i) => {
      const slot = child(this.strip, `Slot_${i + 1}`, new vec3(x0 + i * pitch, 0, 0))
      this.text(slot, "Print", new vec3(0, -1.6, 0), pitch, 2, 72, i < count ? WHITE : DIM).text = c.toUpperCase()
      if (i >= count) return
      printedLayout(c).forEach((d) => {
        const o = child(slot, "Dot", new vec3((d.xMm / 2.34 - 0.5) * 1.1, 2.4 - (d.yMm / 2.34) * 1.1, 0))
        o.getTransform().setLocalScale(vec3.one().uniformScale(0.85))
        this.mesh(o, this.eggMesh, SHELL)
      })
    })
  }

  private button(name: string, label: string, pos: vec3, width: number, press: () => void): SceneObject {
    const o = child(this.sceneObject, name, pos, -50)
    o.createComponent("Component.Canvas")
    const b = o.createComponent(RectangleButton.getTypeName()) as RectangleButton
    b.size = new vec3(width, 5, 1)
    b.onTriggerUp.add(press)
    this.text(o, "Label", new vec3(0, 0, 0.6), width - 0.6, 5, 72, WHITE).text = label
    return o
  }

  private target(o: SceneObject, size: vec3): Interactable {
    const col = o.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createBoxShape()
    shape.size = size
    col.shape = shape
    col.fitVisual = false
    return o.createComponent(Interactable.getTypeName()) as Interactable
  }

  private box(parent: SceneObject, name: string, pos: vec3, size: vec3, color: vec3): void {
    const o = child(parent, name, pos)
    o.getTransform().setLocalScale(size)
    this.mesh(o, BOX_MESH, color)
  }

  private mesh(o: SceneObject, mesh: RenderMesh, color: vec3): RenderMeshVisual {
    const v = o.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    v.mesh = mesh
    v.mainMaterial = UNLIT.clone()
    paint(v, color)
    return v
  }

  private text(parent: SceneObject, name: string, pos: vec3, w: number, h: number, size: number, color: vec3): Text {
    const t = child(parent, name, pos).createComponent("Component.Text") as Text
    t.size = size
    t.depthTest = true
    t.horizontalAlignment = HorizontalAlignment.Center
    t.verticalAlignment = VerticalAlignment.Center
    t.horizontalOverflow = HorizontalOverflow.Wrap
    t.verticalOverflow = VerticalOverflow.Shrink
    t.layoutRect = Rect.create(-w / 2, w / 2, -h / 2, h / 2)
    t.textFill.color = new vec4(color.x, color.y, color.z, 1)
    return t
  }
}

function child(parent: SceneObject, name: string, pos: vec3, tiltDeg: number = 0): SceneObject {
  const o = global.scene.createSceneObject(name)
  o.setParent(parent)
  o.getTransform().setLocalPosition(pos)
  if (tiltDeg) o.getTransform().setLocalRotation(quat.fromEulerAngles(rad(tiltDeg), 0, 0))
  return o
}

function paint(v: RenderMeshVisual, c: vec3): void {
  v.mainMaterial.mainPass.baseColor = new vec4(c.x, c.y, c.z, 1)
}

/** An egg 1 cm across and 1 cm tall (scale it to size): a sphere that narrows toward the top. */
function buildEgg(): RenderMesh {
  const RINGS = 16
  const SIDES = 24
  const b = new MeshBuilder([
    {name: "position", components: 3},
    {name: "normal", components: 3, normalized: true}
  ])
  b.topology = MeshTopology.Triangles
  b.indexType = MeshIndexType.UInt16
  const v: number[] = []
  const idx: number[] = []
  for (let r = 0; r <= RINGS; r++) {
    const a = (r / RINGS) * Math.PI
    const y = Math.cos(a)
    const w = Math.sin(a) * (1 - 0.14 * y)
    for (let s = 0; s <= SIDES; s++) {
      const u = (s / SIDES) * 2 * Math.PI
      v.push((w * Math.cos(u)) / 2, y / 2, (w * Math.sin(u)) / 2, Math.sin(a) * Math.cos(u), y, Math.sin(a) * Math.sin(u))
      if (r === RINGS || s === SIDES) continue
      const i = r * (SIDES + 1) + s
      idx.push(i, i + 1, i + SIDES + 1, i + 1, i + SIDES + 2, i + SIDES + 1)
    }
  }
  b.appendVerticesInterleaved(v)
  b.appendIndices(idx)
  b.updateMesh()
  return b.getMesh()
}
