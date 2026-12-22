import {ITEM_TYPES, isCaravanItem} from "../../_moduleId.mjs";
import {migrateCaravan} from "../../migration.mjs";
import {sendRestChatMessage} from "../../util/caravanRestMessage.mjs";
import {getCaravanChangeTargets} from "./changeTargets.mjs";

const PRIMARY_STATISTICS = ["offense", "defense", "mobility", "morale"];

/** Derived statistics and the primary statistic they're based on. */
const DERIVED_STATISTICS = {
    attack: "offense",
    armorClass: "defense",
    security: "mobility",
    resolve: "morale"
};

/** Derived statistics which are rolled as checks. */
const CHECK_STATISTICS = ["attack", "security", "resolve"];

const BASE_ARMOR_CLASS = 10;
const BASE_SPEED = 32;
const BASE_WAGONS = 5;
const MAX_STATISTIC = 10;

/** Pounds of treasure per cargo unit. */
const TREASURE_PER_UNIT = 50;
/** Provisions per cargo unit. */
const PROVISIONS_PER_UNIT = 10;

const sum = (items, fn) => items.reduce((total, item) => total + (fn(item) || 0), 0);

/**
 * Adds how far an owned amount is off its maximum.
 */
function withDiscrepancy({max, active, ...counts}) {
    const discrepancy = max === undefined ? 0 : max - active;
    return {
        ...counts,
        max,
        active,
        discrepancy,
        missing: Math.max(0, discrepancy),
        excess: Math.max(0, -discrepancy),
    };
}

export class CaravanModel extends pf1.models.actor.abstract.BaseActorModel {
    static defineSchema() {
        const fields = foundry.data.fields;
        const number = (initial) => new fields.NumberField({required: true, initial});
        const base = (initial) => new fields.SchemaField({base: number(initial)});

        return {
            ...super.defineSchema(),
            attributes: new fields.SchemaField({
                hp: new fields.SchemaField({value: number(0)}),
                unrest: new fields.SchemaField({value: number(0)}),
                provisions: number(0)
            }),
            details: new fields.SchemaField({
                level: number(1),
                notes: new fields.SchemaField({
                    value: new fields.HTMLField({required: false, blank: true}),
                }),
                condition: new fields.StringField({required: true, initial: "normal"})
            }),
            statistics: new fields.SchemaField(
                Object.fromEntries(PRIMARY_STATISTICS.map(key => [key, base(1)]))
            ),
            capacity: new fields.SchemaField({
                cargo: base(0),
                travelers: base(0),
                wagons: base(BASE_WAGONS)
            }),
            currency: new fields.SchemaField({
                pp: number(0),
                gp: number(0),
                sp: number(0),
                cp: number(0)
            })
        }
    }

    /* -------------------------------------------- */
    /*  Items                                       */
    /* -------------------------------------------- */

    /** @type {Item[]} */
    get travelerItems() {
        return this.parent.itemTypes[ITEM_TYPES.traveler] ?? [];
    }

    /** @type {Item[]} */
    get wagonItems() {
        return this.parent.itemTypes[ITEM_TYPES.wagon] ?? [];
    }

    /** @type {Item[]} */
    get equipmentItems() {
        return this.parent.itemTypes[ITEM_TYPES.equipment] ?? [];
    }

    /** @type {Item[]} - Feats which count against the caravan's maximum number of feats */
    get featItems() {
        return (this.parent.itemTypes[ITEM_TYPES.feat] ?? []).filter(feat => feat.system.subType === "feat");
    }

    /** @type {Item[]} - Regular items, excluding the ones inside of containers */
    get treasureItems() {
        return this.parent.items.filter(item => !isCaravanItem(item) && item.isPhysical && !item.inContainer);
    }

    /** @type {Item[]} - Regular items which can be converted to gold */
    get convertibleItems() {
        return this.treasureItems.filter(item => item.system.quantity > 0);
    }

    /** Weight of the treasure in pounds. */
    get treasureWeight() {
        return sum(this.treasureItems, item => item.system.getWeight().total);
    }

    /**
     * @param {Item[]} [items] - Items to determine the value of
     * @returns {number} Value in copper pieces
     */
    getTreasureValue(items = this.treasureItems) {
        return sum(items, item => item.system.getValue({recursive: true, inLowestDenomination: true}));
    }

    /**
     * Cargo units used by each kind of cargo.
     */
    getCargoUnits() {
        return {
            equipment: sum(this.equipmentItems, item => item.system.units.total),
            treasure: Math.ceil(this.treasureWeight / TREASURE_PER_UNIT),
            stores: Math.ceil(this.attributes.provisions / PROVISIONS_PER_UNIT),
        };
    }

    /* -------------------------------------------- */
    /*  Data Preparation                            */
    /* -------------------------------------------- */

    /**
     * Prepares everything that changes can apply to or refer to.
     *
     * @override
     */
    _prepareIntermediateData() {
        super._prepareIntermediateData();

        const {attributes, details, statistics} = this;

        // DETAILS
        details.level ||= 1;
        details.speed = {base: BASE_SPEED, total: BASE_SPEED};
        details.wages = 0;

        // ATTRIBUTES
        attributes.unrest.value = Math.max(0, attributes.unrest.value);
        attributes.unrest.limit = 0;
        attributes.hp.value = Math.max(0, attributes.hp.value);
        attributes.hp.max = 0;
        attributes.consumption = 0;

        // STATISTICS
        for (const key of PRIMARY_STATISTICS) {
            const statistic = statistics[key];
            statistic.base = Math.min(MAX_STATISTIC, statistic.base);
            statistic.total = statistic.base;
        }
        Object.assign(statistics, {attack: 0, armorClass: BASE_ARMOR_CLASS, security: 0, resolve: 0});

        // ITEMS
        this.travelers = {
            max: 0,
            owned: this.travelerItems.length,
            counts: this.#countSubTypes(this.travelerItems, pf1.registry.travelerRoles)
        };
        this.wagons = {
            max: BASE_WAGONS,
            owned: this.wagonItems.length,
            counts: this.#countSubTypes(this.wagonItems, pf1.registry.wagonTypes)
        };
        this.cargo = {
            max: 0,
            owned: sum(Object.values(this.getCargoUnits()), units => units)
        };
        this.feats = {
            max: 0,
            owned: this.featItems.length
        };
    }

    #countSubTypes(items, registry) {
        const counts = Object.fromEntries(registry.map(entry => [entry.id, {count: 0, max: entry.max}]));
        for (const item of items) {
            const entry = counts[item.system.subType];
            if (entry) entry.count++;
        }
        return counts;
    }

    /**
     * Only caravan specific targets apply, which keeps carried equipment from affecting the caravan.
     *
     * @override
     */
    getChangeTargets(target) {
        return getCaravanChangeTargets(target);
    }

    /** @override */
    _prepareChanges(changes) {
        super._prepareChanges(changes);

        const {travelerItems: travelers, wagonItems: wagons} = this;

        const addChange = (target, formula, flavor, options = {}) => changes.push(
            new pf1.models.components.MetaChange({
                formula: String(formula),
                target: `caravan_${target}`,
                type: "untyped",
                operator: "add",
                priority: 1000,
                flavor: _loc(flavor),
                builtIn: true,
                ...options
            })
        );

        // Primary statistics
        for (const [derived, primary] of Object.entries(DERIVED_STATISTICS)) {
            addChange(derived, `@statistics.${primary}.total`, `PF1ECaravans.Statistics.${primary.capitalize()}`);
        }
        addChange("unrest", "@statistics.morale.total", "PF1ECaravans.Statistics.Morale");

        // Travelers
        const heroes = Math.min(4, travelers.filter(traveler => traveler.system.isHero).length);
        for (const key of CHECK_STATISTICS) addChange(key, heroes, "PF1ECaravans.Heroes");

        if (!travelers.some(traveler => traveler.system.subType === "fortuneTeller")) {
            for (const key of CHECK_STATISTICS) addChange(key, -2, "PF1ECaravans.NoFortuneTeller");
        }

        addChange("consumption", travelers.length, "PF1ECaravans.Travelers");
        addChange("wages", sum(travelers, traveler => traveler.system.monthlyWage), "PF1ECaravans.Travelers");

        // Wagons
        addChange("consumption", sum(wagons, wagon => wagon.system.consumption), "PF1ECaravans.Wagons");
        addChange("hp", sum(wagons, wagon => wagon.system.hp), "PF1ECaravans.Wagons");
        addChange("travelers", sum(wagons, wagon => wagon.system.capacity.traveler), "PF1ECaravans.Wagons");
        addChange("cargo", sum(wagons, wagon => wagon.system.capacity.cargo), "PF1ECaravans.Wagons");

        // Level
        addChange("feats", this.details.level, "PF1.Level");

        // Conditions
        for (const key of Object.keys(DERIVED_STATISTICS)) {
            addChange(
                key,
                "-max(0, @attributes.unrest.value - @attributes.unrest.limit)",
                "PF1ECaravans.Mutiny",
                {priority: -1}
            );
        }

        const immobilized = {operator: "set", priority: -1};
        switch (this.details.condition) {
            case "fatigued":
                for (const key of CHECK_STATISTICS) addChange(key, -2, "PF1ECaravans.Conditions.Fatigued");
                addChange("speed", "-(@details.speed.total / 2)", "PF1ECaravans.Conditions.Fatigued", {priority: -1});
                break;

            case "exhausted":
                for (const key of CHECK_STATISTICS) addChange(key, -6, "PF1ECaravans.Conditions.Exhausted");
                addChange("speed", 0, "PF1ECaravans.Conditions.Immobilized", immobilized);
                break;
        }

        if (this.attributes.hp.value <= 0) {
            addChange("speed", 0, "PF1ECaravans.Conditions.Immobilized", immobilized);
        }
    }

    /** @override */
    getSourceDetails(path, sources) {
        super.getSourceDetails(path, sources);

        const addBase = (value) => sources.push({name: _loc("PF1.Base"), value});

        switch (path) {
            case "system.statistics.armorClass":
                addBase(_loc("PF1.SetTo", {value: BASE_ARMOR_CLASS}));
                break;

            case "system.wagons.max":
                addBase(_loc("PF1.SetTo", {value: BASE_WAGONS}));
                break;

            case "system.details.speed.total":
                addBase(_loc("PF1.SetTo", {value: pf1.utils.convertDistance(BASE_SPEED, "mi")[0]}));
                break;

            default: {
                const key = PRIMARY_STATISTICS.find(id => path === `system.statistics.${id}.total`);
                if (key) addBase(this.statistics[key].base);
            }
        }
    }

    /** Required by parts of the system which expect every actor to have skills. */
    get skills() {
        return {};
    }

    /* -------------------------------------------- */
    /*  Counts                                      */
    /* -------------------------------------------- */

    /**
     * @param {"feats"|"wagons"|"travelers"|"cargo"} key
     * @param {object} [parts] - Named parts the maximum is made up of
     * @param {Item[]} [items] - Counted items, all of them are considered to be active if omitted
     */
    #getCount(key, parts, items) {
        const {max, owned, counts} = this[key];
        const active = items ? items.filter(item => item.isActive).length : owned;

        return withDiscrepancy({
            ...parts,
            max,
            owned,
            active,
            disabled: owned - active,
            bonus: max - sum(Object.values(parts), value => value),
            counts: counts && Object.fromEntries(Object.entries(counts).map(([id, {count, max}]) =>
                [id, withDiscrepancy({max, owned: count, active: count})]
            ))
        });
    }

    getFeatCount() {
        return this.#getCount("feats", {levels: this.details.level}, this.featItems);
    }

    getWagonCount() {
        return this.#getCount("wagons", {base: BASE_WAGONS}, this.wagonItems);
    }

    getTravelerCount() {
        const wagons = sum(this.wagonItems, wagon => wagon.system.capacity.traveler);
        return this.#getCount("travelers", {wagons}, this.travelerItems);
    }

    getCargoCount() {
        return this.#getCount("cargo", {wagons: sum(this.wagonItems, wagon => wagon.system.capacity.cargo)});
    }

    /**
     * @param {object} [options]
     * @param {boolean} [options.inLowestDenomination=true] - Return the value in copper instead of gold pieces
     * @returns {number} Total value of the caravan's currency
     */
    getCurrency({inLowestDenomination = true} = {}) {
        const {rate, standardRate} = pf1.config.currency;
        const total = sum(Object.entries(this.currency), ([unit, value]) => Math.max(0, value || 0) * (rate[unit] || 1));
        return inLowestDenomination ? total : total / standardRate;
    }

    /* -------------------------------------------- */
    /*  Rolls                                       */
    /* -------------------------------------------- */

    /**
     * @returns {boolean} Whether the user is allowed to act for the caravan. Warns the user if they aren't.
     */
    #checkOwner() {
        const {isOwner, name} = this.parent;
        if (!isOwner) ui.notifications.warn("PF1.Error.NoActorPermissionAlt", {format: {name}});
        return isOwner;
    }

    /**
     * Roll the caravan's attack
     *
     * @param {object} [options] - Options passed on to {@link pf1.documents.ItemPF.use}
     */
    async rollAttack(options = {}) {
        if (!this.#checkOwner()) return;

        const actor = this.parent;
        const label = _loc("PF1ECaravans.Attack");

        // Extra damage is evaluated in the context of the item granting it
        const extraDamage = pf1.utils.changes
            .getHighestChanges(actor.changes.filter(c => c.target === "caravan_damage"), {includeZeroValues: true})
            .map(change => {
                const rollData = change.document?.getRollData() ?? actor.getRollData();
                return {
                    formula: Roll.replaceFormulaData(change.formula, rollData, {missing: "0"}),
                    types: [_loc("PF1ECaravans.ExtraDamage", {source: change.name})]
                };
            });

        const action = new pf1.models.components.Action({
            name: label,
            actionType: "mwak",
            activation: {type: "attack", unchained: {type: "attack"}},
            attackBonus: `${this.statistics.attack}[${label}]`,
            damage: {
                parts: [{formula: "1d6", types: [_loc("PF1ECaravans.Damage")]}],
                nonCritParts: extraDamage
            },
            notes: {
                effect: actor.getContextNotes("caravan_attack").flatMap(({notes}) => notes)
            }
        });

        const item = new Item.implementation({
            type: "attack",
            name: actor.name,
            img: actor.img,
            system: {actions: {[action.id]: action.toObject()}}
        }, {parent: actor});

        return item.use(options);
    }

    /**
     * Roll a security or resolve check
     *
     * @param {"security"|"resolve"} attribute
     * @param {object} [options] - Options passed on to {@link pf1.dice.d20Roll}
     */
    async rollAttributeTest(attribute, options = {}) {
        if (!this.#checkOwner()) return;

        if (!["resolve", "security"].includes(attribute)) {
            return void ui.notifications.warn("PF1ECaravans.Errors.InvalidAttribute", {format: {attribute}});
        }

        const actor = this.parent;
        const token = options.token ?? actor.token;
        const name = attribute.capitalize();
        const rollData = options.rollData ?? actor.getRollData();

        const rollOptions = {
            ...options,
            parts: [`@statistics.${attribute}[${_loc(`PF1ECaravans.Statistics.${name}`)}]`],
            rollData,
            flavor: _loc(`PF1ECaravans.${name}Test`),
            notes: {generic: await actor.getContextNotesParsed(`caravan_${attribute}`, {rollData})},
            speaker: ChatMessage.implementation.getSpeaker({actor, token}),
        };

        const skipDialog = options.skipDialog
            ?? pf1.utils.internal.getSkipDialog("skipRollDialogs", options.event?.shiftKey);
        if (!skipDialog) {
            rollOptions.formData = await pf1.dice.dialog.prompt({...rollOptions, rollTermFormula: rollOptions.dice});
            if (!rollOptions.formData) return;
        }

        return pf1.dice.d20Roll(rollOptions);
    }

    /* -------------------------------------------- */
    /*  Actions                                     */
    /* -------------------------------------------- */

    /**
     * Add the value of the caravan's treasure to its currency
     *
     * @param {object} [options]
     * @param {boolean} [options.delete=false] - Delete the items instead of setting their quantity to 0
     */
    async convertTreasure({delete: deleteItems = false} = {}) {
        if (!this.#checkOwner()) return;

        const actor = this.parent;
        // Items can't be updated until they're migrated, which would leave them in the caravan after being converted
        await migrateCaravan(actor);

        const treasure = this.convertibleItems;
        if (!treasure.length) return;

        // Contents are included in the value of their container
        const converted = new Set();
        const collect = (item) => {
            converted.add(item);
            for (const content of item.system.items ?? []) {
                if (content instanceof Item) collect(content);
            }
        };
        treasure.forEach(collect);

        const gained = pf1.utils.currency.split(this.getTreasureValue(treasure), {pad: true});
        const currency = Object.fromEntries(
            Object.entries(this.currency).map(([unit, value]) => [unit, value + (gained[unit] ?? 0)])
        );

        await actor.update({system: {currency}});

        if (deleteItems) {
            await actor.deleteEmbeddedDocuments("Item", [...converted].map(item => item.id));
        } else {
            await actor.updateEmbeddedDocuments("Item", [...converted].map(item => {
                const update = {_id: item.id, system: {quantity: 0}};
                // Coins inside of containers were converted, too
                if (item.type === "container") {
                    update.system.currency = Object.fromEntries(
                        Object.keys(item.system.currency ?? {}).map(unit => [unit, 0])
                    );
                }
                return update;
            }));
        }
    }

    /**
     * Rest for a day, consuming provisions
     *
     * @param {object} [options] - Rest options, also used for resting the caravan's travelers
     * @param {number} [options.hours=12]
     * @param {number} [options.magicalProvisions=0] - Provisions which don't have to be taken from the stores
     * @param {boolean} [options.restTravelers=true] - Rest all actors linked to the caravan's travelers
     * @param {boolean} [options.verbose=false] - Display a notification once done
     */
    async performRest({hours = 12, magicalProvisions = 0, restTravelers = true, verbose = false, ...options} = {}) {
        if (!this.#checkOwner()) return;

        const actor = this.parent;
        const restOptions = {restoreHealth: true, restoreDailyUses: true, longTermCare: false, ...options, hours};

        const {provisions, hp} = this.attributes;
        const {condition} = this.details;
        const consumption = Math.max(0, this.attributes.consumption - (magicalProvisions || 0));
        const hadProvisions = provisions >= consumption;

        const report = {hours, hadProvisions, consumedProvisions: Math.min(provisions, consumption)};
        const update = {attributes: {provisions: provisions - report.consumedProvisions}};

        if (hadProvisions) {
            if (restTravelers) report.restedActors = await this.#restTravelers(restOptions);

            report.conditionChangedTo = {exhausted: "fatigued", fatigued: "normal"}[condition];
        } else {
            if (condition === "normal") report.conditionChangedTo = "fatigued";

            report.damageTaken = await RollPF.safeRoll("1d6");
            update.attributes.hp = {value: Math.max(0, hp.value - report.damageTaken.total)};
        }

        if (report.conditionChangedTo) update.details = {condition: report.conditionChangedTo};

        await actor.update({system: update}, {pf1: {action: "rest", restOptions}});
        await sendRestChatMessage(actor, report);

        if (verbose) {
            const message = restOptions.restoreDailyUses ? "PF1.Rest.Message.FullRestore" : "PF1.Rest.Message.Basic";
            ui.notifications.info(message, {format: {name: actor.token?.name ?? actor.name, hours}});
        }

        return {options: {...restOptions, magicalProvisions, restTravelers, verbose}};
    }

    /**
     * @param {object} options - Rest options
     * @returns {Promise<string[]>} UUIDs of all rested actors
     */
    async #restTravelers(options) {
        const uuids = new Set(this.travelerItems.map(traveler => traveler.system.actorId).filter(uuid => uuid));
        const actors = await Promise.all([...uuids].map(uuid => fromUuid(uuid)));
        // Actors in compendiums and those of other users can't be updated
        const rested = actors.filter(actor => actor?.isOwner && !actor.pack && actor !== this.parent);

        await Promise.all(rested.map(actor => actor.performRest({...options})));
        return rested.map(actor => actor.uuid);
    }
}
