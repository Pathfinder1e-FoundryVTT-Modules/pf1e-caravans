import {CARAVAN_TYPE, ITEM_TYPES, MODULE_ID} from "../_moduleId.mjs";

export const defaultIcons = {
    actors: {
        [CARAVAN_TYPE]: `modules/${MODULE_ID}/icons/cartwheel.svg`
    },
    items: {
        [ITEM_TYPES.traveler]: "icons/svg/cowled.svg",
        [ITEM_TYPES.feat]: "icons/svg/book.svg",
        [ITEM_TYPES.wagon]: `modules/${MODULE_ID}/icons/cartwheel.svg`,
        [ITEM_TYPES.equipment]: "icons/svg/barrel.svg",
    }
};
