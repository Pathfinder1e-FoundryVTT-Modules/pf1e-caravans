import {CaravanItemSheet} from "./caravan-item-sheet.mjs";

export class TravelerSheet extends CaravanItemSheet {
    static DEFAULT_OPTIONS = {
        window: {icon: "fa-solid fa-person-hiking"},
    };

    /** @override */
    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        context.representedActor = this.item.system.representedActor;
        return context;
    }

    /** @override */
    _getSubTypeLabels(context) {
        const {travelerRole, task} = context.labels;

        let status;
        if (this.item.system.isHero) status = _loc("PF1ECaravans.Hero");
        else if (this.item.system.isNPC) status = _loc("PF1ECaravans.NPC");

        return [status, task ? `${travelerRole} (${task})` : travelerRole];
    }

    /** @override */
    _getSubTypeChoices() {
        return pf1.registry.travelerRoles.getLabels({sort: false});
    }

    /** @override */
    _prepareDetails(context, options) {
        super._prepareDetails(context, options);

        const tasks = this.item.system.role?.tasks;
        if (tasks?.length) context.choices.task = Object.fromEntries(tasks.map(({id, name}) => [id, name]));
    }

    /** @override */
    _addSidebarFields(context) {
        super._addSidebarFields(context);

        const {system} = this.item;

        if (!system.isNPC) {
            context.sidebarFields.push(this._createNumberField("monthlyWage", "PF1ECaravans.Wage", {
                sort: 1000,
                unit: context.labels.standardCurrency,
                disabled: system.subType !== "custom"
            }));
        }

        if (!context.representedActor) {
            context.sidebarFields.push({
                name: "system.isNPC",
                label: _loc("PF1ECaravans.NPC"),
                value: system.isNPC,
                isBoolean: true,
                disabled: system.onlyParty,
                sort: 2000
            });
        }
    }
}
