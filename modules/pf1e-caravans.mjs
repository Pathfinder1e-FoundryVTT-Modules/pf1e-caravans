import {CARAVAN_TYPE, ITEM_TYPES, MODULE_ID, isCaravanItem} from "./_moduleId.mjs";
import * as Applications from "./applications/_module.mjs";
import {registerConfig} from "./config/_module.mjs";
import * as DataModels from "./dataModels/_module.mjs";
import {migrateWorld} from "./migration.mjs";
import * as Registry from "./registry/_module.mjs";

Hooks.once("init", () => {
    registerRegistries();
    registerConfig();
    registerActors();
    registerItems();
    patchCreateDialog();

    console.log(`${MODULE_ID} | Initialized`);
});

Hooks.once("pf1.ready", migrateWorld);

/**
 * Prevent caravan items from being added to other actors.
 */
Hooks.on("dropActorSheetData", (actor, sheet, data) => {
    if (actor.type === CARAVAN_TYPE || data.type !== "Item") return;

    const item = data.uuid ? fromUuidSync(data.uuid, {strict: false}) : data.data;
    if (!isCaravanItem(item)) return;

    ui.notifications.warn("PF1ECaravans.Errors.CaravanItemsCannotBeAddedToThisActor", {localize: true});
    return false;
});

/**
 * Caravans follow their own rules for resting, regardless of what triggered it.
 */
Hooks.on("pf1.rest.configure", (actor, options) => {
    if (actor.type !== CARAVAN_TYPE) return;

    actor.system.performRest(options);
    return false;
});

function registerRegistries() {
    const {TravelerRole, TravelerRoles, WagonType, WagonTypes} = Registry;

    Object.assign(pf1.registry, {TravelerRole, TravelerRoles, WagonType, WagonTypes});
    pf1.registry.travelerRoles = new TravelerRoles();
    pf1.registry.wagonTypes = new WagonTypes();
}

function registerActors() {
    const {CaravanConvertTreasure, CaravanRestDialog, CaravanSheet} = Applications;

    CONFIG.Actor.dataModels[CARAVAN_TYPE] = DataModels.CaravanModel;

    Object.assign(pf1.models.actor, {CaravanModel: DataModels.CaravanModel});
    Object.assign(pf1.applications.actor, {CaravanConvertTreasure, CaravanRestDialog, CaravanSheet});

    foundry.applications.apps.DocumentSheetConfig.registerSheet(Actor, MODULE_ID, CaravanSheet, {
        label: "PF1ECaravans.Sheet.Caravan",
        types: [CARAVAN_TYPE],
        makeDefault: true
    });
}

function registerItems() {
    const {CaravanItemSheet, EquipmentSheet, FeatSheet, TravelerSheet, WagonSheet} = Applications;
    const {CaravanItemModel, EquipmentModel, FeatModel, TravelerModel, WagonModel} = DataModels;

    Object.assign(CONFIG.Item.dataModels, {
        [ITEM_TYPES.equipment]: EquipmentModel,
        [ITEM_TYPES.feat]: FeatModel,
        [ITEM_TYPES.traveler]: TravelerModel,
        [ITEM_TYPES.wagon]: WagonModel,
    });

    Object.assign(pf1.models.item, {
        CaravanItemModel,
        CaravanEquipmentModel: EquipmentModel,
        CaravanFeatModel: FeatModel,
        CaravanTravelerModel: TravelerModel,
        CaravanWagonModel: WagonModel,
    });
    Object.assign(pf1.applications.item, {
        CaravanItemSheet,
        CaravanEquipmentSheet: EquipmentSheet,
        CaravanFeatSheet: FeatSheet,
        CaravanTravelerSheet: TravelerSheet,
        CaravanWagonSheet: WagonSheet
    });

    const sheets = {
        [ITEM_TYPES.equipment]: EquipmentSheet,
        [ITEM_TYPES.feat]: FeatSheet,
        [ITEM_TYPES.traveler]: TravelerSheet,
        [ITEM_TYPES.wagon]: WagonSheet,
    };
    for (const [type, sheet] of Object.entries(sheets)) {
        foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, MODULE_ID, sheet, {
            label: "PF1ECaravans.Sheet.Item",
            types: [type],
            makeDefault: true
        });
    }
}

/**
 * Let users choose the role or type of new travelers and wagons.
 */
function patchCreateDialog() {
    const {prototype} = pf1.applications.item.CreateDialog;
    const original = prototype.getSubtypes;

    prototype.getSubtypes = function getSubtypes(type) {
        switch (type) {
            case ITEM_TYPES.equipment:
            case ITEM_TYPES.feat:
                return null;
            case ITEM_TYPES.traveler:
                return pf1.registry.travelerRoles.getLabels();
            case ITEM_TYPES.wagon:
                return pf1.registry.wagonTypes.getLabels();
            default:
                return original.call(this, type);
        }
    };
}
