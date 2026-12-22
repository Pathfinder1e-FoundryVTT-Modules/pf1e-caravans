const fields = foundry.data.fields;

const optionalNumber = () => new fields.NumberField({required: false, initial: undefined});

/** Changes granted by a registry entry. */
export const changesField = () => new fields.ArrayField(new fields.SchemaField({
    formula: new fields.StringField({initial: ""}),
    target: new fields.StringField({initial: ""}),
    type: new fields.StringField({initial: "untyped"}),
    operator: new fields.StringField({required: false, initial: undefined}),
    priority: optionalNumber(),
    continuous: new fields.BooleanField({required: false, initial: undefined}),
}));

/** Context notes granted by a registry entry. */
export const contextNotesField = () => new fields.ArrayField(new fields.SchemaField({
    target: new fields.StringField({initial: ""}),
    text: new fields.StringField({initial: ""})
}));

export {optionalNumber};
