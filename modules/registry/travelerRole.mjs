import {changesField, contextNotesField, optionalNumber} from "./_fields.mjs";

const fields = foundry.data.fields;
const {Registry, RegistryEntry} = pf1.registry;

export class TravelerRole extends RegistryEntry {
    static defineSchema() {
        return {
            ...super.defineSchema(),
            monthlyWage: optionalNumber(),
            max: optionalNumber(),
            onlyParty: new fields.BooleanField({initial: false}),
            _changes: changesField(),
            _contextNotes: contextNotesField(),
            tasks: new fields.ArrayField(new fields.SchemaField({
                id: new fields.StringField({required: true, blank: false}),
                name: new fields.StringField({required: true, blank: false}),
                _changes: changesField(),
                _contextNotes: contextNotesField()
            }))
        }
    }

    /** @override */
    localize() {
        super.localize();
        for (const task of this.tasks) task.name = _loc(task.name);
    }
}

export class TravelerRoles extends Registry {
    static model = TravelerRole;

    static _defaultData = {
        cook: {
            name: "PF1ECaravans.TravelerRole.Cook",
            monthlyWage: 10,
            max: 5,
            _changes: [{
                formula: "if(gte(@attributes.provisions, 10), -2)",
                target: "caravan_consumption",
                type: "circumstance"
            }]
        },
        driver: {
            name: "PF1ECaravans.TravelerRole.Driver",
            monthlyWage: 10
        },
        entertainer: {
            name: "PF1ECaravans.TravelerRole.Entertainer",
            monthlyWage: 50,
            _changes: [{
                formula: "1",
                target: "caravan_resolve",
                type: "circumstance"
            }]
        },
        fortuneTeller: {
            name: "PF1ECaravans.TravelerRole.FortuneTeller",
            onlyParty: true,
            max: 0
        },
        guard: {
            name: "PF1ECaravans.TravelerRole.Guard",
            monthlyWage: 100,
            _changes: [{
                formula: "1",
                target: "caravan_offense",
                type: "circumstance"
            }],
            _contextNotes: [{
                target: "caravan_security",
                text: "+1 to avoid being surprised"
            }]
        },
        guide: {
            name: "PF1ECaravans.TravelerRole.Guide",
            monthlyWage: 50,
            _changes: [{
                formula: "1",
                target: "caravan_security",
                type: "circumstance"
            }]
        },
        healer: {
            name: "PF1ECaravans.TravelerRole.Healer",
            monthlyWage: 50,
            _contextNotes: [{
                target: "caravan_rest",
                text: "Provides long-term care for up to 6 travelers"
            }]
        },
        passenger: {
            name: "PF1ECaravans.TravelerRole.Passenger.Base",
            tasks: [
                {
                    id: "passenger",
                    name: "PF1ECaravans.TravelerRole.Passenger.Standard",
                },
                {
                    id: "prisoner",
                    name: "PF1ECaravans.TravelerRole.Passenger.Prisoner",
                }
            ]
        },
        scout: {
            name: "PF1ECaravans.TravelerRole.Scout.Base",
            monthlyWage: 100,
            tasks: [
                {
                    id: "food",
                    name: "PF1ECaravans.TravelerRole.Scout.Food",
                    _changes: [{
                        formula: "-3",
                        target: "caravan_consumption",
                        type: "circumstance"
                    }]
                }, {
                    id: "security",
                    name: "PF1ECaravans.TravelerRole.Scout.Security",
                    _changes: [{
                        formula: "1",
                        target: "caravan_security",
                        type: "circumstance"
                    }, {
                        formula: "-1",
                        target: "caravan_consumption",
                        type: "untyped"
                    }]
                }
            ]
        },
        spellCaster: {
            name: "PF1ECaravans.TravelerRole.SpellCaster.Base",
            onlyParty: true,
            tasks: [
                {
                    id: "entertainer",
                    name: "PF1ECaravans.TravelerRole.SpellCaster.Entertainer",
                    _changes: [{
                        formula: "1",
                        target: "caravan_resolve",
                        type: "circumstance"
                    }]
                },
                {
                    id: "guard",
                    name: "PF1ECaravans.TravelerRole.SpellCaster.Guard",
                    _changes: [{
                        formula: "1",
                        target: "caravan_offense",
                        type: "circumstance"
                    }],
                    _contextNotes: [{
                        target: "caravan_security",
                        text: "+1 to avoid being surprised"
                    }]
                },
                {
                    id: "guide",
                    name: "PF1ECaravans.TravelerRole.SpellCaster.Guide",
                    _changes: [{
                        formula: "1",
                        target: "caravan_security",
                        type: "circumstance"
                    }]
                },
                {
                    id: "healer",
                    name: "PF1ECaravans.TravelerRole.SpellCaster.Healer",
                    _contextNotes: [{
                        target: "caravan_rest",
                        text: "Provides long-term care for up to 6 travelers"
                    }]
                },
                {
                    id: "scoutFood",
                    name: "PF1ECaravans.TravelerRole.SpellCaster.ScoutFood",
                    _changes: [{
                        formula: "-3",
                        target: "caravan_consumption",
                        type: "circumstance"
                    }]
                },
                {
                    id: "scoutSecurity",
                    name: "PF1ECaravans.TravelerRole.SpellCaster.ScoutSecurity",
                    _changes: [{
                        formula: "1",
                        target: "caravan_security",
                        type: "circumstance"
                    }, {
                        formula: "-1",
                        target: "caravan_consumption",
                        type: "untyped"
                    }]
                }
            ]
        },
        trader: {
            name: "PF1ECaravans.TravelerRole.Trader",
            monthlyWage: 10
        },
        wainwright: {
            name: "PF1ECaravans.TravelerRole.Wainwright",
            monthlyWage: 10
        },
        custom: {
            name: "PF1ECaravans.TravelerRole.Custom",
        }
    };
}
