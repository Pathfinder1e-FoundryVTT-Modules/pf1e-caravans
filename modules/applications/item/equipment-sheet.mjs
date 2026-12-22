import {CaravanItemSheet} from "./caravan-item-sheet.mjs";

export class EquipmentSheet extends CaravanItemSheet {
    static DEFAULT_OPTIONS = {
        window: {icon: "fa-solid fa-box"},
    };

    /** @override */
    _addSidebarFields(context) {
        super._addSidebarFields(context);

        context.sidebarFields.push(
            this._createNumberField("quantity", "PF1.Quantity", {sort: 1000}),
            this._createNumberField("units.value", "PF1ECaravans.CargoUnits", {sort: 2000}),
            this._createNumberField("price", "PF1.Price.Label", {sort: 3000, unit: context.labels.standardCurrency}),
        );
    }
}
