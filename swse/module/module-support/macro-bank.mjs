// v14test70 (T25, Matt rulings 2026-12-18): the MACRO BANK.
//
// When a character is deleted or replaced, macros whose link to that
// character goes dead are NOT deleted and NOT auto-rescued. They are
// preserved in a per-player journal — a dedicated "Macro Bank" journal
// owned by the player — where the owning player can copy/paste them back
// out, re-point them, reuse them, or delete them at their own discretion.
// Purpose: a player who absentmindedly deletes a character does not lose
// their macro work.

export const MACRO_BANK_JOURNAL_NAME = "Macro Bank";

/**
 * Does this macro's command reference the given actor (by id or uuid)?
 * SWSE macros embed the actor in game.swse.makeAttack contexts (actorId /
 * actorUUID) and in rollVariable / toggleActiveEffect / rollItem calls.
 */
export function macroReferencesActor(macro, actor) {
    const command = macro?.command || "";
    if (!command) {
        return false;
    }
    return (!!actor.id && command.includes(actor.id)) || (!!actor.uuid && command.includes(actor.uuid));
}

/**
 * The users who should receive a banked copy of a macro for a deleted
 * actor: non-GM users who own the actor, plus any user (GM included) who
 * currently has the macro on their hotbar.
 */
export function macroBankRecipients(macro, actor, users) {
    const recipients = new Set();
    for (const user of users || []) {
        if (!user.isGM && actor.testUserPermission?.(user, "OWNER")) {
            recipients.add(user);
        }
        const hotbar = user.hotbar || {};
        if (Object.values(hotbar).includes(macro.id)) {
            recipients.add(user);
        }
    }
    return [...recipients];
}

export async function getOrCreateMacroBankJournal(user) {
    let journal = game.journal.find(j => j.flags?.swse?.macroBankUser === user.id);
    if (!journal) {
        journal = await JournalEntry.create({
            name: MACRO_BANK_JOURNAL_NAME,
            ownership: {default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE, [user.id]: CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER},
            flags: {swse: {macroBankUser: user.id, macroBank: true}}
        });
    }
    return journal;
}

export async function bankMacroForUser(macro, actor, user) {
    const journal = await getOrCreateMacroBankJournal(user);
    const pageName = `${macro.name} (from ${actor.name})`;
    const content = `<p>Banked when <strong>${actor.name}</strong> was deleted. Copy the command below into a new macro to reuse it.</p><pre>${macro.command}</pre>`;
    const existing = journal.pages.find(p => p.name === pageName && p.text?.content === content);
    if (existing) {
        return existing;
    }
    const [page] = await journal.createEmbeddedDocuments("JournalEntryPage", [{
        name: pageName,
        type: "text",
        text: {content, format: CONST.JOURNAL_ENTRY_PAGE_FORMATS.HTML},
        flags: {swse: {bankedMacro: macro.id, bankedFromActor: actor.uuid}}
    }]);
    return page;
}

/**
 * Bank every macro that referenced a deleted actor, into each interested
 * player's own Macro Bank journal. The macros themselves are left exactly
 * as they are — the bank is a recoverable copy, not a rescue.
 */
export async function bankMacrosForDeletedActor(actor) {
    const affected = game.macros.filter(macro => macroReferencesActor(macro, actor));
    for (const macro of affected) {
        for (const user of macroBankRecipients(macro, actor, game.users)) {
            await bankMacroForUser(macro, actor, user);
        }
    }
    return affected;
}

export function initializeMacroBank() {
    Hooks.on("deleteActor", async (actor) => {
        try {
            await bankMacrosForDeletedActor(actor);
        } catch (err) {
            console.error("SWSE macro bank: failed to bank macros for deleted actor", actor?.name, err);
        }
    });
}
