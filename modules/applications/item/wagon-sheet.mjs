import {CaravanItemSheet} from "./caravan-item-sheet.mjs";

export class WagonSheet extends CaravanItemSheet {
    static DEFAULT_OPTIONS = {
        window: {icon: "fa-solid fa-caravan"},
    };

    /** @override */
    _getSubTypeLabels(context) {
        return [context.labels.wagonType];
    }

    /** @override */
    _getSubTypeChoices() {
        return pf1.registry.wagonTypes.getLabels({sort: false});
    }

    /** @override */
    _addSidebarFields(context) {
        super._addSidebarFields(context);

        // Values are defined by the type of the wagon
        const disabled = this.item.system.subType !== "custom";
        context.sidebarFields.push(
            this._createNumberField("consumption", "PF1ECaravans.Statistics.Consumption", {sort: 1000, disabled}),
            this._createNumberField("capacity.traveler", "PF1ECaravans.Travelers", {sort: 2000, disabled}),
            this._createNumberField("capacity.cargo", "PF1ECaravans.Cargo", {sort: 3000, disabled}),
            this._createNumberField("cost", "PF1.Price.Label", {
                sort: 4000,
                disabled,
                unit: context.labels.standardCurrency
            }),
            this._createNumberField("hp", "PF1.Health.HitPoints.Label", {sort: 5000, disabled}),
        );
    }
}
