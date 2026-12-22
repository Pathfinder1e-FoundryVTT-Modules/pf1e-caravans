import {CARAVAN_TYPE, ITEM_TYPES, MODULE_ID, isCaravanItem} from "../../_moduleId.mjs";
import {CaravanConvertTreasure} from "./caravan-convert-treasure.mjs";
import {CaravanRestDialog} from "./caravan-rest.mjs";

const TEMPLATES = `modules/${MODULE_ID}/templates/actor/caravan`;
const LIMITED_TEMPLATE = "systems/pf1/templates/actors/limited-sheet.hbs";

/** Regular item types which can be added to a caravan. */
const ALLOWED_ITEM_TYPES = ["container", "equipment", "implant", "loot", "weapon"];

const LIST_TEMPLATES = [
    "systems/pf1/templates/actors/parts/actor-item-nav-filters.hbs",
    "systems/pf1/templates/internal/item-search.hbs",
    `${TEMPLATES}/parts/item-list.hbs`,
    `${TEMPLATES}/parts/counts.hbs`,
];

export class CaravanSheet extends pf1.applications.actor.abstract.ActorSheetPF {
    static DEFAULT_OPTIONS = {
        classes: ["caravan"],
        window: {
            icon: "fa-solid fa-caravan",
        },
        position: {
            width: 900,
            height: 800,
        },
        actions: {
            rest: this._onRest,
            adjustQuantity: this._onAdjustItemQuantity,
            rollCaravanAttack: this._onRollAttack,
            rollCaravanAttribute: this._onRollAttribute,
            convertTreasure: this._onConvertTreasure,
        },
    };

    static PARTS = {
        main: {
            root: true,
            template: `${TEMPLATES}/caravan-sheet.hbs`,
        },
        header: {
            template: `${TEMPLATES}/header.hbs`,
            templates: ["systems/pf1/templates/internal/header-notifications.hbs"],
        },
        summary: {
            template: `${TEMPLATES}/summary.hbs`,
            scrollable: [""],
        },
        travelers: {
            template: `${TEMPLATES}/travelers.hbs`,
            templates: LIST_TEMPLATES,
            scrollable: [".item-groups-list"],
        },
        wagons: {
            template: `${TEMPLATES}/wagons.hbs`,
            templates: LIST_TEMPLATES,
            scrollable: [".item-groups-list"],
        },
        cargo: {
            template: `${TEMPLATES}/cargo.hbs`,
            templates: ["systems/pf1/templates/actors/parts/actor-currency.hbs", ...LIST_TEMPLATES],
            scrollable: [".item-groups-list"],
        },
        feats: {
            template: `${TEMPLATES}/feats.hbs`,
            templates: LIST_TEMPLATES,
            scrollable: [".item-groups-list"],
        },
        notes: {
            template: `${TEMPLATES}/notes.hbs`,
        },
    };

    static TABS = {
        primary: {
            initial: "summary",
            tabs: [
                {id: "summary", label: "PF1.Summary"},
                {id: "travelers", label: "PF1ECaravans.Travelers"},
                {id: "wagons", label: "PF1ECaravans.Wagons"},
                {id: "cargo", label: "PF1ECaravans.Cargo"},
                {id: "feats", label: "PF1ECaravans.Feats"},
                {id: "notes", label: "PF1.Notes"},
            ],
        },
    };

    /* -------------------------------------------- */
    /*  Rendering                                   */
    /* -------------------------------------------- */

    /** @override */
    _configureRenderParts(options) {
        if (this.limited) return {limited: {template: LIMITED_TEMPLATE}};
        return super._configureRenderParts(options);
    }

    /** @override */
    _configureRenderOptions(options) {
        if (this.limited) options.position = {...options.position, width: 480, height: "auto"};
        return super._configureRenderOptions(options);
    }

    /**
     * Conditions the caravan is currently suffering from
     */
    get conditions() {
        const {attributes, details} = this.actor.system;
        const overloaded = this.actor.system.getCargoCount().excess > 0;
        const overcrowded = this.actor.system.getTravelerCount().excess > 0;

        const conditions = [];
        if (attributes.unrest.value > attributes.unrest.limit) {
            conditions.push({
                label: "PF1ECaravans.Conditions.Mutiny",
                icon: `modules/${MODULE_ID}/icons/fist.svg`
            });
        }
        if (details.condition !== "normal") {
            conditions.push({
                label: `PF1ECaravans.Conditions.${details.condition.capitalize()}`,
                icon: details.condition === "fatigued"
                    ? "icons/svg/unconscious.svg"
                    : "systems/pf1/icons/conditions/exhausted.svg"
            });
        }
        if (overloaded) {
            conditions.push({
                label: "PF1ECaravans.Conditions.Overloaded",
                icon: `modules/${MODULE_ID}/icons/push.svg`
            });
        }
        if (details.speed.total <= 0 || overloaded || overcrowded) {
            conditions.push({
                label: "PF1ECaravans.Conditions.Immobilized",
                icon: `modules/${MODULE_ID}/icons/nailed-foot.svg`
            });
        }
        // TODO: Starving
        return conditions;
    }

    /** @override */
    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        const {system} = this.actor;

        const addIssues = (count) => {
            const hasDiscrepancy = count.missing > 0 || count.excess > 0;
            count.issues = Number(hasDiscrepancy) + Number(count.disabled > 0);
            return count;
        };

        return Object.assign(context, {
            travelerCount: addIssues(system.getTravelerCount()),
            wagonCount: addIssues(system.getWagonCount()),
            cargoCount: addIssues(system.getCargoCount()),
            featCount: addIssues(system.getFeatCount()),
        });
    }

    /** @override */
    async _preparePartContext(partId, context, options) {
        context = await super._preparePartContext(partId, context, options);

        const {system} = this.actor;
        const {sheetSections} = pf1.config;

        switch (partId) {
            case "header":
                context.conditions = this.conditions;
                break;

            case "summary":
                context.speed = this.#convertSpeed(system.details.speed.total);
                context.conditionOptions = {
                    normal: "PF1ECaravans.Conditions.Normal",
                    fatigued: "PF1ECaravans.Conditions.Fatigued",
                    exhausted: "PF1ECaravans.Conditions.Exhausted",
                };
                break;

            case "travelers":
                context.sections = this.#prepareSections(context, partId, sheetSections.caravanTraveler);
                this.#addLimits(context.sections, context.travelerCount.counts);
                break;

            case "wagons":
                context.sections = this.#prepareSections(context, partId, sheetSections.caravanWagon);
                this.#addLimits(context.sections, context.wagonCount.counts);
                break;

            case "feats":
                context.sections = this.#prepareSections(context, partId, sheetSections.caravanFeat);
                context.sections.find(section => section.id === "feat").excess = context.featCount.excess;
                break;

            case "cargo":
                context.sections = this.#prepareSections(context, partId, sheetSections.caravanCargo);
                context.cargoDetails = this.#prepareCargoDetails(context.cargoCount);
                context.currency = pf1.utils.currency.types();
                for (const [id, currency] of Object.entries(context.currency)) {
                    currency.value = system.currency[id];
                }
                context.hasCurrency = Object.values(system.currency).some(value => value > 0);
                break;

            case "notes":
                context.notesHTML = await this.#enrichNotes(context.rollData);
                break;

            case "limited":
                context.biographyHTML = await this.#enrichNotes(context.rollData);
                break;
        }

        return context;
    }

    /**
     * The system's summary contains character specific data only.
     *
     * @override
     */
    _prepareSummary() {}

    #enrichNotes(rollData) {
        return CONFIG.ux.TextEditor.enrichHTML(this.actor.system.details.notes.value || "", {
            secrets: this.actor.isOwner,
            relativeTo: this.actor,
            rollData
        });
    }

    #convertSpeed(speed) {
        return pf1.utils.convertDistance(speed, "mi")[0];
    }

    #prepareSections(context, partId, sections) {
        sections = Object.values(sections).map(this._cloneSection).sort((a, b) => a.sort - b.sort);

        for (const item of context.items) {
            sections.find(section => this._applySectionFilter(item, section))?.items.push(item);
        }

        this._applyItemSectionFilters(partId, sections);
        return sections;
    }

    #addLimits(sections, counts) {
        for (const section of sections) {
            const {max, excess} = counts[section.id];
            Object.assign(section, {max, hasMax: max !== undefined, excess});
        }
    }

    #prepareCargoDetails({owned, max, excess}) {
        const {system} = this.actor;
        const {provisions} = system.attributes;
        const {equipment, stores, treasure} = system.getCargoUnits();
        const {currency} = pf1.utils;

        const getPercentage = (units) => max > 0 ? Math.min(Math.round(units * 100 / max), 99.5) : 99.5;

        const labels = [];
        if (provisions) {
            labels.push(
                _loc("PF1ECaravans.CargoLabels.ProvisionsInStores", {provisions, stores}),
                _loc(
                    "PF1ECaravans.CargoLabels.WorthOfProvisions",
                    currency.split(50 * provisions, {omit: ["pp", "cp"], standard: false, pad: true})
                )
            );
        }
        if (treasure) {
            const {metric} = pf1.settings.weight;
            labels.push(
                _loc(`PF1ECaravans.CargoLabels.${metric ? "KG" : "LBS"}ofTreasure`, {
                    weight: pf1.utils.limitPrecision(pf1.utils.convertWeight(system.treasureWeight), 2),
                    treasure
                }),
                _loc(
                    "PF1ECaravans.CargoLabels.WorthOfTreasure",
                    currency.split(system.getTreasureValue(), {omit: ["pp"], standard: false, pad: true})
                )
            );
        }

        return {
            // The bars overlap each other
            percentage: {
                equipment: getPercentage(equipment),
                stores: getPercentage(equipment + stores),
                treasure: getPercentage(owned)
            },
            encumbered: excess > 0,
            labels
        };
    }

    /** @override */
    async _getTooltipContext(fullId, context) {
        const {actor} = this;
        const {attributes, details, statistics} = actor.system;

        const paths = [];
        const sources = [];
        const notes = [];

        const addPath = (path, value, unit) => paths.push({path: `@${path}`, value, unit});
        const addSources = (path) => sources.push({sources: actor.getSourceDetails(`system.${path}`), untyped: true});

        switch (fullId) {
            case "speed": {
                const unit = pf1.config.measureUnitsShort[pf1.settings.distance.metric ? "km" : "mi"];
                addPath("details.speed.total", this.#convertSpeed(details.speed.total), unit);
                addPath("details.speed.base", this.#convertSpeed(details.speed.base), unit);
                addSources("details.speed.total");
                break;
            }

            case "unrest":
                addPath("attributes.unrest.limit", attributes.unrest.limit);
                addPath("attributes.unrest.value", attributes.unrest.value);
                addSources("attributes.unrest.limit");
                break;

            case "hit-points":
                addPath("attributes.hp.max", attributes.hp.max);
                addPath("attributes.hp.value", attributes.hp.value);
                addSources("attributes.hp.max");
                break;

            case "consumption":
                addPath("attributes.consumption", attributes.consumption);
                addPath("attributes.provisions", attributes.provisions);
                addSources("attributes.consumption");
                break;

            case "wages":
                addPath("details.wages", details.wages);
                addSources("details.wages");
                break;

            case "offense":
            case "defense":
            case "mobility":
            case "morale":
                addPath(`statistics.${fullId}.total`, statistics[fullId].total);
                addPath(`statistics.${fullId}.base`, statistics[fullId].base);
                addSources(`statistics.${fullId}.total`);
                break;

            case "attack":
            case "armorClass":
            case "security":
            case "resolve": {
                addPath(`statistics.${fullId}`, statistics[fullId]);
                addSources(`statistics.${fullId}`);

                const parsed = await actor.getContextNotesParsed(`caravan_${fullId}`, {roll: false});
                notes.push(...parsed.map(note => note.text));
                break;
            }

            case "feats":
            case "wagons":
            case "travelers":
            case "cargo":
                addPath(`${fullId}.max`, actor.system[fullId].max);
                addPath(`${fullId}.owned`, actor.system[fullId].owned);
                addSources(`${fullId}.max`);
                break;

            default:
                return super._getTooltipContext(fullId, context);
        }

        Object.assign(context, {details: [], paths, sources, notes});
    }

    /* -------------------------------------------- */
    /*  Drag & Drop                                 */
    /* -------------------------------------------- */

    /** @override */
    _focusTabByItem(item) {
        const tabId = {
            [ITEM_TYPES.feat]: "feats",
            [ITEM_TYPES.wagon]: "wagons",
            [ITEM_TYPES.traveler]: "travelers"
        }[item.type] ?? "cargo";

        this.changeTab(tabId, "primary");
    }

    /** @override */
    async _onDropItem(event, sourceItem) {
        if (!isCaravanItem(sourceItem) && !ALLOWED_ITEM_TYPES.includes(sourceItem.type)) {
            return void ui.notifications.warn(
                "PF1ECaravans.Errors.OnlyCaravanItemsAndActorEquipmentCanBeAddedToThisActor",
                {localize: true}
            );
        }

        return super._onDropItem(event, sourceItem);
    }

    /**
     * Add dropped actors as travelers.
     *
     * @override
     */
    async _onDropActor(event, actor) {
        if (!this.actor.isOwner || actor.type === CARAVAN_TYPE) return null;

        await this.actor.createEmbeddedDocuments("Item", [{
            type: ITEM_TYPES.traveler,
            name: actor.name,
            system: {subType: "passenger", actorId: actor.uuid}
        }]);
        this.changeTab("travelers", "primary");

        return actor;
    }

    /* -------------------------------------------- */
    /*  Actions                                     */
    /* -------------------------------------------- */

    /** @this {CaravanSheet} */
    static async _onRollAttack(event) {
        event.preventDefault();
        await this.actor.system.rollAttack({event, token: this.activeToken});
    }

    /** @this {CaravanSheet} */
    static async _onRollAttribute(event, target) {
        event.preventDefault();
        await this.actor.system.rollAttributeTest(target.dataset.statistic, {event, token: this.activeToken});
    }

    /**
     * Unlike the system's own handler, this one supports caravan equipment.
     *
     * @this {CaravanSheet}
     */
    static async _onAdjustItemQuantity(event, target) {
        event.preventDefault();

        let delta = parseInt(target.dataset.quantity);
        if (event.shiftKey) delta *= 5;
        if (event.ctrlKey) delta *= 10;

        const item = this.actor.items.get(target.closest("[data-item-id]").dataset.itemId);
        const current = item.system.quantity || 0;
        const maximum = item.type === "container" ? 1 : Infinity;
        const quantity = Math.clamp(current + delta, 0, maximum);

        if (quantity !== current) await item.update({system: {quantity}});
    }

    /** @this {CaravanSheet} */
    static async _onRest(event, target) {
        event.preventDefault();

        if (!event.shiftKey) return void CaravanRestDialog.open(this.actor);

        target.disabled = true;
        try {
            await this.actor.system.performRest({verbose: true});
        } finally {
            target.disabled = false;
        }
    }

    /** @this {CaravanSheet} */
    static async _onConvertTreasure(event) {
        event.preventDefault();

        if (!this.actor.system.convertibleItems.length) {
            return void ui.notifications.warn("PF1ECaravans.Errors.NoTreasureToConvert", {localize: true});
        }

        if (event.shiftKey) await this.actor.system.convertTreasure();
        else CaravanConvertTreasure.open(this.actor);
    }
}
