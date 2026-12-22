export const MODULE_ID = "pf1e-caravans";

export const CARAVAN_TYPE = `${MODULE_ID}.caravan`;

export const ITEM_TYPES = Object.freeze({
    equipment: `${MODULE_ID}.equipment`,
    feat: `${MODULE_ID}.feat`,
    traveler: `${MODULE_ID}.traveler`,
    wagon: `${MODULE_ID}.wagon`,
});

/**
 * @param {Item|string|undefined} item - Item, item data or an item type
 * @returns {boolean} Whether the item is one of the item types provided by this module
 */
export function isCaravanItem(item) {
    const type = typeof item === "string" ? item : item?.type;
    return type?.startsWith(`${MODULE_ID}.`) ?? false;
}
