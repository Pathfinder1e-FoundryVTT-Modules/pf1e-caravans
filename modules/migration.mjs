import {CARAVAN_TYPE, isCaravanItem} from "./_moduleId.mjs";

/**
 * Store the migrated data of a caravan item.
 *
 * Data models adjust old data whenever it is loaded, but the system prevents updates of items whose changes or context
 * notes were adjusted until the result was saved. Its own migration ignores item types provided by modules.
 *
 * @param {Item} item
 */
export async function migrateItem(item) {
    const {_pending, ...system} = item.toObject().system;
    return item.update({system: _replace(system)}, {pf1: {action: "migration"}, render: false});
}

const isPending = (document) => !foundry.utils.isEmpty(document.system?._pending);

/**
 * Migrate everything carried by a caravan, as the system ignores actor types provided by modules, too.
 *
 * @param {Actor} actor
 * @returns {Promise<number>} Number of migrated items
 */
export async function migrateCaravan(actor) {
    const pending = actor.items.filter(isPending);
    for (const item of pending) {
        if (isCaravanItem(item)) await migrateItem(item);
        else await pf1.migrations.item.migrate(item);
    }
    return pending.length;
}

/**
 * Migrate all caravans and caravan items of the world. Does nothing if there is nothing left to migrate.
 */
export async function migrateWorld() {
    if (!game.users.activeGM?.isSelf) return;

    const caravans = game.actors.filter(actor => actor.type === CARAVAN_TYPE);
    for (const scene of game.scenes) {
        for (const token of scene.tokens) {
            if (!token.actorLink && token.actor?.type === CARAVAN_TYPE) caravans.push(token.actor);
        }
    }

    let count = 0;
    const attempt = async (document, fn) => {
        try {
            count += await fn(document);
        } catch (error) {
            console.error(`PF1 Caravans | Failed to migrate "${document.name}" [${document.uuid}]`, error);
        }
    };

    for (const item of game.items) {
        if (isCaravanItem(item) && isPending(item)) await attempt(item, async () => Boolean(await migrateItem(item)));
    }
    for (const caravan of caravans) await attempt(caravan, migrateCaravan);

    if (count > 0) console.log(`PF1 Caravans | Migrated ${count} item(s)`);
}
