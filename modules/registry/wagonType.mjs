import {changesField, contextNotesField, optionalNumber} from "./_fields.mjs";

const fields = foundry.data.fields;
const {Registry, RegistryEntry} = pf1.registry;

export class WagonType extends RegistryEntry {
    static defineSchema() {
        return {
            ...super.defineSchema(),
            cost: optionalNumber(),
            hp: optionalNumber(),
            capacity: new fields.SchemaField({
                traveler: optionalNumber(),
                cargo: optionalNumber()
            }),
            max: optionalNumber(),
            consumption: optionalNumber(),
            _changes: changesField(),
            _contextNotes: contextNotesField(),
        }
    }
}

export class WagonTypes extends Registry {
    static model = WagonType;

    static _defaultData = {
        armoredWagon: {
            name: "PF1ECaravans.WagonType.ArmoredWagon",
            cost: 5000,
            hp: 60,
            capacity: {
                traveler: 6,
                cargo: 4
            },
            max: 2,
            consumption: 2,
            _changes: [{
                formula: "3",
                target: "caravan_armorClass",
                type: "untyped"
            }]
        },
        coveredWagon: {
            name: "PF1ECaravans.WagonType.CoveredWagon",
            cost: 500,
            hp: 20,
            capacity: {
                traveler: 6,
                cargo: 4
            },
            consumption: 2
        },
        fortuneTellerWagon: {
            name: "PF1ECaravans.WagonType.FortuneTellerWagon",
            cost: 500,
            hp: 30,
            capacity: {
                traveler: 2,
                cargo: 4
            },
            max: 1,
            consumption: 1,
            _changes: [{
                formula: "1",
                target: "caravan_travelerRoleLimit_fortuneTeller",
                type: "untyped"
            }]
        },
        horseTrain: {
            name: "PF1ECaravans.WagonType.HorseTrain",
            cost: 1200,
            hp: 10,
            capacity: {
                traveler: 6,
                cargo: 1
            },
            max: 3,
            consumption: 6,
            _changes: [{
                formula: "4",
                target: "caravan_speed",
                type: "untyped"
            }]
        },
        prisonerWagon: {
            name: "PF1ECaravans.WagonType.PrisonerWagon",
            cost: 4000,
            hp: 40,
            capacity: {
                traveler: 6,
                cargo: 2
            },
            max: 2,
            consumption: 2,
            _changes: [{
                formula: "2",
                target: "caravan_security",
                type: "untyped"
            }]
        },
        royalCarriage: {
            name: "PF1ECaravans.WagonType.RoyalCarriage",
            cost: 2500,
            hp: 30,
            capacity: {
                traveler: 4,
                cargo: 2
            },
            max: 1,
            consumption: 2,
            _changes: [{
                formula: "if(gt(@travelers.counts.entertainer.count, 0), 4)",
                target: "caravan_resolve",
                type: "untyped"
            }]
        },
        supplyWagon: {
            name: "PF1ECaravans.WagonType.SupplyWagon",
            cost: 300,
            hp: 20,
            capacity: {
                traveler: 2,
                cargo: 10
            },
            consumption: 1
        },
        custom: {
            name: "PF1ECaravans.WagonType.Custom",
        }
    };
}
