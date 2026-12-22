import {MODULE_ID} from "../_moduleId.mjs";

/**
 * Report the results of a caravan's rest in chat
 *
 * @param {Actor} actor - The caravan
 * @param {object} report - Results of the rest
 */
export async function sendRestChatMessage(actor, report) {
    const context = {
        ...report,
        description: _loc("PF1ECaravans.Rest.Description", {
            actorName: `@UUID[${actor.uuid}]`,
            hours: report.hours
        }),
        newCondition: report.conditionChangedTo
            ? _loc(`PF1ECaravans.Conditions.${report.conditionChangedTo.capitalize()}`)
            : null
    };

    const messageData = {
        style: CONST.CHAT_MESSAGE_STYLES.OTHER,
        speaker: ChatMessage.implementation.getSpeaker({actor, token: actor.token}),
        flags: {[MODULE_ID]: {resting: true}},
        content: await foundry.applications.handlebars.renderTemplate(
            `modules/${MODULE_ID}/templates/chat/caravan-rest.hbs`,
            context
        )
    };

    // The report is never hidden from the user who caused it
    let mode = game.settings.get("core", "messageMode");
    if (mode === "blind" || (mode === "self" && !game.user.isGM)) mode = "gm";
    if (mode === "gm") {
        messageData.whisper = game.users.filter(user => user.isGM || user.isSelf).map(user => user.id);
    }
    ChatMessage.implementation.applyMode(messageData, mode);

    return ChatMessage.implementation.create(messageData);
}
