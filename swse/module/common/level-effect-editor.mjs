// v14test29: minimal editor for class LEVEL effects only.
//
// The core ActiveEffectConfig knows nothing about SWSE level semantics:
// level activity is flags.swse.level <= levelsTaken.length (not disabled),
// SWSEActiveEffect#transfer is derived from a change key with a no-op
// setter, and change keys (provides, baseAttackBonus, rolledHp) are SWSE
// attribute keys, not document paths. Live test28 the core sheet also
// failed silently (no editor, no toast). This editor edits only data
// already there -- name plus system.changes -- and never writes disabled,
// transfer, duration, flags, img, or top-level changes. Pure helpers, no
// Foundry globals, so they are offline-testable.

export function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// One editable row per existing change, plus one blank row for an addition.
// Unknown change types stay selectable so a save cannot silently rewrite them.
export function levelEffectEditorContent({name, level, changes = [], types = [], editable = true} = {}) {
    const disabled = editable ? "" : " disabled";
    const rows = [...changes, null].map((change, index) => {
        const type = change?.type ?? "";
        const options = [...new Set([...(type ? [type] : []), ...types])];
        const priority = change?.priority === null || change?.priority === undefined ? "" : change.priority;
        return `<div class="swse-level-change" data-index="${index}" style="display:flex;gap:4px;margin:2px 0">
            <input type="text" data-field="key" value="${escapeHtml(change?.key)}" placeholder="key" style="flex:2"${disabled}/>
            <select data-field="type" style="flex:1"${disabled}>${options.map(t =>
                `<option value="${escapeHtml(t)}"${t === type ? " selected" : ""}>${escapeHtml(t)}</option>`).join("")}</select>
            <input type="text" data-field="value" value="${escapeHtml(change?.value)}" placeholder="value" style="flex:2"${disabled}/>
            <input type="number" data-field="priority" value="${escapeHtml(priority)}" placeholder="priority" style="flex:1"${disabled}/>
            ${change ? `<label title="Delete this change"><input type="checkbox" data-field="delete"${disabled}/> delete</label>` : ""}
        </div>`;
    }).join("");
    return `<div class="swse-level-effect-editor">
        <div style="display:flex;gap:4px;align-items:center">
            <label>Name</label>
            <input type="text" data-field="name" value="${escapeHtml(name)}" style="flex:1"${disabled}/>
            <span>Level ${escapeHtml(level ?? "?")}</span>
        </div>
        <p>Class level changes (key, type, value, priority; blank priority stays blank).${editable ? "" : " Read-only."}</p>
        ${rows}
    </div>`;
}

// Merge edited rows back onto the plain copies by index so unknown change
// fields survive. Deleted rows and rows with both key and value empty drop.
// Blank priority is null (pack shape); invalid priority keeps the original.
// Values stay strings. Returns exactly the update payload.
export function levelEffectUpdate({name, originalName, changes = [], rows = []} = {}) {
    const edited = [];
    rows.forEach((row, index) => {
        if (!row || row.delete) return;
        const key = String(row.key ?? "").trim();
        const value = String(row.value ?? "");
        if (!key && !value.trim()) return;
        const original = changes[index];
        const change = {...(original ?? {})};
        change.key = key;
        if (row.type) change.type = String(row.type);
        change.value = value;
        const priority = String(row.priority ?? "").trim();
        if (!priority) change.priority = null;
        else if (Number.isFinite(Number(priority))) change.priority = Number(priority);
        else if (!original) change.priority = null;
        edited.push(change);
    });
    const trimmed = String(name ?? "").trim();
    return {name: trimmed || originalName, "system.changes": edited};
}
