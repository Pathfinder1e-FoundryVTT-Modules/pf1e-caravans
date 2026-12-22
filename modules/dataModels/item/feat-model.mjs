import {ITEM_TYPES} from "../../_moduleId.mjs";
import {CaravanItemModel} from "./caravan-item-model.mjs";

export class FeatModel extends CaravanItemModel {
    static metadata = Object.freeze({
        ...super.metadata,
        type: ITEM_TYPES.feat,
        label: `TYPES.Item.${ITEM_TYPES.feat}`,
    });

    static defineSchema() {
        return super.defineSchema({subType: "feat"});
    }
}
