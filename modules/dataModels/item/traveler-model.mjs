import {ITEM_TYPES} from "../../_moduleId.mjs";
import {CaravanItemModel} from "./caravan-item-model.mjs";

export class TravelerModel extends CaravanItemModel {
    static metadata = Object.freeze({
        ...super.metadata,
        type: ITEM_TYPES.traveler,
        label: `TYPES.Item.${ITEM_TYPES.traveler}`,
    });

    static defineSchema() {
        const fields = foundry.data.fields;
        return {
            ...super.defineSchema({subType: "passenger"}),
            monthlyWage: new fields.NumberField({required: false, initial: 0}),
            task: new fields.StringField(),
            actorId: new fields.StringField(),
            isNPC: new fields.BooleanField({required: false, initial: false}),
        };
    }

    /**
     * The registry entry of the traveler's role.
     *
     * @type {TravelerRole|undefined}
     */
    get role() {
        return pf1.registry.travelerRoles.get(this.subType);
    }

    /**
     * Details of the task the traveler is performing, if its role has any.
     *
     * @type {object|undefined}
     */
    get taskDetails() {
        const tasks = this.role?.tasks ?? [];
        return tasks.find(task => task.id === this.task) ?? tasks[0];
    }

    /**
     * The actor this traveler represents. An index entry if the actor is located in a compendium.
     *
     * @type {Actor|object|null}
     */
    get representedActor() {
        if (!this.actorId) return null;
        return fromUuidSync(this.actorId, {strict: false}) ?? null;
    }

    /** @override */
    get grantedChanges() {
        return [...(this.role?._changes ?? []), ...(this.taskDetails?._changes ?? [])];
    }

    /** @override */
    get grantedContextNotes() {
        return [...(this.role?._contextNotes ?? []), ...(this.taskDetails?._contextNotes ?? [])];
    }

    prepareBaseData() {
        const {role, taskDetails} = this;

        this.onlyParty = role?.onlyParty ?? false;
        this.task = taskDetails?.id;
        this.taskName = taskDetails?.name;

        this.isNPC = Boolean(this.actorId || this.onlyParty || this._source.isNPC);
        this.monthlyWage = this.isNPC ? 0 : (role?.monthlyWage ?? this._source.monthlyWage ?? 0);

        const actor = this.representedActor;
        this.isHero = Boolean(actor);
        if (actor) {
            this.parent.name = actor.name;
            this.parent.img = actor.img;
        }

        super.prepareBaseData();
    }

    /** @override */
    getLabels(labels, options) {
        super.getLabels?.(labels, options);

        labels.travelerRole = this.role?.name ?? "";
        labels.task = this.taskName;
    }
}
