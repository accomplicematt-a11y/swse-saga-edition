import {getInheritableAttribute} from "../attribute-helper.mjs";
import {generateAction} from "../action/generate-action.mjs";
import {migrateChangeTypes} from "../common/change-types.mjs";

//import * as fields from "../data/fields.mjs";

// v14test24: native v14 effects keep changes at system.changes; a
// top-level shim is not guaranteed, so unguarded this.changes.find in
// the transfer getter could throw on load/render. Same first-non-empty
// order as the attribute helper, without overriding core's changes.
export function swseEffectChanges(effect) {
    const found = [effect?.changes, effect?.system?.changes, effect?._source?.system?.changes]
        .find(candidate => Array.isArray(candidate) ? candidate.length > 0
            : !!candidate && typeof candidate === "object" && Object.keys(candidate).length > 0) || [];
    return Array.isArray(found) ? found : Object.values(found);
}

// v14test26: plain copies of exactly the changes the reader above
// selected, for every writer. The v14 effect back-reference is not
// change data and may be circular; key/type/value/phase/priority and
// SWSE extras survive, and legacy numeric modes gain their string type
// on the copy only (the stored/original objects are never migrated).
export function swsePlainChangeCopies(changes) {
    const copies = (Array.isArray(changes) ? changes : []).map(change => {
        if (!change || typeof change !== "object") return change;
        const {effect, ...rest} = change;
        return JSON.parse(JSON.stringify(rest));
    });
    migrateChangeTypes(copies);
    return copies;
}

export function swsePlainEffectChanges(effect) {
    return swsePlainChangeCopies(swseEffectChanges(effect));
}

/**
 * Extend the base ActiveEffect entity
 * @extends {ActiveEffect}
 */
export class SWSEActiveEffect extends ActiveEffect {

    async safeUpdate(data={}, context={}) {
        if(!this.canUserModify(game.user, 'update')) return false;
        try { await this.update(data, context); return true; }
        catch (e) { console.warn("failed update", e); return false; }
    }

    _onUpdate(data, options, userId) {
        return super._onUpdate(data, options, userId);
    }

    async setPayload(pattern, payload) {
        // v14test26: read the native/legacy shape the reader selects
        // (this.changes may be absent or empty in v14). No changes, no
        // write. Mutate the selected objects in place so an in-memory
        // clone reflects the payload, then persist plain copies at
        // system.changes only. The key is always substituted when it is
        // a string; a missing key is guarded, and 0/false values count.
        const changes = swseEffectChanges(this);
        if (!changes.length) return;
        let regExp = new RegExp(pattern, "g");
        for(const change of changes){
            if (!change || typeof change !== "object") continue;
            if (typeof change.key === "string") {
                change.key = change.key.replace(regExp, payload);
            }
            if (Array.isArray(change.value)) {
                change.value = change.value.map(val => `${val}`.replace(regExp, payload));
            } else if (change.value !== null && change.value !== undefined) {
                change.value = String(change.value).replace(regExp, payload);
            }
        }
        if(!this.pack){
            await this.safeUpdate({"system.changes": swsePlainChangeCopies(changes)});
        }
    }

    get target() {
        if ( this.parent instanceof Actor ) return this.parent;
        return this.transfer ? (this.parent.parent ?? null) : this.parent;
    }
    get transfer(){
        const inheritableAttribute = swseEffectChanges(this).find(change => change?.key === "transfer")
        return inheritableAttribute?.value === "true" || inheritableAttribute?.value === true
    }

    set transfer(value) {
        //console.warn("attempted to modify transfer");
    }

    get actions(){
        let actions = [];
        actions.push(...generateAction(this, swseEffectChanges(this)))
        return actions;
    }

    _onDelete(options, userId) {
        super._onDelete(options, userId);
        for(let link of this.links){
            let doc = this.getSiblingEffectByName(link.name);
            if(doc){
                doc.removeLink(this.name);
            }
        }
    }

    getSiblingEffectByName(name) {
        return this.parent?.effects?.find(e => e.name === name);
    }

    deleteReciprocalLinks(name){
        let doc = this.getSiblingEffectByName(name);
        //let doc2 = getDocumentByUuid(uuid);
        this.removeLink(name)
        doc?.removeLink(this.name)
    }
    async addLinks(that, type){
        if(this === that){
            return;
        }

        switch (type) {
            case "parent":
                await this.addLink("child", that)
                await that.addLink("parent", this)
                break;
            case "child":
                await this.addLink("parent", that)
                await that.addLink("child", this)
                break;
            case "mirror":
                await this.addLink("mirror", that)
                await that.addLink("mirror", this)
                break;
            case "exclusive":
                await this.addLink("exclusive", that)
                await that.addLink("exclusive", this)
                break;
        }
    }

    removeLink(name){
        let links = this.flags.swse?.links || [];
        links = links.filter(link => link.name !== name);
        let data = {"flags.swse.links": links};
        this.safeUpdate(data);
    }

    async addLink(type, effect){
        //let uuid = effect.uuid;
        let links = this.flags.swse?.links || [];
        links = links.filter(link => link.name !== effect.name);
        links.push({type, name:effect.name});
        let data = {"flags.swse.links": links};
        await this.safeUpdate(data);
    }

    async disable(disabled = true, affected = []) {
        if (this.disabled === disabled || (affected.includes(this.id))) {
            return;
        }
        for (let link of this.links) {
            if (link.type === "exclusive" && !disabled) {
                let doc = this.getSiblingEffectByName(link.name)
                affected.push(this.id)
                await doc?.disable(true, affected)
            } else if (link.type === "mirror") {
                let doc = this.getSiblingEffectByName(link.name)
                affected.push(this.id)
                await doc?.disable(disabled, affected)
            }
        }


        await this.safeUpdate({disabled}); // v14test8: top-level only, recursive merge
    }

    get isDisabled(){
        let disabled = this.disabled;
        for(let link of this.links){
            if(link.type === "parent"){
                // v14test22: addLink stores name, not uuid; tolerate stale links
                let doc = (link.uuid ? fromUuidSync(link.uuid) : null) ?? this.getSiblingEffectByName(link.name)
                disabled = disabled || !!doc?.disabled
            }
        }
        return disabled
    }

    get isMode(){
        return !this.flags.swse?.itemModifier && !this.flags.swse?.isLevel
    }

    get hasLinks(){
        return this.links.length > 0;
    }

    get links(){
        return this.flags?.swse?.links || []
    }

    get hasDuration(){
        return !this.flags?.swse?.itemModifier && !this.flags.swse?.isLevel
    }

    get hasDisable(){
        return !this.flags?.swse?.itemModifier && !this.flags.swse?.isLevel
    }

    get hideFromActor(){
        return false;
    }

    /**
     *  should this appear as an effect on an actors Mode page?  levels should be used for stats but hidden here.
     * @return {boolean}
     */
    get isActorLevelEffect(){
        return !this.flags.swse?.isLevel;
    }

    static async _onCreateOperation(documents, context) {
        super._onCreateOperation(documents, context).then(
            game.items.directory.render())
    }
    static async _onDeleteDocuments(documents, context) {
        super._onDeleteDocuments(documents, context).then(
            game.items.directory.render())
    }

    get toggles(){
        return this.flags.swse?.toggles || [];
    }

    get upgradePoints(){
        return getInheritableAttribute({entity: this, attributeKey:"upgradePointCost", reduce:"SUM"});
    }
}