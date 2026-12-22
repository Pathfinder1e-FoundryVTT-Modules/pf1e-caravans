import {ITEM_TYPES} from "../../_moduleId.mjs";
import {CaravanItemModel} from "./caravan-item-model.mjs";

export class WagonModel extends CaravanItemModel {
    static metadata = Object.freeze({
        ...super.metadata,
        type: ITEM_TYPES.wagon,
        label: `TYPES.Item.${ITEM_TYPES.wagon}`,
    });

    static defineSchema() {
        const fields = foundry.data.fields;
        const optionalNumber = () => new fields.NumberField({required: false, initial: undefined});
        return {
            ...super.defineSchema({subType: "coveredWagon"}),
            cost: optionalNumber(),
            hp: optionalNumber(),
            capacity: new fields.SchemaField({
                traveler: optionalNumber(),
                cargo: optionalNumber()
            }),
            max: optionalNumber(),
            consumption: optionalNumber(),
        };
    }

    /**
     * The registry entry of the wagon's type.
     *
     * @type {WagonType|undefined}
     */
    get wagonType() {
        return pf1.registry.wagonTypes.get(this.subType);
    }

    /** @override */
    get grantedChanges() {
        return this.wagonType?._changes ?? [];
    }

    /** @override */
    get grantedContextNotes() {
        return this.wagonType?._contextNotes ?? [];
    }

    prepareBaseData() {
        const {wagonType, _source: source} = this;

        // Values of the wagon type take precedence over the ones stored in the item
        for (const key of ["cost", "hp", "consumption"]) {
            this[key] = wagonType?.[key] ?? source[key] ?? 0;
        }
        for (const key of ["traveler", "cargo"]) {
            this.capacity[key] = wagonType?.capacity[key] ?? source.capacity?.[key] ?? 0;
        }

        super.prepareBaseData();
    }

    /** @override */
    getLabels(labels, options) {
        super.getLabels?.(labels, options);

        labels.wagonType = this.wagonType?.name ?? "";
    }
}
