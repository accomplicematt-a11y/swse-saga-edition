// v14test28: system.levelsTaken is the list of CHARACTER levels at which a
// class was taken ([1, 2] for a Soldier 2), but the v14 schema declared it
// ArrayField(ObjectField). Foundry cleanData therefore turned every number
// into a non-number on save: the length survived (Level 2, BAB 2) while
// canRerollHealth(characterLevel) saw characterLevel > 1 as false for every
// row, so every class level rendered as fixed first-level HP (live test27:
// Soldier 2, Class HP 30 + 30 as text, no input, no re-roll) and the next
// level computed as NaN. The schema is numbers now; this pure normalizer
// repairs already-damaged entries. Valid unique integers (including the
// legacy sole 0 marker) are kept exactly; a damaged or duplicate entry gets
// the smallest positive level not used by this item, in order, which exactly
// restores a single-class character. For a damaged multiclass character the
// original interleaving was destroyed by the old schema and cannot be
// recovered per item; the count and within-class order are preserved.
export function normalizeLevelsTaken(levelsTaken) {
    if (!Array.isArray(levelsTaken)) return [];
    const parsed = levelsTaken.map(entry => {
        const value = typeof entry === "number" ? entry
            : typeof entry === "string" && entry.trim() !== "" ? Number(entry)
            : NaN;
        return Number.isInteger(value) && value >= 0 ? value : null;
    });
    const used = new Set();
    for (const value of parsed) {
        if (value !== null && !used.has(value)) used.add(value);
    }
    const seen = new Set();
    return parsed.map(value => {
        if (value !== null && !seen.has(value)) {
            seen.add(value);
            return value;
        }
        let candidate = 1;
        while (used.has(candidate)) candidate++;
        used.add(candidate);
        seen.add(candidate);
        return candidate;
    });
}
