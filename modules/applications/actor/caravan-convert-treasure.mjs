import {MODULE_ID} from "../../_moduleId.mjs";
import {CaravanDialog} from "./caravan-dialog.mjs";

export class CaravanConvertTreasure extends CaravanDialog {
    static DEFAULT_OPTIONS = {
        window: {icon: "fa-solid fa-coins"},
        form: {handler: this._onSubmitConvert},
    };

    static PARTS = {
        form: {template: `modules/${MODULE_ID}/templates/apps/caravan-convert-treasure.hbs`},
        footer: {template: "templates/generic/form-footer.hbs"},
    };

    get title() {
        return `${_loc("PF1ECaravans.ConvertTreasureToGold")}: ${this.actor.name}`;
    }

    async _prepareContext(options) {
        const {system} = this.actor;
        const treasure = system.convertibleItems;

        return {
            ...(await super._prepareContext(options)),
            description: _loc("PF1ECaravans.ConvertTreasureDescription", {
                treasureCount: treasure.reduce((total, item) => total + item.system.quantity, 0),
                ...pf1.utils.currency.split(system.getTreasureValue(treasure), {pad: true})
            }),
            buttons: [{type: "submit", label: "PF1ECaravans.ConvertTreasureToGold", icon: "fa-solid fa-coins"}]
        };
    }

    /** @this {CaravanConvertTreasure} */
    static async _onSubmitConvert(event, form, formData) {
        await this.actor.system.convertTreasure(formData.object);
    }
}
