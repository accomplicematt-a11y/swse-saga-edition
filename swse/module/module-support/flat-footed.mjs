// v14test70 (T24, Matt rulings 2026-12-18): flat-footed duration and the
// GM override.
//
// Duration is rules as written, combined reading of Core pp.143 and 149:
// flat-footed ends at the EARLIER of (a) the combatant acting (including
// in the surprise round) or (b) the start of their first regular turn in
// the Initiative Order. Flat-footed only applies when a battle begins
// with a surprise round; whether it applies at all is the GM's call,
// made through the GM-only toggle below.
//
// State lives on the combatant: flags.swse.flatFooted === true.

export function isFlatFooted(combatant) {
    return combatant?.flags?.swse?.flatFooted === true;
}

/**
 * Which combatants stop being flat-footed when the turn advances.
 * previousId acted (their turn ended) -> clear. The new current
 * combatant in round 2+ has reached the start of their first regular
 * turn (round 1 being the surprise round) -> clear. Pure and exported
 * for offline tests.
 */
export function flatFootedClearsOnAdvance({previousId = null, currentId = null, round = 1} = {}) {
    const clears = [];
    if (previousId) {
        clears.push(previousId);
    }
    if (currentId && round >= 2 && currentId !== previousId) {
        clears.push(currentId);
    }
    return [...new Set(clears)];
}

export async function clearFlatFooted(combat, combatantIds) {
    for (const id of combatantIds) {
        const combatant = combat.combatants.get(id);
        if (combatant && isFlatFooted(combatant)) {
            await combatant.update({"flags.swse.flatFooted": false});
        }
    }
}

/**
 * Combat hook: on a forward turn advance, apply the duration rule.
 * updateData carries the new turn/round; combat.turns is initiative order.
 */
export async function onCombatTurnAdvance(combat, updateData) {
    if (!combat?.turns?.length) {
        return;
    }
    const round = updateData.round ?? combat.round;
    const turn = updateData.turn ?? combat.turn;
    const current = combat.turns[turn];
    const previous = turn > 0 ? combat.turns[turn - 1]
        : (round > 1 ? combat.turns[combat.turns.length - 1] : undefined);
    await clearFlatFooted(combat, flatFootedClearsOnAdvance({
        previousId: previous?.id ?? null,
        currentId: current?.id ?? null,
        round
    }));
}

/**
 * GM-only flat-footed toggle. The button is labelled "GM only" on its
 * face so it is announced that only the GM sees/uses it; the handler
 * also refuses non-GM users outright.
 */
export async function toggleFlatFooted(combatant) {
    if (!game.user?.isGM) {
        return false;
    }
    await combatant.update({"flags.swse.flatFooted": !isFlatFooted(combatant)});
    return true;
}

export function initializeFlatFooted() {
    Hooks.on("updateCombat", async (combat, updateData, updateOptions) => {
        if (updateOptions?.direction > 0) {
            await onCombatTurnAdvance(combat, updateData);
        }
    });

    Hooks.on("renderCombatTracker", (app, html) => {
        if (!game.user?.isGM) {
            return;
        }
        const root = html instanceof HTMLElement ? html : html?.[0];
        if (!root) {
            return;
        }
        for (const row of root.querySelectorAll(".combatant[data-combatant-id]")) {
            const combatant = app.combat?.combatants.get(row.dataset.combatantId);
            if (!combatant) {
                continue;
            }
            const button = document.createElement("button");
            button.type = "button";
            button.classList.add("swse-flat-footed-toggle");
            if (isFlatFooted(combatant)) {
                button.classList.add("active");
            }
            // The label announces the restriction on the button itself.
            button.textContent = isFlatFooted(combatant) ? "GM only: Flat-Footed (on)" : "GM only: Flat-Footed";
            button.title = "GM only: toggle this combatant's flat-footed state";
            button.addEventListener("click", async (event) => {
                event.preventDefault();
                event.stopPropagation();
                await toggleFlatFooted(combatant);
            });
            row.appendChild(button);
        }
    });
}
