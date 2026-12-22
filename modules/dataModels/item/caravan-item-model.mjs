/** Prefix of the IDs given to changes and context notes granted by an item's role or type. */
export const GRANTED_ID = "caravanGranted";

/**
 * Common base of all caravan items.
 */
export class CaravanItemModel extends pf1.models.item.abstract.BaseItemModel {
    /**
     * Changes granted by the role or type of the item. They are not part of the item's stored data.
     *
     * @type {object[]}
     */
    get grantedChanges() {
        return [];
    }

    /**
     * Context notes granted by the role or type of the item. They are not part of the item's stored data.
     *
     * @type {object[]}
     */
    get grantedContextNotes() {
        return [];
    }

    /** @override */
    static migrateData(source, ...args) {
        // Blank and null values are no longer valid
        // @since v2.0.0
        for (const change of Object.values(source.changes ?? {})) {
            if (!change) continue;
            for (const key of ["_id", "type", "operator", "priority"]) {
                if (change[key] === "" || change[key] === null) delete change[key];
            }
        }

        return super.migrateData(source, ...args);
    }

    /** @override */
    async _preCreate(data, options, user) {
        const allowed = await super._preCreate(data, options, user);
        if (allowed === false) return false;

        // Creating the item stores the migrated data, which completes any pending migration
        if (this._source._pending) this.parent.updateSource({system: {_pending: _del}});
    }

    /** @override */
    prepareBaseData() {
        super.prepareBaseData();
        this._prepareGrantedNotes();
    }

    /**
     * Make granted context notes available to the actor.
     */
    _prepareGrantedNotes() {
        for (const id of Object.keys(this.contextNotes)) {
            if (id.startsWith(GRANTED_ID)) delete this.contextNotes[id];
        }

        for (const [index, note] of this.grantedContextNotes.entries()) {
            this.contextNotes[`${GRANTED_ID}${index}`]
                = new pf1.models.components.ContextNote({...note}, {parent: this});
        }
    }

    /**
     * @override
     * @param {pf1.models.components.Change[]} changes - Changes of the actor
     */
    _prepareChanges(changes) {
        super._prepareChanges?.(changes);

        for (const [index, change] of this.grantedChanges.entries()) {
            changes.push(new pf1.models.components.MetaChange(
                {...change, _id: `${GRANTED_ID}${index}`},
                {parent: this}
            ));
        }
    }
}
