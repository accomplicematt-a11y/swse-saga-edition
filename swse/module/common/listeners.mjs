import {SWSEActiveEffect, swsePlainEffectChanges} from "../active-effect/active-effect.mjs";
import {levelEffectEditorContent, levelEffectUpdate} from "./level-effect-editor.mjs";
import {addBlankMode, addBlankModificationEffect} from "./util.mjs";

export function onChangeControl(event) {
    event.preventDefault();

    let element = $(event.currentTarget);
    let type = element.data("action-type")
    const {changes, updatePath} = getChanges.call(this);
    let update;
    switch (type) {
        case 'add':
            update = {};
            update[updatePath] = changes;
            update[updatePath].push({key: "", mode: 2, value: ""});
            break;
        case 'delete':
            let index = element.data("index")
            update = {};
            update[updatePath] = [];
            for (let i = 0; i < changes.length; i++) {
                if (index !== i) {
                    update[updatePath].push(changes[i]);
                }
            }
            break;
        default:
            return;
    }
    this.object.safeUpdate(update);
}

export function _onLinkControl(event) {
    event.preventDefault();

    let element = $(event.currentTarget);
    let type = element.data("action-type")
    if ('delete' === type) {
        let name = element.data("name")
        this.object.deleteReciprocalLinks(name)

    }
}

// v14test29: class level effects get the minimal SWSE editor (see
// level-effect-editor.mjs); everything else keeps the core sheet, but its
// render is verified -- test28 a render that resolved without a visible
// window was indistinguishable from success.
async function openEffectEditor(doc, sheet) {
    if (doc.flags?.swse?.isLevel) {
        const changes = swsePlainEffectChanges(doc);
        const editable = !!doc.canUserModify?.(game.user, "update");
        const buttons = {};
        if (editable) buttons.save = {
            icon: '<i class="fas fa-check"></i>', label: "Save",
            callback: async html => {
                const root = html instanceof HTMLElement ? html : html?.[0];
                const rows = [...root.querySelectorAll(".swse-level-change")].map(row => ({
                    key: row.querySelector('[data-field="key"]')?.value,
                    type: row.querySelector('[data-field="type"]')?.value,
                    value: row.querySelector('[data-field="value"]')?.value,
                    priority: row.querySelector('[data-field="priority"]')?.value,
                    delete: !!row.querySelector('[data-field="delete"]')?.checked
                }));
                try {
                    const ok = await doc.safeUpdate(levelEffectUpdate({
                        name: root.querySelector('[data-field="name"]')?.value,
                        originalName: doc.name, changes, rows}));
                    if (ok === false) throw new Error("the level effect could not be updated");
                    sheet?.render?.();
                } catch (error) {
                    console.error("SWSE: level effect save failed", error);
                    ui.notifications?.error(`SWSE: the level effect could not be saved: ${error?.message ?? error}`);
                }
            }
        };
        buttons.close = {icon: '<i class="fas fa-times"></i>', label: "Close", callback: () => {}};
        const dialog = new Dialog({
            title: `${doc.name} (class level)`,
            content: levelEffectEditorContent({name: doc.name, level: doc.flags.swse.level,
                changes, types: Object.keys(CONST.ACTIVE_EFFECT_CHANGE_TYPES ?? {}), editable}),
            buttons, default: editable ? "save" : "close"
        }, {width: 640});
        dialog.render(true);
        // v14test30: appv1 render() returns the instance, not a promise;
        // verify the window actually arrived instead of failing silently.
        for (let i = 0; i < 40; i++) {
            const el = dialog.element instanceof HTMLElement ? dialog.element : dialog.element?.[0];
            if (dialog.rendered && el?.isConnected) { dialog.bringToTop?.(); return; }
            await new Promise(resolve => setTimeout(resolve, 50));
        }
        throw new Error(`level editor did not render (state=${dialog.state ?? dialog._state}, rendered=${dialog.rendered})`);
    }
    const effectSheet = doc.sheet;
    if (!effectSheet) throw new Error("no sheet registered for that effect");
    await effectSheet.render({force: true});
    const el = effectSheet.element instanceof HTMLElement ? effectSheet.element : effectSheet.element?.[0];
    if (!effectSheet.rendered || !el?.isConnected) {
        throw new Error(`sheet did not render (state=${effectSheet.state ?? effectSheet._state}, rendered=${effectSheet.rendered})`);
    }
    effectSheet.bringToFront?.();
}

export async function onEffectControl(event){
    event.stopPropagation();
    event.preventDefault?.();
    // v14test29: dataset directly (no jQuery .data() coercion/cache), and
    // the whole resolution + view guarded. Test28 silence could be a throw
    // before the try, or the catch re-evaluating a throwing doc.sheet
    // getter; every failure now toasts with its message.
    const dataset = event.currentTarget?.dataset ?? {};
    let effectId = dataset.effectId;
    const effectUuid = dataset.effectUuid;
    let doc;
    let parentDoc;
    try {
        if(effectUuid){
            doc = fromUuidSync(effectUuid);
            let toks = effectUuid.split(".");
            effectId = toks[toks.length-1]
            parentDoc = doc?.parent;
        } else {
            parentDoc = this.object;
            doc = this.object?.effects?.get(effectId)
        }
        if (!doc) {
            // v14test27/28: rows carry the effect UUID; match the row, not
            // the anchor itself.
            const row = event.currentTarget.closest?.("li[data-uuid]");
            const rowUuid = row?.dataset?.uuid;
            doc = (rowUuid ? fromUuidSync(rowUuid) : null)
                ?? this.object?.effects?.get(row?.dataset?.effectId);
            if (doc) {
                effectId = doc.id;
                parentDoc = doc.parent ?? parentDoc;
            }
        }
        if (dataset.type === 'view') {
            if (!doc) {
                ui.notifications?.warn("SWSE: that effect could not be found.");
                return;
            }
            await openEffectEditor(doc, this);
            return;
        }
    } catch (error) {
        console.error("SWSE: effect control failed", effectId, effectUuid, error);
        ui.notifications?.error(`SWSE: the effect editor failed to open: ${error?.message ?? error}`);
        return;
    }

    switch (dataset.type){
        case 'delete':
            if (doc) parentDoc.deleteEmbeddedDocuments("ActiveEffect", [effectId]);
            break;
        case 'disable':
            // v14test23: most templates carry data-effect-id, not uuid;
            // doc was already resolved either way above.
            doc?.disable(!event.currentTarget.checked)
            break;
        case "add-modification":
        case "add-mode":
            // v14test29: an unawaited create rejection was a silent dead icon.
            try {
                await (dataset.type === "add-mode" ? addBlankMode : addBlankModificationEffect)
                    .call(parentDoc ?? this.object);
            } catch (error) {
                console.error("SWSE: effect create failed", dataset.type, error);
                ui.notifications?.error(`SWSE: could not add that effect: ${error?.message ?? error}`);
            }
            break;
    }
}
export function _adjustPropertyBySpan(event) {
    event.preventDefault();
    const el = event.currentTarget;

    const value = el.tagName.toUpperCase() === "INPUT" ? el.value : el.innerText;

    let name = el.getAttribute("name");
    if (el.dataset.name) {
        name = el.dataset.name;
    }

    if (name) {
        let updateTarget = this.object;
        let data = {};
        data[name] = value;
        updateTarget.safeUpdate(data);
    }

    // Update on lose focus
    if (event.originalEvent instanceof MouseEvent) {
        if (!this._submitQueued) {
            $(el).one("mouseleave", (event) => {
                this._onSubmit(event, {preventClose: true});
            });
        }
    } else this._onSubmit(event, {preventClose: true});
}

export function onSpanTextInput(event, callback = null, type) {
    const el = event.currentTarget;
    const parent = el.parentElement;

    // Replace span element with an input (text) element
    const newEl = document.createElement(`INPUT`);
    newEl.type = type;
    if (el.dataset) {
        for (let attr of Object.keys(el.dataset)) {
            newEl.dataset[attr] = el.dataset[attr];
        }
    }

    // Set value of new input element
    let prevValue = el.innerText;
    if (el.classList.contains("placeholder")) prevValue = "";

    newEl.value = el.dataset.editableValue || prevValue;

    // Toggle classes
    const forbiddenClasses = ["placeholder", "direct", "allow-relative"];
    for (let cls of el.classList) {
        if (!forbiddenClasses.includes(cls)) newEl.classList.add(cls);
    }

    // Replace span with input element
    parent.replaceChild(newEl, el);
    let changed = false;
    let hasRun = false;
    if (callback) {
        newEl.addEventListener("change", (...args) => {
            if(hasRun) return;
            hasRun = true
            changed = true;

            if (newEl.value === prevValue) {
                this._render();
            } else {
                callback.call(this, ...args);
            }
        });
        newEl.addEventListener("keyup", (...args) => {
            let event = args[0];
            if (['Enter', 'NumpadEnter'].includes(event.code)) {
                if(hasRun) return;
                hasRun = true
                changed = true;

                if (newEl.value === prevValue) {
                    this._render();
                } else {
                    callback.call(this, ...args);
                }
            }
        });
    }
    //newEl.addEventListener("focusout", _onFocusOut.bind(this));
   // newEl.addEventListener("keyup", _onEnter.bind(this));

    // Select text inside new element
    newEl.focus();
    newEl.select();
}

function _onEnter(event, changed)  {
    if (event.code === 'Enter' || event.code === 'NumpadEnter') {
        event.stopPropagation();
        if (!changed) {
            let data = {}
            data[event.currentTarget.dataset.name] = event.currentTarget.value
            this.document.safeUpdate(data);
            this._render()
        }

    }
}

function _onFocusOut(event, changed)  {
    event.stopPropagation();
    if (!changed) {
        let data = {}
        data[event.currentTarget.dataset.name] = event.currentTarget.value
        this.document.safeUpdate(data);
        this._render()
    }

}

export function onToggle(event) {
    event.stopPropagation();
    const target = $(event.currentTarget)
    let toggleId = target.data("toggleId")
    let data = {};
    const {system, updatePath} = getSystem.call(this);

    let toggles = system.toggles || {};
    data[`${updatePath}.toggles.${toggleId}`] = !(toggles[toggleId] || false)

    this.object.safeUpdate(data);
}

function getChanges() {
    if (this.object instanceof SWSEActiveEffect) {
        return {changes: this.object.changes || [], updatePath: 'changes'}
    }
    return {changes: this.object.system.changes || [], updatePath: 'system.changes'}
}

function getSystem() {
    if (this.object instanceof SWSEActiveEffect) {
        return {system: this.object.flags.swse, updatePath: 'flags.swse'}
    }
    return {system: this.object.system, updatePath: 'system'}
}

function getRoot(path = "") {
    if (this.object instanceof SWSEActiveEffect) {
        return {root: this.object, updatePath: ''}
    }
    return {root: this.object.system, updatePath: ""}
}

export function changeText(event) {
    let {system, updatePath} = getRoot.call(this);
    const target = event.target
    const name = target.name || $(target).data("name");
    if(!name){
        return;
    }
    const update = {}

    update[`${updatePath}${name}`] = target.value

    this.object.safeUpdate(update);
}

export function changeSelect(event) {
    let {system, updatePath} = getRoot.call(this);
    const target = event.target
    const name = target.name || $(target).data("name");
    if(!name){
        return;
    }
    const update = {}

    update[`${updatePath}${name}`] = target.value

    this.object.safeUpdate(update);
}

export function uniqueSelection(selects) {
    const selectedValues = [];
    for(const select of selects){
        if(!select.value || select.value === "--"){
            continue;
        }
        selectedValues.push( select.value);
    }

    for (const select of selects){
        for (const option of select.options){

            option.disabled = select.value !== option.value && selectedValues.includes(option.value);
        }
    }
}

export function initializeUniqueSelection(selects) {
    const selected = [];
    for (const select of selects) {
        for (const o of select.options) {
            if (!selected.includes(o.value)) {
                o.selected = true;
                break;
            }
        }
        selected.push(select.value)
    }
    uniqueSelection(selects)
}

export function changeCheckbox(event) {
    const target = event.target
    const name = target.name || $(target).data("name");
    if(!name){
        return;
    }
    let {system, updatePath} = getRoot.call(this, name);
    const type = $(target).data("type");
    const checked = type === "inverse" ? !target.checked : target.checked;
    const update = {}

    update[`${updatePath}${name}`] = checked

    this.object.safeUpdate(update);
}

export function changeRadio(event) {
    const target = event.target
    const name = target.name || $(target).data("name");
    if(!name){
        return;
    }
    let {system, updatePath} = getRoot.call(this, name);

    const update = {}

    update[`${updatePath}${name}`] =  target.value

    this.object.safeUpdate(update);
}