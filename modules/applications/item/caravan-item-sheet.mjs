import {MODULE_ID} from "../../_moduleId.mjs";
import {GRANTED_ID} from "../../dataModels/item/caravan-item-model.mjs";
import {migrateItem} from "../../migration.mjs";

const TEMPLATES = `modules/${MODULE_ID}/templates/item`;
const SYSTEM_TEMPLATES = "systems/pf1/templates";

/**
 * Common base of all caravan item sheets.
 */
export class CaravanItemSheet extends pf1.applications.item.abstract.ItemSheetPF {
    static DEFAULT_OPTIONS = {
        classes: ["caravan-item"],
        actions: {
            migrate: this._onMigrate,
        },
    };

    static PARTS = {
        ...super.PARTS,
        header: {
            template: `${TEMPLATES}/header.hbs`,
            templates: [
                `${SYSTEM_TEMPLATES}/internal/content-source-view.hbs`,
                `${SYSTEM_TEMPLATES}/internal/header-notifications.hbs`,
                `${SYSTEM_TEMPLATES}/items/parts/item-summary.hbs`,
            ],
        },
        sidebar: {
            template: `${TEMPLATES}/sidebar.hbs`,
            templates: super.PARTS.sidebar.templates,
        },
        description: {
            ...super.PARTS.description,
            template: `${SYSTEM_TEMPLATES}/items/tabs/immaterial-description.hbs`,
            templates: [`${SYSTEM_TEMPLATES}/items/parts/item-instructions.hbs`],
        },
        details: {
            template: `${TEMPLATES}/details.hbs`,
            templates: [
                `${SYSTEM_TEMPLATES}/items/parts/item-tags.hbs`,
                `${SYSTEM_TEMPLATES}/items/parts/item-tag.hbs`,
            ],
            scrollable: [""],
        },
    };

    /**
     * Labels displayed below the item's type
     *
     * @param {object} context - Rendering context
     * @returns {string[]}
     */
    _getSubTypeLabels(context) {
        return [context.labels.type];
    }

    /**
     * Options of the item's sub-type selection
     *
     * @returns {Record<string, string>|null}
     */
    _getSubTypeChoices() {
        return null;
    }

    /** Number input displayed in the sidebar. */
    _createNumberField(name, label, options = {}) {
        return {
            name: `system.${name}`,
            id: `data-${name.replaceAll(".", "-")}`,
            label: _loc(label),
            value: foundry.utils.getProperty(this.item.system, name) ?? 0,
            isNumber: true,
            constraints: {min: 0},
            ...options
        };
    }

    /** @override */
    _prepareSidebarContext(context, options) {
        super._prepareSidebarContext(context, options);
        context.subTypeLabels = this._getSubTypeLabels(context).filter(label => label);
    }

    /** @override */
    _prepareDetails(context, options) {
        super._prepareDetails(context, options);
        context.choices.subType = this._getSubTypeChoices();
    }

    /** @override */
    _prepareChangesContext(context, options) {
        super._prepareChangesContext(context, options);

        // Notes granted by the item's role or type can't be edited
        for (const id of Object.keys(context.contextNotes ?? {})) {
            if (id.startsWith(GRANTED_ID)) delete context.contextNotes[id];
        }
    }

    /**
     * The system does not migrate item types provided by modules.
     *
     * @this {CaravanItemSheet}
     */
    static async _onMigrate() {
        await migrateItem(this.item);
        ui.notifications.success("PF1.Migration.Dialog.Completed", {localize: true});
    }
}
