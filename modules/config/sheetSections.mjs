import {ITEM_TYPES} from "../_moduleId.mjs";

/**
 * Section identifiers, paths and localized labels are filled in by the system during the `setup` hook.
 */
export const sheetSections = {
    caravanFeat: {
        feat: {
            create: {type: ITEM_TYPES.feat, system: {subType: "feat"}},
            filters: [{type: ITEM_TYPES.feat, subTypes: ["feat"]}],
            interface: {create: true},
            label: `PF1.Subtypes.Item.${ITEM_TYPES.feat}.feat.many`,
            sort: 1000,
        },
        feature: {
            create: {type: ITEM_TYPES.feat, system: {subType: "feature"}},
            filters: [{type: ITEM_TYPES.feat, subTypes: ["feature"]}],
            interface: {create: true},
            label: `PF1.Subtypes.Item.${ITEM_TYPES.feat}.feature.many`,
            sort: 2000,
        }
    },
    caravanCargo: {
        equipment: {
            create: {type: ITEM_TYPES.equipment},
            filters: [{type: ITEM_TYPES.equipment}],
            interface: {create: true, unitWeight: true},
            label: "PF1ECaravans.Equipment",
            sort: 1000,
        },
        treasure: {
            filters: ["container", "equipment", "implant", "loot", "weapon", "consumable", "ammo"].map(type => ({type})),
            interface: {create: false, unitWeight: false, convert: true},
            label: "PF1ECaravans.Treasure",
            sort: 2000,
        }
    }
};

/**
 * Creates one sheet section per entry of a registry.
 *
 * @param {pf1.registry.Registry} registry - Registry to create the sections for
 * @param {string} type - Item type the registry belongs to
 * @returns {Record<string, object>}
 */
export function createRegistrySections(registry, type) {
    let sort = 0;
    return Object.fromEntries(registry.map(entry => [entry.id, {
        create: {type, system: {subType: entry.id}},
        filters: [{type, subTypes: [entry.id]}],
        interface: {create: true, hasTasks: entry.tasks?.length > 0},
        label: `PF1.Subtypes.Item.${type}.${entry.id}.many`,
        sort: sort += 1000,
    }]));
}

/**
 * Creates one buff target per limited entry of a registry.
 *
 * @param {pf1.registry.Registry} registry - Registry to create the targets for
 * @param {object} options
 * @param {string} options.prefix - Buff target prefix, for example `caravan_wagonLimit`
 * @param {string} options.label - Prefix of the label's localization key
 * @param {string} options.category - Buff target category
 * @param {number} options.sort - Sort value of the first target
 * @param {() => object} options.filters - Callback creating the filters of each target
 * @returns {Record<string, object>}
 */
export function createLimitTargets(registry, {prefix, label, category, sort, filters}) {
    return Object.fromEntries(registry
        .filter(entry => entry.max !== undefined)
        .map((entry, index) => [`${prefix}_${entry.id}`, {
            label: `${label}.${entry.id}`,
            category,
            sort: sort + 10 * index,
            filters: filters()
        }]));
}
