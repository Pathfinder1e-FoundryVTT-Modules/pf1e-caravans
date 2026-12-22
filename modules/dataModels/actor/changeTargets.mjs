/**
 * Actor data paths affected by each change target.
 * Changes to primary statistics apply to the statistics derived from them, too.
 */
const TARGET_PATHS = {
    caravan_hp: ["system.attributes.hp.max"],
    caravan_wages: ["system.details.wages"],
    caravan_speed: ["system.details.speed.total"],
    caravan_consumption: ["system.attributes.consumption"],
    caravan_unrest: ["system.attributes.unrest.limit"],

    caravan_offense: ["system.statistics.offense.total", "system.statistics.attack"],
    caravan_defense: ["system.statistics.defense.total", "system.statistics.armorClass"],
    caravan_mobility: ["system.statistics.mobility.total", "system.statistics.security"],
    caravan_morale: ["system.statistics.morale.total", "system.statistics.resolve"],

    caravan_attack: ["system.statistics.attack"],
    caravan_armorClass: ["system.statistics.armorClass"],
    caravan_security: ["system.statistics.security"],
    caravan_resolve: ["system.statistics.resolve"],

    caravan_feats: ["system.feats.max"],
    caravan_cargo: ["system.cargo.max"],
    caravan_travelers: ["system.travelers.max"],
    caravan_wagons: ["system.wagons.max"],
};

/** Prefixes of change targets which affect the limit of a single traveler role or wagon type. */
const LIMIT_PATHS = {
    caravan_travelerRoleLimit_: "system.travelers.counts",
    caravan_wagonLimit_: "system.wagons.counts",
};

/**
 * @param {string} target - Change target
 * @returns {string[]} Actor data paths affected by the change target
 */
export function getCaravanChangeTargets(target) {
    for (const [prefix, path] of Object.entries(LIMIT_PATHS)) {
        if (target.startsWith(prefix)) return [`${path}.${target.slice(prefix.length)}.max`];
    }

    return [...(TARGET_PATHS[target] ?? [])];
}
