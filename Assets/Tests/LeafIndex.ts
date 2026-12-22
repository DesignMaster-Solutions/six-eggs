import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {Dc1StartsWithM} from "./Dc1StartsWithM"
import {Dc2EggsGoInAndOut} from "./Dc2EggsGoInAndOut"
import {Dc3SaysWhatItSays} from "./Dc3SaysWhatItSays"
import {Dc4SpellingHasNoLights} from "./Dc4SpellingHasNoLights"
import {Dc5NameShrinksToPrint} from "./Dc5NameShrinksToPrint"
import {Dc6ArmReachesEverything} from "./Dc6ArmReachesEverything"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "dc1-starts-with-m", typename: Dc1StartsWithM.getTypeName()},
    {id: "dc2-eggs-go-in-and-out", typename: Dc2EggsGoInAndOut.getTypeName()},
    {id: "dc3-says-what-it-says", typename: Dc3SaysWhatItSays.getTypeName()},
    {id: "dc4-spelling-has-no-lights", typename: Dc4SpellingHasNoLights.getTypeName()},
    {id: "dc5-name-shrinks-to-print", typename: Dc5NameShrinksToPrint.getTypeName()},
    {id: "dc6-arm-reaches-everything", typename: Dc6ArmReachesEverything.getTypeName()}
  ]
}
