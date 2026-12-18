// v14test27: one pure (no imports) home for feat-source accounting, shared by
// the drop validator, both available-items readers (actor.availableItems and
// the character data model), and item migration, so they cannot drift apart.
//
// Live defect this fixes: a feat whose source the player explicitly chose as
// "General Feats" in the "Select an unused feat source." dialog still left
// General Feats remaining unchanged. Both readers treated an explicit
// "General Feats" exactly like no choice at all (`!type || type ===
// "General Feats"`) and re-inferred a bonus/starting category from
// possibleProviders, decrementing that pool (or, via the broken backup
// spill below, no pool) instead of the chosen one. The dialog only appears
// when more than one provider has a slot, so a competing category was
// guaranteed to exist. An explicit category is now authoritative; the
// legacy inference below runs only when no category was ever recorded.

export const GENERAL_FEATS = "General Feats";

/**
 * Normalise a stored category to a plain string, or undefined when there is
 * no unambiguous one. Tolerates the shapes shipped code could write:
 * a string (dialog / preselected answer), a JSON-quoted string, and the
 * one-element array the single-provider drop path used to assign into the
 * StringField. A multi-element array records no single choice, so it is
 * not guessed at.
 */
export function normalizeActiveCategory(value) {
    if (Array.isArray(value)) {
        const distinct = [...new Set(value.map(normalizeActiveCategory).filter(Boolean))];
        return distinct.length === 1 ? distinct[0] : undefined;
    }
    if (typeof value !== "string") {
        return undefined;
    }
    let category = value.trim();
    if (category.length > 1 && category.startsWith('"') && category.endsWith('"')) {
        try {
            const parsed = JSON.parse(category);
            if (typeof parsed === "string") {
                category = parsed.trim();
            }
        } catch {
            // Not JSON after all; keep the literal string.
        }
    }
    return category || undefined;
}

/**
 * The category recorded on the item itself, if any. bonusFeatCategory is
 * the pre-activeCategory field name; it is absent from the item schema, so
 * migration folds it into activeCategory before cleanData can strip it.
 */
export function explicitActiveCategory(system) {
    return normalizeActiveCategory(system?.activeCategory)
        || normalizeActiveCategory(system?.bonusFeatCategory);
}

/**
 * Which available-items pool one unsupplied feat consumes.
 * @returns {{type: string, explicit: boolean}} explicit when the category
 * was recorded on the feat (chosen in the dialog, preselected, or the only
 * provider at drop time); such a feat always consumes that pool, including
 * "General Feats". Only a feat with nothing recorded falls through to the
 * pre-existing legacy inference, in its original order: a specifically
 * provided feat, then a bonus-feat category (the sole one, or the first
 * that has a pool), then a starting-feats dynamic group, then General.
 */
export function resolveFeatCategory(feat, availableItems = {}, specificProvided = {}, dynamicGroups = {}) {
    const explicit = explicitActiveCategory(feat?.system);
    if (explicit) {
        return {type: explicit, explicit: true};
    }

    let type = specificProvided[`FEAT:${feat.finalName}`] || GENERAL_FEATS;

    if (type === GENERAL_FEATS) {
        const bonusFeatCategories = (feat.system.possibleProviders || [])
            .filter(category => typeof category === "string" && category !== GENERAL_FEATS);
        if (bonusFeatCategories.length === 1) {
            type = bonusFeatCategories[0];
        } else if (bonusFeatCategories.length > 1) {
            type = bonusFeatCategories.find(category => category in availableItems) || type;
        }
    }

    if (type === GENERAL_FEATS) {
        for (const [group, featNames] of Object.entries(dynamicGroups)) {
            if (featNames.includes(feat.finalName)) {
                type = group;
                break;
            }
        }
    }

    return {type, explicit: false};
}

/**
 * Consume reduceBy from one pool, deleting pools that reach zero (the
 * readers' original convention). When a backup pool is given and the named
 * pool goes negative, the deficit spills into the backup: the old code
 * wrote that sum back into the named pool and then zeroed it, so the backup
 * was never reduced and the item counted nowhere. Callers pass no backup
 * for an explicitly chosen category, so a chosen pool is always the one
 * decremented (and shows negative rather than silently moving pools if its
 * provider is later removed). A pool never spills into itself.
 */
export function reduceAvailableItems(availableItems, type, reduceBy = 1, backupType = null) {
    type = type || backupType;
    if (!type) {
        return availableItems;
    }
    availableItems[type] = (availableItems[type] || 0) - reduceBy;

    if (backupType && backupType !== type && availableItems[type] < 0) {
        availableItems[backupType] = (availableItems[backupType] || 0) + availableItems[type];
        availableItems[type] = 0;
    }

    if (availableItems[type] === 0) {
        delete availableItems[type];
    }
    if (backupType && availableItems[backupType] === 0) {
        delete availableItems[backupType];
    }
    return availableItems;
}
