import {ITEM_TYPES} from "../../_moduleId.mjs";
import {CaravanItemModel} from "./caravan-item-model.mjs";

export class EquipmentModel extends CaravanItemModel {
    static metadata = Object.freeze({
        ...super.metadata,
        type: ITEM_TYPES.equipment,
        label: `TYPES.Item.${ITEM_TYPES.equipment}`,
    });

    static defineSchema() {
        const fields = foundry.data.fields;
        return {
            ...super.defineSchema(),
            quantity: new fields.NumberField({required: true, initial: 1}),
            units: new fields.SchemaField({
                value: new fields.NumberField({required: true, initial: 1})
            }),
            price: new fields.NumberField({required: true, initial: 0}),
        };
    }

    prepareBaseData() {
        super.prepareBaseData();

        this.units.total = this.quantity * this.units.value;
    }
}
