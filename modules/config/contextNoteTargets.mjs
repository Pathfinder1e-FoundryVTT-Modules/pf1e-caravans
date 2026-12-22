import {caravanFilters} from "./buffTargets.mjs";

const category = "caravan_statistics";

export const contextNoteTargets = {
    caravan_attack: {label: "PF1ECaravans.ContextNoteTargets.Attack", category, filters: caravanFilters()},
    caravan_rest: {label: "PF1ECaravans.ContextNoteTargets.Rest", category, filters: caravanFilters()},
    caravan_resolve: {label: "PF1ECaravans.ContextNoteTargets.Resolve", category, filters: caravanFilters()},
    caravan_security: {label: "PF1ECaravans.ContextNoteTargets.Security", category, filters: caravanFilters()},
};

export const contextNoteCategories = {
    caravan_statistics: {
        label: "PF1ECaravans.ContextNoteTargetCategories.Statistics",
        sort: 1000,
        filters: caravanFilters()
    }
};
