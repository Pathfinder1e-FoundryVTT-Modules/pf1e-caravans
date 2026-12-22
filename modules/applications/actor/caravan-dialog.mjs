const {DocumentSheetV2, HandlebarsApplicationMixin} = foundry.applications.api;

/**
 * Common base of dialogs configuring an action of a caravan.
 */
export class CaravanDialog extends HandlebarsApplicationMixin(DocumentSheetV2) {
    static DEFAULT_OPTIONS = {
        tag: "form",
        form: {
            submitOnChange: false,
            closeOnSubmit: true,
        },
        classes: ["pf1", "actor-rest", "standard-form"],
        window: {
            minimizable: false,
            resizable: false,
        },
        position: {
            width: 500,
        },
        sheetConfig: false,
        ownershipConfig: false,
    };

    /** @type {Actor} */
    get actor() {
        return this.document;
    }

    /**
     * Open the dialog of an actor or focus it, if it is already open.
     *
     * @param {Actor} actor
     */
    static open(actor) {
        const app = Object.values(actor.apps).find(app => app instanceof this) ?? new this({document: actor});
        return app.render({force: true});
    }
}
