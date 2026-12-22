import {CaravanItemSheet} from "./caravan-item-sheet.mjs";

export class FeatSheet extends CaravanItemSheet {
    static DEFAULT_OPTIONS = {
        window: {icon: "fa-solid fa-book"},
    };

    /** @override */
    _getSubTypeChoices() {
        return {
            feat: _loc("PF1.Subtypes.Item.pf1e-caravans.feat.feat.one"),
            feature: _loc("PF1.Subtypes.Item.pf1e-caravans.feat.feature.one"),
        };
    }
}
