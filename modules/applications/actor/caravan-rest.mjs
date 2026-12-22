import {MODULE_ID} from "../../_moduleId.mjs";
import {CaravanDialog} from "./caravan-dialog.mjs";

export class CaravanRestDialog extends CaravanDialog {
    static DEFAULT_OPTIONS = {
        window: {icon: "fa-solid fa-bed"},
        form: {handler: this._onSubmitRest},
    };

    static PARTS = {
        form: {template: `modules/${MODULE_ID}/templates/apps/caravan-rest.hbs`},
        footer: {template: "templates/generic/form-footer.hbs"},
    };

    get title() {
        return `${_loc("PF1.Rest.Verb")}: ${this.actor.name}`;
    }

    async _prepareContext(options) {
        return {
            ...(await super._prepareContext(options)),
            buttons: [{type: "submit", label: "PF1.Rest.Verb", icon: "fa-solid fa-bed"}]
        };
    }

    /** @this {CaravanRestDialog} */
    static async _onSubmitRest(event, form, formData) {
        await this.actor.system.performRest(formData.object);
    }
}
