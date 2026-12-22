import {ITEM_TYPES} from "../_moduleId.mjs";
import {buffTargetCategories, buffTargets, caravanFilters} from "./buffTargets.mjs";
import {contextNoteCategories, contextNoteTargets} from "./contextNoteTargets.mjs";
import {defaultIcons} from "./defaultIcons.mjs";
import {createLimitTargets, createRegistrySections, sheetSections} from "./sheetSections.mjs";

/**
 * Adds everything caravan related to the system's configuration.
 * Labels are localized by the system, which requires this to be called during the `init` hook.
 */
export function registerConfig() {
    const {travelerRoles, wagonTypes} = pf1.registry;

    // Caravan items can't make use of any of the system's own targets
    const systemCategories = [
        ...Object.values(pf1.config.buffTargetCategories),
        ...Object.values(pf1.config.contextNoteCategories)
    ];
    for (const category of systemCategories) {
        category.filters ??= {};
        category.filters.item ??= {};
        category.filters.item.exclude = [...(category.filters.item.exclude ?? []), ...Object.values(ITEM_TYPES)];
    }

    foundry.utils.mergeObject(pf1.config, {
        buffTargetCategories,
        buffTargets: {
            ...buffTargets,
            ...createLimitTargets(travelerRoles, {
                prefix: "caravan_travelerRoleLimit",
                label: "PF1ECaravans.BuffTargets.TravelerRoleLimit",
                category: "caravan_travelers",
                sort: 3010,
                filters: caravanFilters
            }),
            ...createLimitTargets(wagonTypes, {
                prefix: "caravan_wagonLimit",
                label: "PF1ECaravans.BuffTargets.WagonLimit",
                category: "caravan_wagons",
                sort: 4010,
                filters: caravanFilters
            }),
        },
        contextNoteCategories,
        contextNoteTargets,
        sheetSections: {
            ...sheetSections,
            caravanTraveler: createRegistrySections(travelerRoles, ITEM_TYPES.traveler),
            caravanWagon: createRegistrySections(wagonTypes, ITEM_TYPES.wagon),
        }
    });

    // Assigned directly, as mergeObject would expand the item types' dots into nested objects
    Object.assign(pf1.config.defaultIcons.actors, defaultIcons.actors);
    Object.assign(pf1.config.defaultIcons.items, defaultIcons.items);
}
