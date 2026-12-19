import {resolveShield} from "./health.mjs";
import {
    ALPHA_FINAL_NAME,
    COMMMA_LIST,
    convertOverrideToMode,
    filterItemsByTypes,
    getActorFromId,
    getVariableFromActorData,
    inheritableItems,
    innerJoin,
    mergeColor,
    mostBeneficialDamageReduction,
    resolveExpression,
    resolveWeight,
    toChat,
    toNumber,
    toShortAttribute,
    unique
} from "../common/util.mjs";
import {formatPrerequisites, meetsPrerequisites} from "../prerequisite.mjs";
import {generateArmorBlock} from "./defense.mjs";
import {SWSEItem} from "../item/item.mjs";
import {CLASSES_BY_STARTING_FEAT, COLORS, KNOWN_WEIRD_UNITS, sizeArray, skills} from "../common/constants.mjs";
import {getInheritableAttribute, getResolvedSize} from "../attribute-helper.mjs";
import {activateChoices} from "../choice/choice.mjs";
import {errorsFromActor, warningsFromActor} from "./warnings.mjs";
import {SimpleCache} from "../common/simple-cache.mjs";
import {SWSE} from "../common/config.mjs";
import {AttackDelegate} from "./attack/attackDelegate.mjs";
import {cleanItemName, resolveEntity} from "../compendium/compendium-util.mjs";
import {VALIDATORS} from "./actor-item-validation.js";
import {generateAction} from "../action/generate-action.mjs";
import {ActorAmmunitionDelegate} from "../item/ammunition/ammunitionDelegate.mjs";
import {WeightDelegate} from "./weightDelegate.mjs";
import {getGridSizeFromSize} from "./size.mjs";
import {bypassShields} from "../common/conditionalHelpers.mjs";
import {depthMerge, titleCase} from "../common/helpers.mjs";
import {CrewDelegate, slotEquals} from "./crewDelegate.mjs";
// v14test26: function declaration only; already in this import cycle
// via attribute-helper.
import {swseEffectChanges} from "../active-effect/active-effect.mjs";
// v14test27: pure, no imports, no cycle.
import {GENERAL_FEATS, reduceAvailableItems, resolveFeatCategory} from "./feat-source.mjs";

export function getEntityKey(entity) {
    return `${entity.type}:${entity.name}`;
}

/**
 * Extend the base Actor entity
 * @extends {Actor}
 */
class SWSEActor extends Actor {

    /**
     * Augment the basic actor data with additional dynamic data.
     */
     prepareData() {

        this._pendingUpdates = {};
        this.resolvedVariables = new Map();
        this.resolvedNotes = new Map();
        this.resolvedLabels = new Map();
        this.formulaFunctions = new Map();
        this.formulaFunctions['@charLevel'] = (actor) => actor.characterLevel;
        if (this.skipPrepare) {
            return;
        }

        this.cache = new SimpleCache()
        if (this.type === 'computer') {
            // v14test6: computers have no settings/abilities/links; the shared path
            // threw on this.system.settings.isNPC, so the sheet never opened.
            this.attack = new AttackDelegate(this);
            this.weight = new WeightDelegate(this);
            this.ammunitionDelegate = new ActorAmmunitionDelegate(this);
            this.crew = new CrewDelegate(this);
            this._prepareComputerData(this.system);
            super.prepareData();
            return;
        }
        //TODO compartmentalize these and make the amll dynamic formulas and defined in a single place
        this.initializeCharacterSettings()
        this.handleAbilityScore()


        this.cache = new SimpleCache()

        this.attack = new AttackDelegate(this);
        this.weight = new WeightDelegate(this);
        this.ammunitionDelegate = new ActorAmmunitionDelegate(this);
        this.crew = new CrewDelegate(this);



        // if (this.updateLegacyActor()) {
        //     return;
        // }
        // const system = this.system;
        // system.description = system.description || ""
        //
        //
        //
        //
        // if (this.type === 'vehicle')

            //this.initializeCharacterSettings();


        this.handleActorLinks(this.system);
        let promise = this.handleTokenupdates();

        super.prepareData();

        // if(Object.values(this._pendingUpdates).length > 0){
        //     this.safeUpdate(this._pendingUpdates);
        // }
    }


    handleActorLinks(system) {
        for (let link of this.actorLinks) {
            let linkedActor = fromUuidSync(link.uuid);
            if (!linkedActor) continue;
            let reciLink = linkedActor.actorLinks?.find(link => link.uuid === this.uuid)

            if (!reciLink) continue;
            const oldLink = JSON.stringify(reciLink);
            let system = this.getCachedLinkData(this.type, link.position, this, reciLink)

            if (oldLink !== JSON.stringify(system)) {
                let actorLinks = linkedActor.actorLinks;
                linkedActor.safeUpdate({"system.actorLinks": actorLinks});
            }
        }

        // v14test26: link reconciliation is a world-actor write; never
        // run it for a token actor or a compendium actor.
        if (this.id && !this.isToken && !this.pack) {
            if (this.type === "npc") {
                this.safeUpdate({"type": "character", "system.settings.isNPC": true}, {updateChanges: false});
            } else if (this.type === "npc-vehicle") {
                this.safeUpdate({
                    "type": "vehicle",
                    "system.settings.isNPC": true
                }, {updateChanges: false});

            } else if (system.settings.isNPC && this.prototypeToken.actorLink) {
                const documents = canvas.tokens?.placeables
                    ?.filter(t => t.actor?.id === this.id)
                    .map(t => t.document) ?? [];
                this.setActorLinkOnActorAndTokens(documents, false);
            } else if (!system.settings.isNPC && !this.prototypeToken.actorLink) {
                const documents = canvas.tokens?.placeables
                    ?.filter(t => t.actor?.id === this.id)
                    .map(t => t.document) ?? [];
                this.setActorLinkOnActorAndTokens(documents, true);
            }
        }
    }

    handleTokenupdates() {
        if (this.type === "character") {
            const tokenUpdates = {};

            if (!!this.system.settings.autoSizeToken) {

                //adjust tokens to size
                const newSize = sizeArray[getResolvedSize(this)]
                this.system.size = newSize;
                this._pendingUpdates["system.size"] = newSize;
                const gridSize = getGridSizeFromSize(newSize);
                tokenUpdates["width"] = gridSize;
                tokenUpdates["height"] = gridSize;
            }

            if (!!this.system.settings.allowSheetLighting) {
                let auraColors = getInheritableAttribute({attributeKey: "auraColor", entity: this, reduce: "VALUES"})

                auraColors = auraColors.filter(color => !!color).map(color => {
                    if (color.startsWith("#")) {
                        return color;
                    }
                    return COLORS[color];
                }).filter(color => !!color)

                const auraLuminosity = getInheritableAttribute({
                    attributeKey: "auraLuminosity",
                    entity: this,
                    reduce: "SUM"
                })
                tokenUpdates['light.luminosity'] = auraLuminosity || 0.30 + auraColors.length * 0.10

                const auraBright = getInheritableAttribute({attributeKey: "auraBright", entity: this, reduce: "SUM"})
                tokenUpdates['light.bright'] = auraBright || 0.20 + auraColors.length * 0.10

                const auraDim = getInheritableAttribute({attributeKey: "auraDim", entity: this, reduce: "SUM"})
                tokenUpdates['light.dim'] = auraDim || 0.50 + auraColors.length * 0.20

                tokenUpdates['light.color'] = mergeColor(auraColors);

                const auraAnimationType = getInheritableAttribute({
                    attributeKey: "auraAnimationType",
                    entity: this,
                    reduce: "FIRST"
                })
                if (auraAnimationType) {
                    const auraAnimationSpeed = getInheritableAttribute({
                        attributeKey: "auraAnimationSpeed",
                        entity: this,
                        reduce: "FIRST"
                    })
                    const auraAnimationIntensity = getInheritableAttribute({
                        attributeKey: "auraAnimationIntensity",
                        entity: this,
                        reduce: "FIRST"
                    })
                    tokenUpdates['animation'] = {
                        type: auraAnimationType,
                        speed: auraAnimationSpeed,
                        intensity: auraAnimationIntensity,
                        reverse: false
                    };
                }
            }


            if (Object.keys(tokenUpdates).length > 0) {
                const dependentTokens = this.getDependentTokens({linked: true});
                for (const tokenDocument of dependentTokens) {
                    if (tokenDocument._id && game) {
                        // v14test39: prepareData runs often; write a linked
                        // token only for auto-size/lighting values that
                        // differ from what that token already carries.
                        const changed = Object.fromEntries(Object.entries(tokenUpdates)
                            .filter(([key, value]) => JSON.stringify(foundry.utils.getProperty(tokenDocument, key)) !== JSON.stringify(value)));
                        if (Object.keys(changed).length === 0) continue;
                        try {
                            tokenDocument.update(changed);
                        } catch (e) {
                            console.log(e)
                        }
                    }
                }
            }
        }
    }




    /**
     * Handles the deletion process for the object, including removing associated actor links, and delegates further deletion to the parent class method.
     *
     * @param {object} options - Configuration options for the delete operation.
     * @param {string} userId - The ID of the user initiating the deletion.
     * @return {Promise} A promise that resolves once all deletion operations are completed.
     */
    async _onDelete(options, userId) {
        const links = [];
        for (const actorLink of this.actorLinks) {
            const actor = game.actors.get(actorLink.id);
            links.push(this.removeActorLink(actor))
        }
        await Promise.all(links)
        return super._onDelete(options, userId);
    }

    _onCreateDescendantDocuments(parent, collection, documents, data, options, userId) {
        super._onCreateDescendantDocuments(parent, collection, documents, data, options, userId);

        //remove other condition ActiveEffects.  should identifying a condition ActiveEffect be done differently?
        if ("effects" === collection) {
            let activeEffect = documents[0];
            // v14test23: persistent conditions coexist with the regular
            // condition track, matching clearGroupedEffect(). Only a new
            // regular condition replaces other regular conditions.
            const isRegularCondition = effect => Array.from(effect?.statuses ?? [])
                .some(status => status.startsWith('condition') && !status.startsWith('condition-persistent'));
            if (isRegularCondition(activeEffect)) {
                this.effects
                    .filter(effect => effect !== activeEffect && isRegularCondition(effect))
                    .map(effect => effect.delete())
            }
        }
    }

    _onUpdate(changed, options, userId) {
        depthMerge(this._pendingUpdates, changed);
        return super._onUpdate(changed, options, userId);
    }

    _onUpdateDescendantDocuments(parent, collection, documents, changes, options, userId) {
        super._onUpdateDescendantDocuments(parent, collection, documents, changes, options, userId);
        this.reset()
    }

    getRollData() {
        this.system.initiative = this.system.skills?.Initiative?.value || 0;
        return super.getRollData();
    }

    getCached(key, fn) {
        if (!this.cache || this.cacheDisabled) {
            return fn();
        }
        return this.cache.getCached(key, fn)
    }

    setResolvedVariable(key, variable, label, notes) {
        this.resolvedVariables.set(key, variable);
        this.resolvedLabels.set(key, label);
        this.resolvedNotes.set(key, Array.isArray(notes) ? notes : [notes]);
    }

    async safeUpdate(data = {}, context = {}) {
        let user = game.user;

        if(context.bypass){

            let userId = this.permission < 3 ? Object.entries(this.ownership).find(o => o[1] >= 3)[0] : ""
            user = game.users.get(userId);
            context.owner = userId;
        }

        // Ensure the document actually exists in the collection and hasn't been deleted
        // v14test21: unlinked token actors are not in game.actors.
        // Return whether the write happened; callers that queue or
        // transfer must not treat a permission/existence no-op as done.
        const exists = this.isToken ? !!this.token : (this.id && game.actors.has(this.id));
        if (!exists || !user || !this.canUserModify(user, 'update') || this.pack) return false;
        try { await this.update(data, context); return true; }
        catch (e) { console.warn("failed update", e); return false; }
    }

    static async updateDocuments(updates=[], operation={}) {
        if ( operation.parent?.pack ) operation.pack = operation.parent.pack;
        operation.updates = updates;
        let user;
        if(operation.bypass){
            user = game.users.get(operation.owner);
        }
        for (const update of operation.updates) {
            if(!update._id){
                update._id = this. _id //.id;
            }

            if(Object.hasOwn(update, "type")){
                operation.recursive = false;
            }
        }
        return await this.database.update(this.implementation, operation, user);
    }

    async setActorLinkOnActorAndTokens(documents, val) {
        // v14test26: prepareData can run many times while an update is
        // in flight. One reconciliation at a time, and no token or
        // prototype write when the value already matches.
        if (this._swseActorLinkUpdateInFlight) return;
        this._swseActorLinkUpdateInFlight = true;
        try {
            if (this.canUserModify(game.user, 'update')) {
                for (let document of documents) {
                    if (document.actorLink !== val) await document.update({'actorLink': val});
                }
            }
            if (this.prototypeToken?.actorLink !== val) {
                await this.safeUpdate({"prototypeToken.actorLink": val})
            }
        } finally {
            this._swseActorLinkUpdateInFlight = false;
        }
    }

    get additionalStatusEffectChoices() {
        const effects = this.applicableEffects();
        let filter = effects
            .filter(e => !!e.flags.swse?.tokenAccessible);
        return filter
            .map(effect => {
                return {
                    _id: effect.id,
                    id: effect.id,
                    title: effect.name,
                    src: effect.img,
                    isActive: !effect.disabled,
                    isOverlay: false
                }
            });
    }

    get actions(){
        let actions = [];
        actions.push(...generateAction(this, this.changes));
        for(let item of this.items){
            actions.push(...item.actions);
        }

        return actions;
    }

    applicableEffects() {
        const effects = []
        effects.push(...this.effects);
        this.items.forEach(item => {
            effects.push(...item.effects);
        })
        return effects;
    }

    async toggleStatusEffect(statusId, {active, overlay = false} = {}) {
        const effects = this.applicableEffects();
        const found = effects.find(effect => effect.id === statusId)

        if(found){
            found.disable(!found.disabled)
            return;
        }

        return super.toggleStatusEffect(statusId, {active, overlay});
    }

    applyActiveEffects() {
        //disable default effect resolution
    }



    get gravity(){
        let gravity = "Normal"
        let gravityEffect = this.effects.find(effect => !!effect && Array.from(effect.statuses ?? []).some(status => status.startsWith("gravity")))

        if (gravityEffect) {
            gravity = swseEffectChanges(gravityEffect).find(change => change?.key === "gravity")?.value ?? gravity
        }
        return gravity;
    }

    set gravity(value){
        this.setGroupedEffect('gravity', value, true);
    }

    ///start condition section
    get condition() {
        let condition = 0;

        let conditionEffect = this.effects.find(effect => !!effect && Array.from(effect.statuses ?? []).some(status => status.startsWith("condition")))

        if (conditionEffect) {
            condition = swseEffectChanges(conditionEffect).find(change => change?.key === "condition")?.value ?? 0
        }
        return condition;
    }

    set condition(value){
        this.setCondition(value);
    }

    async setCondition(value){
        await this.setGroupedEffect('condition', value, true);
    }

    async reduceCondition(number = 1) {
        let conditionIndex = SWSE.conditionTrack.indexOf(`${this.condition}`);

        let resultFlavor = ""
        //if this is reducing condition then we should consider anything that increases that reduction
        if (number > 0 && getInheritableAttribute({entity: this, attributeKey: "implantDisruption", reduce: "OR"})) {
            resultFlavor = "An additional step down the condition track was taken due to Implant Disruption."
            number++;
        }

        let newCondition = SWSE.conditionTrack[Math.max(Math.min(conditionIndex + number, 5), 0)];

        await this.setCondition(newCondition);

        return `condition set to ${newCondition}.  ${resultFlavor}`;
    }
    ///end condition section/


    get unarmedAttack(){
        return this.attack.unarmed
    }
    /**
     * these are emergent changes that all actors should have without adding them
     */
    // get defaultChanges(){
    //     let changes = [];
    //
    //     if(this.type === "character" && !this.isDroid){
    //         changes.push({"key": "unarmedDamageScalable", "value": "1d4"})
    //     }
    //
    //     return changes;
    // }

    //>>>>>>> actorlinks

    //>>>>>>>
    getItemsFromRelationships() {
        if (['vehicle', 'npc-vehicle'].includes(this.type)) {
            return this.items.filter(item => item.type === "vehicleSystem" && item.system.subtype && item.system.subtype.toLowerCase() === 'weapon systems' && !!item.system.equipped)
        }
        if (['character', 'npc'].includes(this.type)) {
            let availableItems = []
            for (let crew of this.crew.members) {
                let vehicle = game.actors.get(crew.id);
                if (vehicle) {
                    let itemIds = vehicle.system.equippedIds.filter(id => id.position.toLowerCase() === crew.position.toLowerCase() && `${id.slot}` === `${crew.slot}`).map(id => id.id)

                    let items = itemIds.map(id => vehicle.items.find(item => item._id === id))
                    items.forEach(item => item.parentId = vehicle._id)
                    items.forEach(item => item.position = crew.position)
                    availableItems.push(...items)
                } else {
                    //Remove?
                }
            }
            return availableItems;
        }
    }







    get passengers() {
        return this.getCached("passengers", () => {
            //TODO this has () in it and breaks things.  switched to FIRST reduce for now
            return getInheritableAttribute({
                entity: this,
                attributeKey: "passengers",
                reduce: "FIRST"
            })
        })
    }


    get subType() {
        return this.getCached("subType", () => {
            return getInheritableAttribute({
                entity: this,
                attributeKey: "vehicleSubType",
                reduce: "FIRST"
            })
        })
    }

    get maximumVelocity() {
        return this.system?.speed?.maximumVelocity ?? "0";
    }


    // v14test70 (T21, Matt ruling 2026-12-18): loading past cargo
    // capacity is ALLOWED, but the moment the load crosses capacity the
    // ship is flagged overweight — no longer capable of liftoff.
    // v14test71: the v14test70 check read ONLY the cargoCapacity getter
    // (summed item weights vs the inheritable-attribute capacity), so
    // the load and capacity a user actually sees and edits on the
    // sheet -- system.vehicle.cargo.value / .capacity, where the
    // cargoCapacity change also lands -- never flagged: the v14test70
    // live prove set Cargo 20 against Capacity 10 by hand, added a
    // zero-weight crate, and no flag appeared. The flag now fires when
    // EITHER load crosses the effective capacity: the sheet's stored
    // Cargo value, or the summed item weights. The effective capacity
    // is the sheet's stored Capacity (what the user sees), falling
    // back to the attribute-derived capacity when none is stored.
    get isOverweight() {
        if (this.type !== "vehicle" && this.type !== "npc-vehicle") {
            return false;
        }
        const parseCargoNumber = (v) => {
            if (v === null || v === undefined || v === "") return null;
            const n = Number(String(v).replace(/,/g, ""));
            return Number.isFinite(n) ? n : null;
        };
        const storedCargo = this.system?.vehicle?.cargo ?? {};
        const storedCapacity = parseCargoNumber(storedCargo.capacity);
        const storedLoad = parseCargoNumber(storedCargo.value);
        const derived = this.cargoCapacity || {};
        const derivedCapacity = parseCargoNumber(derived.capacity);
        const derivedLoad = parseCargoNumber(derived.value);
        // v14test72 (T21): the derived load above is the cargoCapacity
        // getter's actor-level SUM of "weight" changes over INHERITABLE
        // items only -- and cargo sitting in the hold is not equipped,
        // so it is not inheritable and contributed nothing. In the
        // v14test71 live prove the item-weight trigger therefore never
        // fired; only the stored Cargo value did. Sum the vehicle's
        // items directly, per item the way WeightDelegate.carriedWeight
        // does (the item's own weight-attribute SUM times its quantity,
        // through resolveWeight, at cost factor 1 -- the delegate's
        // droid cost factor is a purchase-cost table, not cargo maths),
        // and take the greater of the two sums: both aim at the same
        // load, and a blind spot in either must not under-report it
        // for a safety flag.
        let directItemLoad = 0;
        for (const item of this.items?.values?.() ?? []) {
            const itemWeight = getInheritableAttribute({entity: item, attributeKey: "weight", reduce: "SUM"});
            const resolvedItemWeight = resolveWeight(isNaN(itemWeight) ? 0 : itemWeight, item?.system?.quantity, 1, this);
            if (Number.isFinite(resolvedItemWeight)) {
                directItemLoad += resolvedItemWeight;
            }
        }
        const itemLoad = Math.max(directItemLoad, derivedLoad ?? 0);
        const capacity = storedCapacity ?? derivedCapacity;
        if (capacity === null || capacity <= 0) {
            return false;
        }
        if (storedLoad !== null && storedLoad > capacity) {
            return true;
        }
        return itemLoad > capacity;
    }

    get cargoCapacity() {
//TODO make the summation reduce function handle units?
        return this.getCached("cargoCapacity", () => {
            const cargoCapacity = getInheritableAttribute({
                entity: this,
                attributeKey: "cargoCapacity",
                reduce: "FIRST"
            }) || 0;
            return {
                value: getInheritableAttribute({
                    entity: this,
                    attributeKey: "weight",
                    reduce: "SUM"
                }),
                capacity: `${cargoCapacity}`
            }
        })
    }


    get consumables() {
        return this.getCached("consumables", () => {
            return getInheritableAttribute({
                entity: this,
                attributeKey: "consumables",
                reduce: "FIRST"
            })
        })
    }

    get grapple() {
        return this.getCached("grapple", () => {
            let condition = getInheritableAttribute({
                entity: this,
                attributeKey: "condition",
                reduce: "SUM"
            });

            if(condition === "OUT"){
                condition = 0;
            }
            return this.baseAttackBonus + Math.max(this.attributes.str.mod, this.attributes.dex.mod) + getInheritableAttribute({
                entity: this,
                attributeKey: "grappleBonus",
                reduce: "SUM"
            }) + getInheritableAttribute({
                entity: this,
                attributeKey: "grappleSizeModifier",
                reduce: "SUM"
            }) + condition;
        })
    }

    get fightingSpace() {
        return this.getCached("fightingSpace", () => {
            let vehicleFightingSpace = getInheritableAttribute({
                entity: this,
                attributeKey: "vehicleFightingSpace",
                reduce: "MAX"
            });
            let characterFightingSpace = getInheritableAttribute({
                entity: this,
                attributeKey: "characterFightingSpace",
                reduce: "MAX"
            });
            return {
                vehicle: vehicleFightingSpace,
                character: characterFightingSpace
            }
        })
    }

    get health() {
        return this.system.health;
    }
    get levelSummary(){
        return this.classes.length;
    }
    get classSummary(){
        return this._generateClassData(this.system).classSummary;
    }
    get classLevels(){
        return this._generateClassData(this.system).classLevels;
    }

    get defense(){
        return this.system.defense
    }

    get armors(){
        let armors = []

        for (const armor of this.equipped.filter(item => item.type === 'armor')) {
            armors.push(generateArmorBlock(this, armor));
        }
        return armors;
    }

    get armorItems() {
        return this.getCached("armors", () => {
            return filterItemsByTypes(this.items.values(), ["armor"]);
        })
    }

    get shields(){
        return this.getCached("shields", () => {
            return resolveShield(this)
        })
    }

    get secondWind(){
        let secondWind = this.system.secondWind || {}
        const bonusSecondWind = getInheritableAttribute({
            entity: this,
            attributeKey: "bonusSecondWind",
            reduce: "SUM"
        });
        secondWind.perDay = bonusSecondWind + (this.isHeroic ? 1 : 0)
        return secondWind;
    }

    get firstAid(){
        let firstAid = this.system.firstAid || {}
        firstAid.perDay = 1
        return firstAid;
    }

    get forcePoints(){
        const forcePoints = Number.isInteger(this.system.forcePoints) ? this.system.forcePoints : (this.system.forcePoints?.quantity || 0);
        this.system.forcePoints = (typeof this.system.forcePoints === 'object') ? this.system.forcePoints || {} : {};
        this.system.forcePoints.quantity = forcePoints;

        const forceDieSize = getInheritableAttribute({
            entity: this,
            attributeKey: "forceDieSize",
            reduce: "FIRST"
        });
        const forceDie = !!forceDieSize ? forceDieSize : 6

        const forceDieCount = this.levelSummary > 14 ? 3 : (this.levelSummary > 7 ? 2 : 1);
        this.system.forcePoints.roll = `${forceDieCount}d${forceDie}kh`

        return this.system.forcePoints;
    }

    // get remainingSkills(){
    //     let remainingSkills = getAvailableTrainedSkillCount(this);
    //     remainingSkills = remainingSkills - this.trainedSkills.length;
    //     return remainingSkills < 0 ? false : remainingSkills;
    // }
    // get tooManySkills(){
    //
    //     let remainingSkills = getAvailableTrainedSkillCount(this);
    //     remainingSkills = remainingSkills - this.trainedSkills.length;
    //     return remainingSkills < 0 ? Math.abs(remainingSkills) : false;
    // }

    get hyperdrive() {
        return this.getCached("hyperdrive", () => {
            let hyperdrives = this.itemTypes["vehicleSystem"]
                .filter(item => item.changes.find(change => change.key === "hyperdrive") && item.equipped)
                .map(item => {
                    return {
                        hClass: parseInt(item.changes.find(change => change.key === "hyperdrive").value),
                        item: item
                    }
                });

            let primaryValue = Infinity
            let primary;

            if(hyperdrives.length > 0){
                for(let hyperdrive of hyperdrives){
                    if(hyperdrive.hClass < primaryValue){
                        primaryValue = hyperdrive.hClass;
                        primary = hyperdrive;
                    }
                }
            }

            hyperdrives = hyperdrives.filter( h => h !== primary);
            let backupValue = Infinity
            let backup;
            if(hyperdrives.length > 0){
                for(let hyperdrive of hyperdrives){
                    if(hyperdrive.hClass < backupValue){
                        backupValue = hyperdrive.hClass;
                        backup = hyperdrive;
                    }
                }
            }

            return { primary: primary?.item, backup: backup?.item }
        })
    }


    get isHeroic() {
        if(!!this._isHeroic && this.partialMock){
            return this._isHeroic
        }

        return this.getCached("isHeroic", () => {
            return getInheritableAttribute({
                entity: this,
                attributeKey: "isHeroic",
                reduce: "OR"
            });
        })
    }



    /**
     * @return [SWSEActor]
     */
    get linkedActors(){
        return this.getCached("linkedActors", () => {
            return new Map(this.actorLinks.map(actorLink => [actorLink.position, fromUuidSync(actorLink.uuid)]).filter(actorLink => !!(actorLink[1])));
        })
    }

    get actorLinks() {
        return this.getCached("actorLinks", () => {
            return Array.isArray(this.system.actorLinks) ? this.system.actorLinks || [] : [];
        })
    }

    get feats(){
        return this.resolveFeats().activeFeats
    }

    get inactiveFeats(){
        return this.resolveFeats().inactiveProvidedFeats
    }

    /**
     *
     * @param actor {SWSEActor}
     * @param context {Object}
     */
    async removeActorLink(actor, context = {}) {
        if (!context.skipReciprocal && actor) {
            await actor.removeActorLink(this, {skipReciprocal: true});
        }
        let update = {};
        update['system.actorLinks'] = this.actorLinks.filter(c => c.uuid !== actor.uuid)
        if (!context.skipUpdate) {
            await this.safeUpdate(update);
        }
        return update;
    }

    /**
     *
     * @param actor {SWSEActor}
     * @param position {String}
     * @param slot {Number}
     * @param context {Object}
     */
    async addActorLink(actor, position, slot, context = {}) {
        if (actor.id === this.id) {
            return;
        }
        if (!context.skipReciprocal) {
            await actor.addActorLink(this, position, slot, {skipReciprocal: true});
        }
        const link = this.getCachedLinkData(actor.type, position, actor, {
            id: actor.id,
            uuid: actor.uuid,
            position,
            slot
        })
        let update = {};
        const links = this.actorLinks.filter(link => link.uuid !== actor.uuid && !(link.position === position && slotEquals(link.slot, slot)));
        links.push(link)
        update['system.actorLinks'] = links;

        await this.safeUpdate(update);
    }

    /**
     * Prepare Computer type specific data
     */
    _prepareComputerData(actorData) {
        let div = document.createElement("DIV");
        div.innerHTML = actorData.content || "";
        let rough = div.textContent || div.innerText || "";
        let toks = rough.split("\n");
        for (let tok of toks) {

        }
        rough = toks.join("");
        try { const pages = rough ? JSON.parse(rough) : []; actorData.pages = Array.isArray(pages) ? pages : []; }
        catch { actorData.pages = []; }
    }

    get vehicleTemplate() {
        return this.getCached("vehicleTemplate", () => {
            let vehicleBaseTypes = filterItemsByTypes(this.items.values(), ["vehicleBaseType"]);
            return (vehicleBaseTypes.length > 0 ? vehicleBaseTypes[0] : null);
        })
    }



    get uninstalled() {
        return this.getCached("uninstalled", () => {
            return this.items.filter(item => !item.system.equipped && (item.type === "vehicleSystem" || item.name === "Droid Socket"));
        })
    }

    get installed() {
        return this.getCached("installed", () => {
            return this.items.filter(item => item.system.equipped === 'installed' && (item.type === "vehicleSystem" || item.name === "Droid Socket"));
        })
    }

    get pilotInstalled() {
        return this.getCached("pilotInstalled", () => {
            return this.items.filter(item => item.system.equipped === 'pilotInstalled' && (item.type === "vehicleSystem" || item.name === "Droid Socket"));
        })
    }

    get gunnerPositions() {
        return this.getCached("gunnerPositions", () => {
            let items = this.itemTypes['vehicleSystem'];
            let positions = items.filter(item => !!item.system.equipped)
                .map(item => item.system.equipped)
                .filter(unique)
                .filter(e => e.startsWith("gunnerInstalled"))
                .map(e => {
                    return {
                        id: e,
                        numericId: toNumber(e.substring(15)),
                        installed: items.filter(item => item.system.equipped === e  && (item.type === "vehicleSystem" || item.name === "Droid Socket"))
                    };
                });
            return positions.sort((a, b) => a.numericId > b.numericId ? 1 : -1);
        })
    }



    get species() {
        return this.getCached("species", () => {
            const speciesList = filterItemsByTypes(this.items.values(), ["species"]);
            return (speciesList.length > 0 ? speciesList[0] : null);
        })
    }


    get partialMock() {
        return this._partialMock ?? false;
    }

    set partialMock(value) {
        this._partialMock = value;
    }

    set isHeroic(value){
        if(!this.partialMock){
            throw new Error("Cannot set isHeroic on a real actor");
        }
        this._isHeroic = value;
    }
    /**
     *
     * @return {[]}
     */
    get classes() {
        // return this.getCached("classes", () => {
        if(this._classes && this.partialMock){
            return this._classes;
        }
        let classes = [];
        for (let co of this.itemTypes.class) for (let [i, characterLevel] of co.levelsTaken.entries()) {
            const levelOfClass = i + 1;
            let leveledClass = {}
            leveledClass.id = co.id;
            leveledClass.img = co.img;
            leveledClass.name = co.name;
            leveledClass.levelUpHitPoints = co.levelUpHitPoints;
            leveledClass.canRerollHealth = co.canRerollHealth(characterLevel);
            leveledClass.classLevelHealth = co.classLevelHealth(levelOfClass, characterLevel);
            leveledClass.isLatest = false;
            leveledClass.classLevel = levelOfClass;
            leveledClass.characterLevel = characterLevel;
            leveledClass.isFollowerTemplate = co.isFollowerTemplate

            classes.push(leveledClass);
        }

        classes = classes.sort((a, b) => a.characterLevel > b.characterLevel ? 1 : -1);
        if (classes.length > 0) {
            classes[classes.length - 1].isLatest = true;
        }
        return classes;
        //})
    }

    set classes(classes){
        if(!this.partialMock){
            throw new Error("Cannot set classes on a real actor");
        }
        this._classes = classes;
    }


    get poorlyFormattedClasses() {
        return filterItemsByTypes(this.items.values(), ["class"]).filter(c => c.levelsTaken.length === 0);
    }

    get weapons() {
        return this.itemTypes["weapons"]
    }

    get equipment() {
        return this.itemTypes["equipment"]
    }

    get traits() {
        return filterItemsByTypes(inheritableItems(this), ["trait"]).sort(ALPHA_FINAL_NAME);
    }

    get talents() {
        return this.itemTypes["talent"]
    }

    get powers() {
        return this.itemTypes["forcePower"]
    }

    get languages() {
        return this.itemTypes["language"]
    }

    get background() {
        let backgrounds = this.itemTypes["background"];
        return (backgrounds.length > 0 ? backgrounds[0] : null);
    }

    get destiny() {
        let destinies = this.itemTypes["destiny"];
        return (destinies.length > 0 ? destinies[0] : null);
    }

    get secrets() {
        return this.itemTypes["forceSecret"]
    }

    get techniques() {
        return this.itemTypes["forceTechnique"]
    }

    get affiliations() {
        return this.itemTypes["affiliation"]
    }

    get regimens() {
        return this.itemTypes["forceRegimen"]
    }

    get naturalWeapons() {
        return this.itemTypes["beastAttack"]
    }

    get specialSenses() {
        return this.itemTypes["beastSense"]
    }

    get speciesTypes() {
        return this.itemTypes["beastType"]
    }

    get specialQualities() {
        return this.itemTypes["beastQuality"]
    }

    get isBeast() {
        return this.getCached("isBeast", () => {
            return !!this.classes.find(c => c.name === "Beast") || this.naturalWeapons.length > 0
                || this.specialSenses.length > 0
                || this.speciesTypes.length > 0
                || this.specialQualities.length > 0;
        })
    }



    initializeCharacterSettings() {
        this.settings = [];
        this.settings.push({type: "boolean", path: "system.settings.isNPC", label: "Is NPC", value: this.system.settings.isNPC})
        this.settings.push({type: "boolean", path: "system.settings.autoSizeToken", label: "Autosize Token based on actor size?", value: this.system.settings.autoSizeToken})
        this.settings.push({type: "boolean", path: "system.settings.allowSheetLighting", label: "Allow Sheet to modify token lighting", value: this.system.settings.allowSheetLighting})
        this.settings.push({
            type: "boolean",
            path: "system.settings.ignorePrerequisites",
            label: "Ignore Prerequisites",
            value: this.system.settings.ignorePrerequisites
        });
        this.settings.push({
            type: "boolean",
            path: "system.settings.ignorePrerequisitesOnDrop",
            label: "Ignore Prerequisites when adding new Items",
            value: this.system.settings.ignorePrerequisitesOnDrop
        })
        if(this.type === "character"){
            this.settings.push({
                type: "select",
                path: "system.settings.attributeGeneration",
                label: "Ability Generation Type",
                value: this.system.settings.attributeGeneration || "Default",
                options: [
                    {value: "Default", display: "Default", tooltip: "Uses System Preference"},
                    {value: "Manual", display: "Manual", tooltip: "Your Attributes are exactly as you enter them"},
                    {value: "Semi-Manual", display: "Semi-Manual", tooltip: "Enter Base Stat and bonuses will be applied from species, class, etc"},
                    {value: "Roll", display: "Roll", tooltip: "Roll and assign stats"},
                    {value: "Point Buy", display: "Point Buy", tooltip: "Point buy rules. droids should be expected to have a lower point buy value because they have one fewer stats"},
                    {value: "Standard Array", display: "Standard Array", tooltip: "Assign the Standard Array"}
                ]
            })
        }

        //this.system.settings.push({type: "text", path: "system.externalEditorLink", label: "External Editor Link (Saga Workshop)", value: this.system.externalEditorLink})
    }

    async removeItems(itemIds) {
        let ids = [];
        ids.push(...itemIds)

        for (let itemId of itemIds) {
            await this.removeChildItems(itemId);
            // v14test70 (T19, Matt ruling 2026-12-18): supplied pieces
            // STAY. Deleting a parent item does not cascade-delete what
            // it supplied (delete the blaster, its ammunition stays);
            // orphans simply lose their supplier link and become
            // ordinary owned items.
            await this.releaseSuppliedItems(itemId);

            for (const linkedActor of this.linkedActors.values()) {
                await linkedActor.releaseSuppliedItems(itemId);
            }
        }
        await this.deleteEmbeddedDocuments("Item", ids);
    }

    async removeItem(itemId) {
        await this.removeChildItems(itemId);
        // v14test70 (T19): supplied items stay on the sheet; see removeItems.
        await this.releaseSuppliedItems(itemId);

        for (const linkedActor of this.linkedActors.values()) {
            await linkedActor.releaseSuppliedItems(itemId);
        }

        await this.deleteEmbeddedDocuments("Item", [itemId]);
    }

    // v14test70 (T19): detach (do not delete) the items an item supplied.
    async releaseSuppliedItems(itemId) {
        for (const suppliedId of await this.getSuppliedItems(itemId)) {
            const supplied = this.items.get(suppliedId);
            if (supplied) {
                await supplied.safeUpdate({"system.supplier": null});
            }
        }
    }

    async removeClassLevel(itemId) {
        let classItem = this.items.get(itemId)
        const levelsTaken = classItem.levelsTaken;
        if (levelsTaken.length > 1) {
            await classItem.safeUpdate({"system.levelsTaken": levelsTaken.slice(0, levelsTaken.length - 1)});
        } else {
            await this.removeItem(itemId);
        }
    }

    async removeChildItems(itemId) {
        let itemToDelete = this.items.get(itemId);
        if (!itemToDelete) {
            return;
        }
        for (let childItem of itemToDelete.system?.items || []) {
            let ownedItem = this.items.get(childItem); // v14test22: stored id
            await itemToDelete.revokeOwnership(ownedItem);
        }
    }

    async getSuppliedItems(id) {
        return this.items.filter(item => item.system.supplier?.id === id).map(item => item.id) || []
    }



    get age() {
        return this.system.age;
    }

    get changes() {
        return this.system.changes;
    }

    get toggles() {
        return this.system.toggles;
    }

    get inheritedChanges() {
        return getInheritableAttribute({entity: this, attributeFilter: "ACTOR_INHERITABLE", skipLocal: true})
    }

    get sex() {
        return this.system.sex;
    }

    get gridSpeeds() {
        return this.getCached("gridSpeed", () => {
            if (this.type === 'vehicle') {
                const vehicleSpeed = getInheritableAttribute({
                    entity: this,
                    attributeKey: "speedStarshipScale",
                    reduce: "SUM"
                });
                const characterSpeed = getInheritableAttribute({
                    entity: this,
                    attributeKey: "speedCharacterScale",
                    reduce: "SUM"
                })
                return [
                    {type: "Vehicle Scale", value: vehicleSpeed},
                    {type: "Character Scale", value: characterSpeed}
                ]
            } else {
                let attributes = getInheritableAttribute({
                    entity: this,
                    attributeKey: 'speed', reduce: "VALUES"
                })

                attributes = attributes.map(speed => {
                    let result = /([\w\s->]*)\s(\d*)/.exec(speed)
                    return {type: result[1], value: parseInt(result[2])}
                })

                if (attributes.length === 0) {
                    attributes.push({type: "Stationary", value: 0});
                }
                let armorType = this.heaviestArmorType;

                const conversions = attributes.filter(attribute=> attribute.type.includes("->")).map(attribute => attribute.type)

                attributes = attributes.filter(attribute=> !attribute.type.includes("->"))

                return attributes.map(speed => this.applyArmorSpeedPenalty(speed, armorType))
                    .map(speed => this.applyConditionSpeedPenalty(speed, armorType))
                    .map(speed => this.applyWeightSpeedPenalty(speed))
                    .map(speed => this.applyConversions(speed, conversions))
            }

        })
    }

    get heaviestArmorType() {
        // v14test15: rank explicitly. The old chain only accepted Medium
        // after Light had been seen, so Medium alone (or before Light)
        // registered as no armor and skipped the speed penalty.
        const rank = {Light: 1, Medium: 2, Heavy: 3};
        let armorType = "";
        for (let armor of this.equipped.filter(item => item.type === "armor")) {
            if ((rank[armor.armorType] ?? 0) > (rank[armorType] ?? 0)) {
                armorType = armor.armorType;
            }
        }
        return armorType;
    }

    get speed() {
        return this.gridSpeeds.map(speed => `${speed.type} ${speed.value}`).join(" / ");
    }

    // getter for further speed calculations
    get resolvedSpeed() {
        return parseInt(/([\w\s]*)\s(\d*)/.exec(this.speed)[2]);
    }

    /**
     * applies the speed penalty from wearing armor
     * @param speed {object}
     * @param speed.type {string}
     * @param speed.value {number}
     * @param armorType {string}
     * @return
     */
    applyArmorSpeedPenalty(speed, armorType) {
        if (!armorType || "Light" === armorType) {
            return speed;
        }
        speed.value = Math.floor(speed.value * 3 / 4)
        return speed;
    }

    /**
     * applies the speed penalty from your condition
     * @param speed {object}
     * @param speed.type {string}
     * @param speed.value {number}
     * @return
     */
    applyConditionSpeedPenalty(speed) {
        let multipliers = getInheritableAttribute({
            entity: this,
            attributeKey: "speedMultiplier",
            reduce: "VALUES"
        })

        multipliers.forEach(m => speed.value = parseFloat(m) * speed.value)
        return speed
    }

    /**
     * applies the speed penalty from your carry weight
     * @param speed {object}
     * @param speed.type {string}
     * @param speed.value {number}
     * @return
     */
    applyWeightSpeedPenalty(speed) {
        if (game.settings.get("swse", "enableEncumbranceByWeight")) {
            if (this.carriedWeight >= this.maximumCapacity) {
                speed.value = 0;
            } else if (this.carriedWeight >= this.strainCapacity) {
                speed.value = 1;
            } else if (this.carriedWeight >= this.heavyLoad) {
                if("Fly Speed" === speed.type){
                    speed.value = 0;
                }else {
                    speed.value = Math.floor(speed.value * 3 / 4)
                }
            }
        }

        return speed
    }

    get carriedWeight(){
        return this.weight.carriedWeight;
    }

    get heavyLoad(){
        return this.weight.heavyLoad;
    }

    // v14test16: these lived only on WeightDelegate, so speed checks
    // against this.strainCapacity/maximumCapacity compared to undefined.
    get strainCapacity(){
        return this.weight.strainCapacity;
    }

    get maximumCapacity(){
        return this.weight.maximumCapacity;
    }


    get equippedWeapons() {
        return this.equipped
            .filter(item => 'weapon' === item.type)
    }

    getInstalledWeapons() {
        return SWSEActor._getEquippedItems(this.system, this.inventoryItems)
    }

    resolveFeats() {
        return this.getCached("feats"+Date.now(), () => {
            let feats = filterItemsByTypes(this.items.values(), ["feat"]);
            // let activeFeats = filterItemsByTypes(inheritableItems(this), ["feat"]);
            // let removeFeats = [];
            // let inactiveProvidedFeats = [];
            // for (let feat of feats) {
            //     let active = activeFeats.includes(feat)
            //     if (!active) {
            //         if (!feat.system.supplier) {
            //             removeFeats.push(feat);
            //         } else {
            //             inactiveProvidedFeats.push(feat);
            //         }
            //     }
            // }

            return {activeFeats: feats, removeFeats: [], inactiveProvidedFeats: []};
        })
    }

    getVariable(variableName) {
        let swseActor = this;
        return getVariableFromActorData(swseActor, variableName);
    }
    /**
     * @param {string} effectGrouper
     * @param {string} changeValue
     * @param skipRenderOnClear if this is set to true, the clearing of the previous grouped status effect will not trigger a redraw
     * might make this the default after looking at it
     */
    async setGroupedEffect(effectGrouper, changeValue, skipRenderOnClear = false) {
        let localEffect = this.effects.find(e => {
            return swseEffectChanges(e).find(c => c?.key === effectGrouper && c?.value === changeValue);
        })

        let statusEffect = Object.values(CONFIG.statusEffects).find(e => {
            return swseEffectChanges(e).find(c => c?.key === effectGrouper && c?.value === changeValue);
        })

        if(localEffect && statusEffect){
            statusEffect.changes = swseEffectChanges(localEffect);
        }
        //only skip the refresh if we are adding a new effect, not if we are only removing
        await this.clearGroupedEffect(effectGrouper, skipRenderOnClear && !!statusEffect);

        await this.activateStatusEffect(statusEffect);
    }

    /**
     * @param {string} effectGrouper
     */
    async clearGroupedEffect(effectGrouper, skipRenderOnClear = false) {
        const ids = [];
        for (const effect of this.effects) {
            if(Array.from(effect.statuses ?? []).some(status => status.startsWith(effectGrouper) && !status.startsWith(effectGrouper + "-persistent"))){
                if(effect.origin){
                    if(!effect.isDisabled){
                        effect.disable(true)
                    }
                } else {
                    ids.push(effect.id);
                }
            }
        }

        await this.deleteEmbeddedDocuments("ActiveEffect", ids, {render: !skipRenderOnClear});
    }

    changeShields(number) {
        const data = {}
        data["system.shields.value"] = Math.max(this.system.shields.value + number, 0);
        return this.safeUpdate(data)
    }


    async activateStatusEffect(statusEffect) {
        if (!statusEffect) {
            return;
        }

        if(statusEffect.origin){
            statusEffect.disable(false);
            return;
        }

        const createData = foundry.utils.deepClone(statusEffect);
        createData.label = game.i18n.localize(statusEffect.label);
        createData.name = createData.label;
        createData["statuses"] = [statusEffect.id]
        // v14test13: CONFIG entries still use the pre-v12 icon key, but the
        // ActiveEffect field is img; without this the image was dropped.
        if (!createData.img && createData.icon) createData.img = createData.icon;
        delete createData.icon;
        delete createData.id;
        const cls = getDocumentClass("ActiveEffect");
        await cls.create(createData, {parent: this});
    }

    /**
     * this should be where damage is actually applied.  since most users cannot apply damage, this instead queues it up for a user with privs to do it.  probably should find a better way of doing it than a chat message
     *
     * @param options
     * @param options.damage
     * @param options.damageType
     * @param options.skipShields
     * @param options.skipDamageReduction
     * @param options.affectDamageThreshold
     * @param options.halfDamage
     * @return {Promise<void>}
     */
    async applyDamage(options) {
        let totalDamage = toNumber(options.damage);

        if(options.halfDamage){
            totalDamage = Math.floor(totalDamage/2);
        }

        if (!Number.isSafeInteger(totalDamage) || totalDamage < 0) return false;
        const damageTypes = String(options.damageType ?? "").split(COMMMA_LIST);

        let resultFlavor = "";
        // v14test62: shields still apply to a lightsaber (core p.119),
        // and SR is still subtracted before DR (p.161), as before.
        if (!options.skipShields && (!bypassShields(damageTypes) || options.isLightsaber)) {
            let shields = this.system.shields;
            let shieldValue = shields.value;
            // v14test21: activation is the enabled shield status effect,
            // read directly (same test as ACP/defenses) so a stale or
            // unprepared derived flag cannot skip an active shield.
            // Inactive shields still subtract nothing.
            const shieldActive = !!this.effects?.find(effect => effect.statuses?.has("shield") && effect.disabled === false);
            if (shieldActive && Number.isSafeInteger(shieldValue) && shieldValue > 0) {
                // v14test70 (T12, Matt confirmed 2026-12-18): the general
                // rule drops SR 5 only when damage EXCEEDS SR (p.161).
                // Specific texts govern their own scope: droid shields
                // (p.197, "equals or exceeds") and the Scum and Villainy
                // armor Shield Generator ("equal to or greater") also
                // drop on an exact match.
                let shieldDropsOnEquals = !!this.isDroid;
                if (!shieldDropsOnEquals) {
                    const perSource = {};
                    for (const attr of getInheritableAttribute({entity: this, attributeKey: "shieldRating"}) || []) {
                        const v = Number(attr.value);
                        if (!Number.isFinite(v)) {
                            continue;
                        }
                        const src = attr.source ?? "";
                        perSource[src] = (perSource[src] ?? 0) + v;
                    }
                    let countingSource;
                    let countingTotal = -Infinity;
                    for (const [src, total] of Object.entries(perSource)) {
                        if (total > countingTotal) {
                            countingTotal = total;
                            countingSource = src;
                        }
                    }
                    const countingItem = countingSource ? this.items?.get(countingSource) : undefined;
                    shieldDropsOnEquals = /shield generator/i.test(countingItem?.name ?? "");
                }
                if (totalDamage > shieldValue || (shieldDropsOnEquals && totalDamage === shieldValue)) {
                    await this.changeShields(-5)
                    resultFlavor += "Shields overwhelmed. Shield value reduced by 5. "
                }
                totalDamage = Math.max(totalDamage - shieldValue, 0);
            }
        }

        if (!options.skipDamageReduction) {
            let damageReductions = getInheritableAttribute({entity: this, attributeKey: "damageReduction"})
            let lightsaberResistance = getInheritableAttribute({
                entity: this,
                attributeKey: "blocksLightsaber",
                reduce: "OR"
            })

            // v14test62: a lightsaber ignores DR unless the target is
            // noted as blocking one (core p.119; the existing
            // blocksLightsaber change and the legacy "Lightsabers"
            // damage-type label are both kept). Otherwise only the
            // single most beneficial DR for the damage type applies
            // (p.158): typed changes apply to their named type, not
            // away from it, and sources never add.
            if (!(options.isLightsaber || damageTypes.includes("Lightsabers")) || lightsaberResistance) {
                totalDamage = Math.max(totalDamage - mostBeneficialDamageReduction(damageReductions, damageTypes), 0)
            }
        }

        let conditionReduction = 1;
        const currentHealth = this.system.health.value;


        // v14test23: vehicles have stored NPC defenses and no derived
        // damageThreshold field. This is a crash guard only; it does not
        // invent a vehicle threshold or change character threshold maths.
        let damageThreshhold = this.system.defense?.damageThreshold?.total;
        // v14test72 (T9): a vehicle still needs a usable threshold in
        // this damage path. The vehicle schema carries no derived
        // damageThreshold field (v14test27), so derive the book vehicle
        // threshold on the spot -- Fortitude Defense + size modifier +
        // threshold bonuses, the _resolveDt formula (core pp.146,
        // 168-169; audit T8) -- from the prepared Fortitude where it
        // exists and the stored NPC Fortitude otherwise. Without it,
        // the v14test71 prove's ion hit on a vehicle could never meet
        // a threshold, so the T9 -2 condition step could never fire
        // for the class that rule is aimed at. Characters are
        // untouched: their derived total above always wins, and this
        // fallback is vehicle-only.
        if (!Number.isFinite(damageThreshhold) && (this.type === "vehicle" || this.type === "npc-vehicle")) {
            const fortitude = this.system.defense?.fortitude?.value ?? this.system.defense?.fort?.value;
            const sizeModifier = this.system?._getDamageThresholdSizeMod?.(this);
            const thresholdBonus = getInheritableAttribute({entity: this, attributeKey: "damageThresholdBonus", reduce: "SUM"});
            const derivedThreshold = toNumber(fortitude) + toNumber(sizeModifier) + toNumber(thresholdBonus);
            if (Number.isFinite(derivedThreshold) && derivedThreshold > 0) {
                damageThreshhold = derivedThreshold;
            }
        }
        const hasDamageThreshold = Number.isFinite(damageThreshhold);
        // v14test60: damage equal to the threshold triggers the
        // condition step (core p.146), in the ion, stun and shared
        // tests below. The amount tested and every other damage
        // rule in this method are unchanged.
        let reducedToZero = false;
        let stunThresholdMet = false;
        if(damageTypes.includes("Energy (Ion)")){
            // v14test70 (T9, settled 2026-12-18): specific beats general
            // (Matt) — droids and unshielded cybernetics take FULL ion
            // damage per the item/cybernetics texts (pp.129-130, 137);
            // everything else takes the general halving, rounded DOWN
            // (Saga's standing halves-round-down convention). The book's
            // pre-halving Damage Threshold comparison (pp.159-160)
            // belongs to the droid/vehicle/cybernetic class, whose
            // branch here never halves, so it is already satisfied; the
            // halved branch keeps the shared threshold test, as before.
            if (this.takesFullDamageFromIon) {
                if(totalDamage >= currentHealth){
                    conditionReduction = 5;
                    resultFlavor += "The Ion Damage reduced hitpoints to 0 and has caused them to become helpless. "
                    reducedToZero = true;
                } else if(hasDamageThreshold && totalDamage >= damageThreshhold){
                    conditionReduction = 2;
                    resultFlavor += "An additional step was taken down the condition track due to Ion Damage. "
                }
            } else {
                totalDamage = Math.floor(totalDamage / 2);
            }
        } else if(damageTypes.includes("Energy (Stun)") || damageTypes.includes("Stun")){
            // v14test65: the live compendium stun cards carry the exact
            // token Stun, not Energy (Stun), and the attack notes already
            // treat that card as stun damage, so the same exact token
            // reaches this branch. Recognition is branch-only, never
            // normalised: ion above still wins, shields and typed damage
            // reduction still see the labels as written, and no substring,
            // case or whitespace variant matches.
            if(this.isEffectedByStun){
                // v14test64: an affected target subtracts half the stun
                // damage from hit points, and the amount before halving
                // is what is tested against the damage threshold for
                // the two-step move (core pp.162-163). The book is
                // silent on rounding; floor keeps the convention this
                // method already uses for its other halving. The
                // zero-hit-point test sees the halved amount, because
                // that is what is subtracted.
                stunThresholdMet = hasDamageThreshold && totalDamage >= damageThreshhold;
                totalDamage = Math.floor(totalDamage / 2);
                if(totalDamage >= currentHealth){
                    conditionReduction = 5;
                    resultFlavor += "The Stun Damage reduced hitpoints to 0 and has caused them to become helpless. "
                    reducedToZero = true;
                } else if(stunThresholdMet){
                    conditionReduction = 2;
                    resultFlavor += "An additional step was taken down the condition track due to Stun Damage. "
                }
            } else {
                totalDamage = 0;
            }
        }

        let reducedCondition = "";
        if (options.affectDamageThreshold) {
            if ((hasDamageThreshold && totalDamage >= damageThreshhold) || stunThresholdMet || reducedToZero) {
                reducedCondition = await this.reduceCondition(conditionReduction)
            }
        }

        //TODO Floating numbers tie in
        if(totalDamage < 0){
            totalDamage = 0;
        }

        const content = `${this.name} has has taken ${totalDamage} damage.  ${resultFlavor}  ${reducedCondition}`

        let flags = {};
        flags.swse = {};
        flags.swse.context = {};
        flags.swse.context.type = "damage-result";
        flags.swse.context.damageTarget = this.uuid;
        flags.swse.context.damage = totalDamage;

        await toChat(content, this, "Damage", {flags})
    }

    async resolveDamage(damage, timestamp, messageId = null) {
        // v14test20: damage-result queue integrity. Healing is queued as
        // negative damage; zero is a real result that still records its
        // timestamp. Invalid amounts/timestamps refuse with no write, so
        // the caller can leave the message queued instead of deleting it.
        if (typeof damage === "string" && /^-?\d+$/.test(damage.trim())) {
            damage = Number(damage.trim());
        }
        if (!Number.isSafeInteger(damage) || !Number.isSafeInteger(timestamp) || timestamp <= 0) {
            return false;
        }
        const resolvedIds = Array.isArray(this.system.resolvedDamageMessageIds) ? this.system.resolvedDamageMessageIds : [];
        if (messageId) {
            // v14test21: message identity, not timestamp alone, so two
            // results in one millisecond both land and a queued older
            // result is not discarded. Same id never lands twice.
            if (resolvedIds.includes(messageId)) return true;
        } else if ((this.system.lastResolvedMessageTS ?? 0) >= timestamp) {
            return true;
        }
        const current = this.system.health.value;
        if (!Number.isSafeInteger(current)) {
            return false;
        }
        let next = current - damage;
        if (damage < 0 && Number.isSafeInteger(this.system.health.max)) {
            // Healing was capped when queued, but HP may have moved since.
            // Never heal past max, and never reduce HP already above it.
            next = Math.min(next, Math.max(current, this.system.health.max));
        }
        let update = {};
        update[`system.health.value`] = Math.max(0, next);
        update[`system.lastResolvedMessageTS`] = Math.max(this.system.lastResolvedMessageTS ?? 0, timestamp);
        if (messageId) update[`system.resolvedDamageMessageIds`] = [...resolvedIds, messageId].slice(-200);
        return this.safeUpdate(update);
    }

    async applyHealing(options) {
        const proposedHealAmount = toNumber(options.heal);
        const current = this.system.health.value;
        const max = this.system.health.max;
        const maxHealAmount = Number.isSafeInteger(current) && Number.isSafeInteger(max)
            ? Math.max(0, max - current) : 0;
        const healAmount = Number.isSafeInteger(proposedHealAmount) && proposedHealAmount > 0
            ? Math.min(proposedHealAmount, maxHealAmount) : 0;

        const content = `${this.name} has has healed ${healAmount} damage` + (maxHealAmount < proposedHealAmount ? " reaching max health." : ".")

        let flags = {};
        flags.swse = {};
        flags.swse.context = {};
        flags.swse.context.type = "damage-result";
        // v14test20: uuid, like applyDamage, so unlinked token actors
        // resolve too; the queue lookup still accepts legacy world ids.
        flags.swse.context.damageTarget = this.uuid;
        flags.swse.context.damage = -healAmount;

        await toChat(content, this, "Damage", {flags})
    }

    get recoveryActions(){
        return this.system.recoveryActions || 0;
    }

    get totalRecoveryActions(){
        return 3;
    }

    async setAttributes(abilities) {
        let update = {};
        for (let [key, ability] of Object.entries(abilities)) {
            update[`system.abilities.${key}.base`] = ability;
        }
        await this.safeUpdate(update);
    }

    async addChange(change) {
        // let update = {};
        // update[`system.changes`] = this.system.changes || [];
        // update[`system.changes`].push(change);

        let item = { name: "Change", type: "trait", system:{changes: [change]} };

        await this.createEmbeddedDocuments("Item", [item], {render: false, noHook: true, noRenderTemplate: true})
        //await this.safeUpdate(update);
    }


    get attributes() {
        return this.system.abilities;
    }

    get attributeBases() {
        let response = {};
        for (let [key, attribute] of Object.entries(this.system.abilities)) {
            response[key] = attribute.base;
        }
        return response;
    }

    get attributeBonuses() {
        let response = {};
        for (let [key, attribute] of Object.entries(this.system.abilities)) {
            response[key] = attribute.bonus;
        }
        return response;
    }


    /**
     *
     * @param {string} attributeName
     */
    getAttribute(attributeName) {
        let swseActor = this;
        return SWSEActor.getActorAttribute(swseActor, attributeName);
    }

    /**
     *
     * @param actor {SWSEActor}
     * @param attributeName
     * @param options
     * @return {*}
     */
    static getActorAttribute(actor, attributeName, options) {
        let attributes = actor.attributes;
        let attribute = attributes[toShortAttribute(attributeName).toLowerCase()];

        return attribute.value;
    }

    getHalfCharacterLevel(round = "down") {
        if (round === "down") {
            return Math.floor(this.characterLevel / 2);
        } else if (round === "up") {
            return Math.ceil(this.characterLevel / 2);
        }
    }

    get halfHeroicLevel() {
        return Math.floor(this.heroicLevel / 2);
    }

    get characterLevel() {
        return this.getCached("characterLevel", () => {
            const classes = this.classes;
            if (classes) {
                let charLevel = classes.length;
                this.resolvedVariables.set("@charLevel", charLevel);
                return charLevel;
            }
            return 0;
        })
    }

    get heroicLevel() {
        return this.getCached("heroicLevel", () => {
            if (this.classes) {
                const classObjects = filterItemsByTypes(this.items.values(), ["class"]);
                let heroicLevel = 0;
                let charLevel = 0;
                for (let co of classObjects) {
                    if (getInheritableAttribute({
                        entity: co,
                        attributeKey: "isHeroic",
                        reduce: "OR"
                    })) {
                        heroicLevel += co.system.levelsTaken.length;
                    }
                    charLevel += co.system.levelsTaken.length;
                }
                return heroicLevel;
            }
            return 0;
        })
    }
    get hideForce() {
        return this.getCached("hideForce", () => {
            return !getInheritableAttribute({
                entity: this,
                attributeKey: "forceSensitivity",
                reduce: "OR"
            });
        })
    }

    set isDroid(isDroid){
        if(!this.partialMock){
            throw new Error("Cannot set isDroid on a real actor");
        }
        this._isDroid = isDroid;
    }

    /**
     * @return boolean
     */
    get isDroid() {
        if(this._isDroid && this.partialMock){
            return this._isDroid ?? false;
        }

        if (this.type === 'vehicle' || this.type === 'npc-vehicle') {
            return false;
        } else {
            for (const species of this.itemTypes.species) {
                for (const change of species.system.changes) {
                    if (change.key === "isDroid" && (change.value === true || change.value === "true")) {
                        return true;
                    }
                }
            }
            return false;
        }
    }

    /**
     * @return boolean
     */
    get takesFullDamageFromIon(){
        if(this.isDroid){
            return true;
        }

        // v14test72 (T9): vehicles are in the same full-damage class.
        // The Ion Damage text (core p.160) names droids, vehicles,
        // electronic devices and cybernetically enhanced creatures;
        // the v14test71 live prove had a vehicle HALVED because this
        // getter only knew droids and implants (isDroid above returns
        // false for vehicles by design -- the ion class is wider).
        if (this.type === 'vehicle' || this.type === 'npc-vehicle') {
            return true;
        }

        for(const implant of this.itemTypes["implant"].filter(implant => implant.system?.equipped === "equipped")){
            const isCybernetic = getInheritableAttribute({entity: implant, attributeKey: "cybernetic", reduce: "OR"});
            const isShielded = getInheritableAttribute({entity: implant, attributeKey: "ionShielded", reduce: "OR"});

            if(isCybernetic && !isShielded){
                return true;
            }
        }
        return false;
    }

    get isEffectedByStun(){
        return !(this.isDroid || this.type === 'vehicle' || this.type === 'npc-vehicle');

    }

    get trainedSkills() {
        return this.getCached("trainedSkills", () => {
            return this.skills.filter(skill => skill && skill.trained);
        })
    }

    get untrainedSkills() {
        return this.getCached("untrainedSkills", () => {
            return this.skills.filter(skill => skill && !skill.trained);
        })
    }

    get skills() {
        return this.getCached("skills", () => {
            return Object.entries(this.system.skills ?? {}).map(entry => {
                let value = entry[1];
                value.label = entry[0].titleCase();
                return value;
            });
        })
    }

    get focusSkills() {
        return this.getCached("focusSkills", () => {
            return getInheritableAttribute({
                entity: this,
                attributeKey: "skillFocus",
                reduce: "VALUES"
            })
        })
    }

    get inactiveProvidedFeats() {
        return this.system.inactiveProvidedFeats;
    }

    /**
     *
     * @param item {SWSEItem}
     * @returns {(function(*))|*|false}
     */
    isEquipable(item) {
        let isDroid = this.isDroid;
        return item.isEquipable
            || (isDroid && item.isDroidPart)
            || (!isDroid && item.isBioPart);
    }

    /**
     * Extracts important stats from the class
     */
    _generateClassData() {
        let classLevels = {};

        for (let characterClass of this.classes) {
            if (!classLevels[characterClass.name]) {
                classLevels[characterClass.name] = 0;
            }
            ++classLevels[characterClass.name]
        }

        let classSummary = Object.entries(classLevels).map((entity) => `${entity[0]} ${entity[1]}`).join(' / ');

        return {level: this.classes.length, classSummary, classLevels};
    }

    get handleLevelBasedAttributeBonuses() {

        if (this.system.attributeGenerationType === "Manual") {
            return 0;
        }

        let characterLevel = this.classes.length;

        return (characterLevel - (characterLevel % 4)) / 4
    }

    ignoreCon() {
        let skip = this.attributes.con?.skip;
        return skip === true;
    }


    static _getEquippedItems(system, items, equipTypes) {
        if (!equipTypes) {
            return items.filter(item => !item.system.equipped);
        }
        equipTypes = Array.isArray(equipTypes) ? equipTypes : [equipTypes];

        return items.filter(item => equipTypes.includes(item.system.equipped));
    }
    get inventoryItems() {
        return this.getCached("inventoryItems", () => {
            const inventoryItems = [];
            for (const type of ['weapon', 'armor', 'equipment', 'vehicleSystem', 'droid system', 'implant']) {
                inventoryItems.push(...this.itemTypes[type])
            }
            return inventoryItems.filter(item => !item.system.hasItemOwner);
        })

    }
    get cargo() {
        return this.inventoryItems.filter(item => !item.system.equipped)
    }

    get equipped() {
        return this.getCached("equipped", () => {
            return SWSEActor._getEquippedItems(this.system, this.inventoryItems, "equipped").filter(item => this.isEquipable(item));
        })
    }

    get unequipped() {
        return this.getCached("unequipped", () => {
            return this.inventoryItems.filter(item => this.isEquipable(item) && !item.system.equipped);
        })
    }

    get inventory() {
        return this.getCached("inventory", () => {
            return this.inventoryItems.filter(item => !this.isEquipable(item));
        })
    }

    _getClassSkills() {
        let classSkills = new Set()
        let skills = getInheritableAttribute({
            entity: this,
            attributeKey: "classSkill", reduce: "VALUES"
        });

        for (let skill of skills) {
            if (["knowledge (all skills, taken individually)", "knowledge (all types, taken individually)"].includes(skill.toLowerCase())) {
                classSkills.add("knowledge (galactic lore)");
                classSkills.add("knowledge (bureaucracy)");
                classSkills.add("knowledge (life sciences)");
                classSkills.add("knowledge (physical sciences)");
                classSkills.add("knowledge (social sciences)");
                classSkills.add("knowledge (tactics)");
                classSkills.add("knowledge (technology)");
            } else {
                classSkills.add(skill.toLowerCase())
            }
        }

        return classSkills;
    }


    /**
     *
     * @param ability {string}
     * @returns {*}
     */
    getAttributeMod(ability) {
        if (!ability) return;
        return this.attributes[ability.toLowerCase()]?.mod;
    }
    getTraitAttributesByKey(attributeKey) {
        // let values = [];
        // for (let trait of this.traits) {
        //     values.push(...this.getAttributesFromItem(trait._id, attributeKey));
        // }
        return getInheritableAttribute({
            entity: this,
            attributeKey,

            itemFilter: (item => item.type === "trait")
        });
    }
    getAbilitySkillBonus(skill) {
        //TODO camelcase and simplify unless this could be more complex?  DEPRACATED, use skill bonus
        if (skill.toLowerCase() === 'stealth') {
            return getInheritableAttribute({
                entity: this,
                attributeKey: 'sneakModifier',
                reduce: "SUM"
            });
        }
        if (skill.toLowerCase() === 'perception') {
            return getInheritableAttribute({
                entity: this,
                attributeKey: 'perceptionModifier',
                reduce: "SUM"
            });
        }
        return 0;
    }




    itemsWithTypes(types){
        const items = [];
        for(let type of types){
            try{
                items.push(...this.itemTypes[type])
            } catch (e) {
                console.error("INVALID ITEM TYPE: " + type, e);
            }
        }
        return items;
    }
    /**
     *
     * @param item {SWSEItem}
     * @returns {boolean}
     */
    hasItem(item) {
        const strings = Array.from(this.items.values())
            .map(i => `${i.finalName}:${i.type}`);
        return strings
            .includes(`${item.finalName}:${item.type}`);
    }

    hasAnyOf(items) {
        for (const item of items) {
            if (this.hasItem(item)) {
                return true;
            }
        }
        return false;
    }

    /**
     *
     * @param item {SWSEItem}
     * @returns {number}
     */
    countItem(item) {
        const searchString = `${item.finalName}:${item.type}`;
        return Array.from(this.items.values())
            .map(i => `${i.finalName}:${i.type}`)
            .filter(i => i === searchString).length;
    }



    get availableItems(){
        return this.getCached("availableItems", () => {
            const availableItems = {};
            availableItems['Ability Score Level Bonus'] = this.handleLevelBasedAttributeBonuses;

            let dynamicGroups = {};
            let specificProvided = {};
            if(getInheritableAttribute({
                    entity: this,
                    attributeKey: "telekineticProdigy",
                    reduce: "OR"
                })){

                const forceTrainingCount = getInheritableAttribute({entity: this, attributeKey: "forceTraining", reduce: "COUNT"})
                const moveObjectCount = this.itemTypes["forcePower"].filter(power => power.name === "Move Object").length

                availableItems['Telekinetic Force Powers'] = Math.min(forceTrainingCount, moveObjectCount)
            }

            const provides = getInheritableAttribute({
                entity: this,
                attributeKey: "provides"
            });
            for (let provided of provides) {
                let key = provided.value;
                let value = 1;
                if (key.includes(":")) {
                    let toks = key.split(":");
                    key = toks[0];
                    if (toks.length === 2) {
                        value = resolveExpression(toks[1], this)
                    } else if (toks.length === 3) {
                        key = toks[0]
                        value = 1;
                        specificProvided[toks[1] + ":" + toks[2]] = toks[0];
                    }
                }

                if (key.endsWith("Starting Feats")) {
                    //this means we need to check the source of the provision to figure out what feats are included
                    let providingItem = this.items.get(provided.source);

                    dynamicGroups[key] = this._explodeFeatNames(getInheritableAttribute({
                        entity: providingItem,
                        attributeKey: "classFeat",
                        reduce: "VALUES"
                    }));
                }
                availableItems[key] = availableItems[key] ? availableItems[key] + value : value;
            }

            for (let consumed of getInheritableAttribute({
                entity: this,
                attributeKey: "consumes",
                reduce: "VALUES"
            })) {
                let key = consumed;
                let value = 1;
                if (key.includes(":")) {
                    let toks = key.split(":");
                    key = toks[0];
                    if (toks.length === 2) {
                        value = resolveExpression(toks[1], this)
                    }
                }
                availableItems[key] = availableItems[key] ? availableItems[key] - value : 0 - value;
            }

            let classLevel = this.classes?.length;
            availableItems['General Feats'] = 1 + Math.floor(classLevel / 3) + (availableItems['General Feats'] ? availableItems['General Feats'] : 0);

            let bonusTalentTrees = getInheritableAttribute({
                entity: this,
                attributeKey: "bonusTalentTree",
                reduce: "VALUES"
            });

            let bonusTreeTalents = [];

            for (let talent of this.talents || []) {
                if (talent.system.supplier?.id) {
                    continue;
                }
                let type = talent.system.activeCategory || talent.system.talentTreeSource;
                let providers = talent.system.possibleProviders || [];
                providers.push(talent.system.bonusTalentTree)


                if (!type) {
                    type = specificProvided[`TALENT:${talent.finalName}`] || type;
                }

                if (!type) {
                    let types = innerJoin(providers, Object.keys(availableItems))
                    if (types && types.length > 0) {
                        type = types[0]
                    }
                }

                if (!type && innerJoin(bonusTalentTrees, providers).length > 0) {
                    bonusTreeTalents.push(talent);
                    continue;
                }

                this.reduceAvailableItem(availableItems, type);  //talentTreeSource is the old one

            }

            for (let talent of bonusTreeTalents) {
                let type = Object.keys(availableItems).find(item => item.includes("Talent"))
                this.reduceAvailableItem(availableItems, type);
            }

            for (let feat of this.feats) {
                if (feat.system.supplier.id) {
                    continue;
                }
                // v14test27: a recorded source (including "General Feats")
                // is authoritative; only a feat with none is inferred, and
                // only an inferred pool may spill its deficit into General.
                const {type, explicit} = resolveFeatCategory(feat, availableItems, specificProvided, dynamicGroups);
                this.reduceAvailableItem(availableItems, type, 1, explicit ? null : GENERAL_FEATS);
            }
            this.reduceAvailableItem(availableItems, "Force Secret", this.secrets.length);
            this.reduceAvailableItem(availableItems, "Force Technique", this.techniques.length);
            for (let forcePower of this.powers) {
                this.reduceAvailableItem(availableItems, forcePower.system.activeCategory || "Force Powers", forcePower.system.quantity, "Force Powers");
            }

            return availableItems;
        });

    }


    reduceAvailableItem(availableItems, type, reduceBy = 1, backupType) {
        if (!type && !backupType) {
            if (!KNOWN_WEIRD_UNITS.includes(this.name)) {
                //console.warn("tried to reduce undefined on: " + this.name, this)
            }
            return;
        }
        reduceAvailableItems(availableItems, type, reduceBy, backupType);
    }

    cleanSkillName(key) {
        return titleCase(key).replace("Knowledge ", "K").replace("(", "").replace(")", "").replace(" ", "").replace(" ", "")
    }
    /**
     *
     * @param itemIds
     */
    rollOwnedItem(itemIds) {
        let items = [];
        for (let itemId of itemIds) {
            let actor = this;
            if (itemId.provider) {
                actor = getActorFromId(itemId.provider);
            }
            items.push(actor.items.get(itemId.id));
        }

        items = items.filter(item => !!item && item.type !== "weapon" && item.system.subtype !== "weapon systems");

        //let items = itemIds.map(itemId => this.items.get(itemId)).filter(item => !!item && item.type !== "weapon");

        if (items.length > 0) {
            for (let item of items) {
                item.rollItem(this).render(true);
            }
        }

    }

    async sendRollToChat(template, formula, modifications, notes, name, actor) {
        let roll = await new Roll(formula).roll();
        roll.toMessage({
            speaker: ChatMessage.getSpeaker({actor}),
            flavor: name
        });
    }

    async _preCreate(data, options, user) {
        await super._preCreate(data, options, user);
        // v14test26: the old _onCreate wrote the nonexistent
        // token.actorLink path, leaving prepareData to discover an
        // unlinked non-NPC and write during preparation. Set the real
        // prototype field at creation, by type and isNPC, respecting an
        // explicitly supplied value. Legacy npc types keep their old
        // conversion in _onCreate and gain no link here.
        const type = data?.type ?? this.type;
        if (["character", "vehicle"].includes(type)
            && data?.prototypeToken?.actorLink === undefined) {
            const isNPC = data?.system?.settings?.isNPC ?? this.system?.settings?.isNPC;
            this.updateSource({prototypeToken: {actorLink: !isNPC}});
        }
    }

    async _onCreate(item, options, userId) {
        if (item.type === "npc") await this.safeUpdate({
            "type": "character",
            "system.settings.isNPC": true
        }, {updateChanges: false});
        if (item.type === "npc-vehicle") await this.safeUpdate({
            "type": "vehicle",
            "system.settings.isNPC": true
        }, {updateChanges: false});


        // if (userId === game.user._id) {
        //     await updateChanges.call(this);
        // }

        super._onCreate(item, options, userId);

        const automaticFeats = game.settings.get("swse", "automaticItems")
        const featTokens = automaticFeats.split(",").filter(f => !!f).map(f => {
            f = f.trim();
            const toks = f.split(":");
            if (toks[1].length > 0 && toks[0].length > 0) return {name: toks[1], type: toks[0], granted: "Automatic from system configuration"}
        });
        this.addItems({items: featTokens, provided: true})
    }

    get credits() {
        return this.system.credits || 0;
    }

    set credits(credits) {
        this.safeUpdate({'system.credits': credits})
    }

    set shields(shields) {
        this.safeUpdate({'system.shields.value': shields < 0 ? 0 : shields})
    }


    setAge(age) {
        this.safeUpdate({'system.details.age': age}).then(() => {})
    }

    setGender(sex, gender) {
        this.safeUpdate({'system.details.sex': sex, 'system.details.gender': gender}).then(()=> {})
    }


    getAttributeLevelBonus(level) {
        console.log(this.system)
        return this.system.levelAttributeBonus[level];
    }

    setAttributeLevelBonus(level, attributeLevelBonus) {
        let data = {};
        data[`data.levelAttributeBonus.${level}`] = attributeLevelBonus;
        this.safeUpdate(data)
    }

    get shouldLockAttributes() {
        const find = this.items.find(trait => trait.type === "trait" && trait.name === 'Disable Attribute Modification');
        if (find?.system.prerequisite) {
            console.error(find);
        }
        return find || false;
    }

    get isForceSensitive() {
        const forceSensitivity = this.items.find(i => i.name === "Force Sensitivity")
        return !!forceSensitivity && !this.isDroid;
    }

    get baseAttackBonus() {
        return this._baseAttackBonus();
    }

    _baseAttackBonus(override) {
        if (override) {
            return getInheritableAttribute({
                entity: this,
                attributeKey: "baseAttackBonus",
                embeddedItemOverride: override,
                reduce: "SUM"
            });
        }
        return this.getCached("baseAttackBonus", () => {
            return getInheritableAttribute({
                entity: this,
                attributeKey: "baseAttackBonus",
                reduce: "SUM"
            });
        })
    }

    /**
     *
     * @returns {undefined|SWSEItem}
     */
    get size() {
        return this.getCached("size", () => {
            const sizeIndex = getResolvedSize(this);
            return {name: sizeArray[sizeIndex], sizeIndex: sizeIndex};
        })
    }

    getItemContainingInheritableAttribute(key, value) {
        let attributes = getInheritableAttribute({
            entity: this,
            attributeKey: key
        });
        if (value !== undefined) {
            attributes = attributes.filter(item => item.value === value);
        }
        let sourceIds = attributes.map(item => item.source).distinct()
        return sourceIds.map(sourceId => this.items.get(sourceId));
    }








    //ADDING ITEMS


    /**
     * Checks prerequisites of an entity and offers available context
     * @param entity {SWSEItem}
     * @param context {Object}
     * @param context.newFromCompendium {boolean} is this a new item from the compendium
     * @param context.modifications {[ProvidedItem]}
     * @param context.skipPrerequisite {boolean} should this item ignore prerequisites?
     * @param context.isUpload {boolean} is this part of a bulk upload (TODO we should probably deprecate this and do a better job of generating the upload data)
     * @param context.isFirstLevel {boolean} does this item represent the first level for a character?
     * @param context.provided {boolean} is this a new item from the compendium
     * TODO refactor this
     */
    async checkPrerequisitesAndResolveOptions(entity, item, context) {

        let choices = await activateChoices(entity, context);
        if (!choices.success) {
            return false;
        }

        if (!context.isUpload && !context.provided && !context.skipPrerequisite && !item.provided) {
            context.actor = this;
            context.entity = entity;
            context.ignoreAvailability = item.ignoreAvailability;
            for (const validator of VALIDATORS) {
                if (!(await validator(context))) {
                    return false;
                }
            }
        }
        if (entity.type === "class") {
            let levels = [0];
            for (let clazz of this.itemTypes.class) {
                levels.push(...(clazz.levelsTaken || []))
            }

            let nextLevel = item.firstLevel ? 1 : Math.max(...levels) + 1

            let existing = this.itemTypes.class.find(item => item.name === entity.name)
            if (existing) {
                let levels = existing.levelsTaken || [];
                levels.push(nextLevel);
                await existing.safeUpdate({"system.levelsTaken": levels});
                let notificationMessage = `<li>Took level of ${existing.name}</li>`
                return {notificationMessage, addedItem: undefined}
            }

            entity.system.levelsTaken = [nextLevel];
        }

        if(context.isUpload){

            if (entity.type === "feat") {
                const classes = CLASSES_BY_STARTING_FEAT[entity.name];
                if (classes) {
                    for (let charClass of classes) {
                        entity.system.possibleProviders.push(`${charClass} Starting Feats`)
                    }
                }
                if (entity.name === 'Skill Training') {
                    SWSEActor.updateOrAddChange(entity, "trainedSkills", "1");
                    SWSEActor.removeChange(entity, "automaticTrainedSkill");
                }
            }

            if (entity.type === "trait") {
                if (entity.name === 'Bonus Trained Skill') {
                    SWSEActor.updateOrAddChange(entity, "trainedSkills", "1");
                    SWSEActor.removeChange(entity, "automaticTrainedSkill");
                }
                if (entity.name === 'Bonus Feat' && !payload) {
                    SWSEActor.updateOrAddChange(entity, "provides", "General Feats");
                }
            }
        }

        let providedItems = entity.getProvidedItems() || [];
        //on uploads add "provide" changes for classFeats

        if(entity.type === "vehicleBaseType"){

            const toBeAdded = [];
            if (!this.suppressDialog) {
                await Dialog.confirm({
                    title: `Overwrite Vehicle attributes?`,
                    content: `<p>Overwriting attributes will overwrite attributes from previous base types.  Would you like to continue?</p>`,
                    yes: async (html) => {
                        await this.applyVehicleAttributes(entity)
                        toBeAdded.push(...entity.getProvidedItems())
                    }
                })
            } else {
                await this.applyVehicleAttributes(entity)
                toBeAdded.push(...entity.getProvidedItems())
            }


            return {addedItem: entity, toBeAdded: toBeAdded}
        }

        if (context.isUpload) {
            if (entity.type === "class") {
                let isFirstLevelOfClass = this._isFirstLevelOfClass(entity.name);
                let availableClassFeats = getInheritableAttribute({
                    entity: entity,
                    attributeKey: "availableClassFeats",
                    reduce: "SUM"
                });
                let classFeats = getInheritableAttribute({
                    entity: entity,
                    attributeKey: "classFeat",
                    reduce: "VALUES"
                });
                if (!availableClassFeats) {
                    availableClassFeats = classFeats.length
                }
                if (context.isFirstLevel && availableClassFeats) {
                    SWSEActor.updateOrAddChange(entity, "provides", `${entity.name} Starting Feats:${availableClassFeats}`, true)
                } else if (isFirstLevelOfClass) {
                    entity.system.changes.push({key: "provides", value: `${entity.name} Starting Feats`})
                }

            }

            for (let addProvider of providedItems.filter(i => i.type !== "trait")) {
                SWSEActor.updateOrAddChange(entity, "provides", `${entity.name} ${entity.type} ${addProvider.type}:${addProvider.type.toUpperCase()}:${addProvider.name}`, true)
            }
            providedItems = providedItems.filter(i => i.type === "trait")
        }
        providedItems.push(...choices.items);

        const modifications = context.modifications || [];
        const nonMods = [];
        for (const providedItem of providedItems) {
            if (providedItem.modifier) {
                modifications.push(providedItem);
            } else {
                nonMods.push(providedItem)
            }
        }

        //let shouldLazyLoad = entity.type !== "class" && modifications.length === 0 && nonMods.length === 0;
        let addedItem;
        const toBeAdded = [];

        //if (shouldLazyLoad) {
       //     toBeAdded.push(entity.toObject(false))
        //} else {
            let providedItemContext = Object.assign({}, context);
            providedItemContext.newFromCompendium = false;
            providedItemContext.provided = true;
            providedItemContext.skipPrerequisite = true;

            addedItem = (await this.createEmbeddedDocuments("Item", [entity.toObject(false)], {render: false, noHook: true, noRenderTemplate: true}))[0];
            nonMods.forEach(item => item.parent = addedItem)
            toBeAdded.push(...nonMods);

            if (entity.type === "class") {
                toBeAdded.push(...await this.addClassFeats(addedItem, providedItemContext));
            }

            const resolvedMods = (await Promise.all(modifications.map(m => resolveEntity(m)))).map(m=>m.entity);
            await addedItem.addItemModificationEffectsFromItems(resolvedMods, providedItemContext);
       // }


        return {addedItem: addedItem, toBeAdded: toBeAdded};
    }



    static updateOrAddChange(entity, key, value, forceAdd = false) {
        let find = (entity.system.changes || Object.values(entity.system.attributes)).find(v => v.key === key);

        if (find && !forceAdd) {
            find.value = value;
        } else {
            entity.system.changes = entity.system.changes || [];
            entity.system.changes.push({value, key})
        }
    }

    static removeChange(entity, key, forceAdd = false, source = undefined) {
        entity.system.changes = (entity.system.changes || Object.values(entity.system.attributes)).filter(v => v.key !== key && v.source !== source);
    }

    /**
     * Adds Feats provided by a class and provides choices to the player when one is available
     * @param item {SWSEItem}
     * @param context
     * @return [SWSEItem] to be added
     */
    async addClassFeats(item, context) {
        if (context.isUpload) {
            return [];
        }

        const toBeAdded = [];
        let feats = getInheritableAttribute({
            entity: item,
            attributeKey: "classFeat",
            reduce: "VALUES"
        }).map(feat => cleanItemName(feat));

        if (feats.length === 0) {
            return [];
        }

        let isFirstLevelOfClass = this._isFirstLevelOfClass(item.name);
        let availableClassFeats = getInheritableAttribute({
            entity: item,
            attributeKey: "availableClassFeats",
            reduce: "SUM"
        });

        const currentFeats = this.feats || [];
        if (context.isFirstLevel) {
            if (!(availableClassFeats > 0 && availableClassFeats < feats.length)) {
                toBeAdded.push(... (feats.flatMap(feat => {
                    return [ {
                        type: 'FEAT',
                        name: feat,
                        parent: item
                    }]
                })))

                if (!this.suppressDialog) {
                    new Dialog({
                        title: "Adding Class Starting Feats",
                        content: `Adding class starting feats: <ul>${feats.filter(name => !!name).join(", ")}</ul>`,
                        buttons: {
                            ok: {
                                icon: '<i class="fas fa-check"></i>',
                                label: 'Ok'
                            }
                        }
                    }).render(true);
                }
            } else {
                let ownedFeats = currentFeats.map(f => f.finalName);
                for (let i = 0; i < availableClassFeats; i++) {
                    const availableFeats = this._explodeFeatNames(feats);
                    const selectFeatResponse = await this.selectFeat(availableFeats, ownedFeats, item, context);
                    toBeAdded.push(...selectFeatResponse.items)
                    ownedFeats.push(selectFeatResponse.feat)
                }
            }
        } else if (isFirstLevelOfClass) {
            const availableFeats = this._explodeFeatNames(feats);
            availableFeats.push(...(getInheritableAttribute({
                entity: item,
                attributeKey: "multiclassFeat",
                reduce: "VALUES"
            }).map(feat => cleanItemName(feat))))

            let ownedFeats = currentFeats.map(f => f.finalName);
            const selectFeatResponse = await this.selectFeat(availableFeats, ownedFeats, item, context);
            toBeAdded.push(...selectFeatResponse.items)
        }

        toBeAdded.forEach(item => item.ignoreAvailability = true)

        return toBeAdded;
    }

    async selectFeat(availableFeats, ownedFeats, parentItem, context) {
        if (context.itemAnswers) {
            for (const feat of context.itemAnswers) {
                if (availableFeats.includes(feat)) {

                    const items = [{
                        type: 'FEAT',
                        name: feat,
                        parent: parentItem
                    }];
                    return {feat, items};
                }
            }
        }

        let options = "";
        for (let feat of availableFeats) {
            let owned = "";
            let overlappingFeats = ownedFeats.filter(f => f === feat);
            if (overlappingFeats.length > 0) {
                owned = "<i>(you already have this feat)</i>"
            }
            options += `<option value="${feat}">${feat}${owned}</option>`
        }

        return await Dialog.prompt({
            title: `Select a Starting feat from this class`,
            content: `<p>Select a Starting feat from this class</p>
                        <div><select id='feat'>${options}</select> 
                        </div>`,
            callback: async (html) => {
                let feat = html.find("#feat")[0].value;
                let addItemsCriteria = JSON.parse(JSON.stringify(context));
                const items = [ {
                    type: 'FEAT',
                    name: feat,
                    parent: parentItem
                }];
                addItemsCriteria.items = items;
                //await this.addItems(addItemsCriteria);
                return {feat, items};
            }
        });
    }

    _isFirstLevelOfClass(name) {
        let items = this.items.filter(i => i.name === name);
        return items.length === 1;
    }


    _explodeFeatNames(feats) {
        let explode = [];
        const skils = skills();
        for (let feat of feats) {
            if ("Skill Focus" === feat) {
                skils.forEach(skill => {
                    if (skill && !this.focusSkills.includes(skill.toLowerCase())) {
                        explode.push(`${feat} (${skill})`);
                    }
                })
            } else {
                explode.push(feat)
            }
        }
        return explode;
    }


    /**
     *
     * @param criteria
     * @param criteria.items {[{name: string,type: string, parent: undefined | {name: string, id: string, type: string}}]}
     * @param criteria.returnAdded this flag makes the method return added items
     * @param criteria.returnFailures this flag makes the method return failures
     * @returns {string | [SWSEItem]}
     */
    async addItems(criteria = {}) {
        if (!criteria.items) {
            return [];
        }

        const providedItems = [];
        for (const item of criteria.items.filter(item => !!item)) {
            if (item.quantity > 0) {
                for (let i = 0; i < item.quantity; i++) {
                    providedItems.push(item)
                }
            } else {
                providedItems.push(item)
            }
        }

        let notificationMessages = [];
        let addedItems = [];
        const lazyAdd = [];
        const failedItems = [];
        for (let providedItem of providedItems.filter(item => (item.name && item.type) || (item.uuid && item.type) || (item.id && item.pack) || item.duplicate)) {
            criteria.items = [];

            const {notificationMessage, addedItem, toBeAdded, failedToAdd} = await this.addItem(providedItem, criteria);
            if (toBeAdded) {
                lazyAdd.push(...toBeAdded);
            }
            notificationMessages.push(notificationMessage);
            if (addedItem) {
                addedItems.push(addedItem);
            }
            if(failedToAdd){
                failedItems.push(failedToAdd);
            }
        }
        if (lazyAdd.length > 0) {
                addedItems.push(...await this.addItems( {items: lazyAdd, returnAdded: true}))
        }

        let addedToFollowers = getInheritableAttribute({entity: addedItems, attributeKey: "followerProvides"})
        if(addedToFollowers.length > 0) {
            for (const linkedActor of this.linkedActors.values()) {
                if(linkedActor.isFollower){
                    await linkedActor.addProvided(addedToFollowers)
                }
            }
        }
        this.sheet.render(false)

        if(failedItems.length > 0) {
            console.error("failed to add these items:", failedItems, criteria);
        }

        if(criteria.returnFailures) {
            return failedItems
        }

        if (criteria.returnAdded) {
            return addedItems;
        }

        return notificationMessages;
    }

    get isFollower(){
        return getInheritableAttribute({entity: this, attributeKey:"follower", reduce: "OR"})
    }


    /**
     *
     * @param provided
     * @return {Promise<void>}
     * TODO is this being used?
     */
    async addProvided(provided){
        const provideTypes = ['FEAT', 'TALENT']
        const providedItems = []
        for (const s of provided) {
            const toks = s.value.split(":");
            const parent = {name: s.sourceString, id: s.source ,type: "UNKNOWN"}

            if(provideTypes.includes(toks[0].toUpperCase())){
                providedItems.push({name: toks[1], type: toks[0], parent: parent})
                continue;
            }

            providedItems.push({name: "Provides ("+s.value+")", type: "trait", system: {changes: [{key: "provides", value: s.value}]}, parent:parent})
            //await this.addChange({key: "provides", value: s.value})
        }
        await this.addItems({items: providedItems, provided: true});
    }

    /**
     *
     * @param item
     * @param options
     * @return {Promise<{addedItem, notificationMessage: (string|string), toBeAdded: *[]}|{}|{addedItem: undefined, notificationMessage: string}>}
     */
    async addItem(item, options) {
        //TODO FUTURE WORK let namedCrew = item.namedCrew; //TODO Provides a list of named crew.  in the future this should check actor compendiums for an actor to add.
        let {payload, itemName, entity, createdItem} = await resolveEntity(item);

        if (!entity) {
            if (options.suppressWarnings) {
                console.debug(`attempted to add ${JSON.stringify(item)}`)
            } else {
                item.parent = null
                console.warn(`attempted to add ${JSON.stringify(item)}`)
            }
            return {failedToAdd: item};
        }
        entity.prepareData();

        entity.addItemAttributes(item.changes);
        const providedItems = item.providedItems || [];
        const automaticItems = game.generated.autoItemMapping.has(getEntityKey(entity)) ? game.generated.autoItemMapping.get(getEntityKey(entity)) : [];

        automaticItems.forEach(i => i.provided = true)

        providedItems.push(...automaticItems)
        entity.addProvidedItems(providedItems);

        if (item.parent) await entity.setParent(item.parent, item.unlocked);
        else if (item.granted) entity.setGranted(item.granted);
        entity.setPrerequisite(item.prerequisite); //TODO this only sets if it's defined... idk if i like how this works

        //TODO payload should be deprecated in favor of payloads
        if (!!payload) {
            entity.setChoice(payload)
            await entity.setPayload(payload);
        }
        for (let payload of Object.entries(item.payloads || {})) {
            entity.setChoice(payload[1]);
            await entity.setPayload(payload[1], payload[0]);
        }

        entity.system.equipped = item.equip || undefined
        entity.handleLegacyData()

        delete options.actor;
        let childOptions = JSON.parse(JSON.stringify(options))
        childOptions.itemAnswers = item.answers;
        childOptions.modifications = item.modifications;
        childOptions.actor = this;
        let {addedItem, toBeAdded} = await this.checkPrerequisitesAndResolveOptions(entity, item, childOptions);

        let notificationMessage = addedItem ? `<li>${addedItem.finalName}</li>` : "";

        return {notificationMessage, addedItem, toBeAdded};
    }

    get warnings() {
        return warningsFromActor(this);
    }

    get errors() {
        return errorsFromActor(this);
    }

    async equipItem(item, equipType, options = {}) {
        if (typeof item !== "object") {
            item = this.items.get(item);
        }

        let {slot, position, equipType: newEquipType} = this.parseSlotAndPosition(equipType);

        if (newEquipType === "gunnerInstalled") {
            equipType = newEquipType;
        }
        if (!!options.offerOverride) {
            let meetsPrereqs = meetsPrerequisites(this, item.system.prerequisite, {isAdd: true});
            if (meetsPrereqs.doesFail) {
                await new Dialog({
                    title: "You Don't Meet the Prerequisites!",
                    content: `You do not meet the prerequisites for equipping ${item.finalName}:<br/> ${formatPrerequisites(meetsPrereqs.failureList)}`,
                    buttons: {
                        ok: {
                            icon: '<i class="fas fa-check"></i>',
                            label: 'Ok'
                        },
                        override: {
                            icon: '<i class="fas fa-check"></i>',
                            label: 'Override',
                            callback: () => this.resolveUpdate(item, equipType, slot, position)
                        }
                    }
                }).render(true);
                return;
            }
        } else if (!options.skipPrerequisite) {
            let meetsPrereqs = meetsPrerequisites(this, item.system.prerequisite, {isAdd: true});
            if (meetsPrereqs.doesFail) {
                new Dialog({
                    title: "You Don't Meet the Prerequisites!",
                    content: `You do not meet the prerequisites for equipping ${item.system.finalName}:<br/> ${formatPrerequisites(meetsPrereqs.failureList)}`,
                    buttons: {
                        ok: {
                            icon: '<i class="fas fa-check"></i>',
                            label: 'Ok'
                        }
                    }
                }).render(true);
                return;
            }
        }
        await this.resolveUpdate(item, equipType, slot, position);

    }


    async resolveUpdate(item, equipType, slot, position) {
        if (typeof item !== "object") {
            item = this.items.get(item);
        }
        // v14test10/11: one worn suit of light/medium/heavy armor at a time.
        // candidate.armorType cannot identify a suit: in the upstream armor
        // pack the six energy shields carry a Light/Medium/Heavy Armor
        // subtype (which that getter falls back to) plus their own
        // shieldRating/actsAsForProficiency changes and no armorType change,
        // and droid armor carries a Light/Medium/Heavy armorType change
        // under a "Droid Accessories (Droid Armor)" subtype. A suit is
        // therefore armor with a Light/Medium/Heavy Armor subtype and no
        // shield marker in its own changes (own changes only, so a suit
        // with a shield-granting mod installed stays a suit). Energy
        // shields and droid armor neither displace nor are displaced here.
        const isArmorSuit = (candidate) => candidate?.type === "armor"
            && ["Light Armor", "Medium Armor", "Heavy Armor"].includes(candidate.system?.subtype)
            && !(candidate.system?.changes ?? []).some((change) => change?.key === "shieldRating"
                || (change?.key === "actsAsForProficiency" && change?.value === "Energy Shield"));
        await item.equip(equipType);
        if (equipType === "equipped" && isArmorSuit(item)) {
            const replaced = this.items.filter((candidate) => candidate.id !== item.id
                && candidate.system.equipped === "equipped" && isArmorSuit(candidate));
            for (const previous of replaced) await previous.unequip();
            if (replaced.length) {
                ui.notifications?.info(`${item.name} equipped; ${replaced.map((i) => i.name).join(", ")} unequipped.`);
            }
            // Nonproficiency is not a block in upstream: its armor check
            // penalty, (Not Proficient) armor block, and zero equipment
            // Fortitude bonus all assume the suit can be worn. Surface it
            // instead of inventing a proficiency prerequisite/Override.
            if (!item._parentIsProficientWithArmor()) {
                ui.notifications?.warn(`${this.name} is not proficient with ${item.name}; nonproficiency penalties apply.`);
            }
        }
    }

    async unequipItem(itemId) {
        let item = this.items.get(itemId);
        if (item) await item.unequip();
    }

    getEquipTypes() {
        return this.items.map(item => item.system.equipped).filter(unique)
    }

    parseSlotAndPosition(type) {
        let slot = 0;
        let toks = type.split('Installed');
        let position = toks[0];
        if (toks.length > 1) {
            slot = toks[1];
        }
        return {slot, position, equipType: position + "Installed"};
    }






    updateLegacyActor() {
        let update = {};

        // what class items do we have

        let classes = this.itemTypes.class
        // do any of these class items not have a list of levels taken at?
        if (classes.find(c => !c.system.levelsTaken || (c.system.levelsTaken.length === 1 && c.system.levelsTaken[0] === 0) || c.system.levelsTaken.length === 0)) {
            // if so lets figure out what levels each class was taken
            let orderedClasses = [];
            let unsortedClasses = [];
            for (let c of classes) {
                let levels = c.system.levelsTaken;
                if (!levels) {
                    unsortedClasses.push(c.name);
                    continue;
                }
                for (let level of levels) {
                    orderedClasses[level] = c.name;
                }
            }

            for (let uc of unsortedClasses) {
                let found = false;
                let i = 0;
                for (let orderedClass of orderedClasses) {
                    if (!orderedClass) {
                        orderedClasses[i] = uc;
                        found = true;
                        break;
                    }
                    i++;
                }
                if (!found) {
                    orderedClasses.push(uc);
                }
            }

            this.skipPrepare = true;
            let preppedForRemoval = [];
            for (let distinct of unsortedClasses.distinct()) {
                let classesOfType = classes.filter(c => c.name === distinct)
                let indicies = [];
                let index = 0;
                while (true) {
                    index = orderedClasses.indexOf(distinct, index);
                    if (index === -1) {
                        break;
                    }
                    indicies.push(++index)
                }
                preppedForRemoval.push(...classesOfType.slice(1).map(c => c.id))
                classesOfType[0].safeUpdate({"system.levelsTaken": indicies});
            }
            //preppedForRemoval.push(...classes.filter(c => (!c.system.levelsTaken || c.system.levelsTaken.length === 1 && c.system.levelsTaken[0] === 0) || c.system.levelsTaken.length === 0).map(c => c.id))

            console.log("PREPPED FOR REMOVAL", preppedForRemoval)
            this.skipPrepare = false;
            this.removeItems(preppedForRemoval)
            return true;
        }


        if (!Array.isArray(this.system.changes)) {
            let changes = !this.system?.changes ? undefined : Object.values(this.system.changes);
            convertOverrideToMode(changes);
            if (changes) {
                update['system.changes'] = changes;
            }
        }
        let response = false;
        if (Object.keys(update).length > 0) {
            this.safeUpdate(update)
            response = true
        }
        return response;
    }

    getCachedLinkData(type, position, actor, existingLink = {}) {
        // v14test38: actorLinks declare only id/uuid/position/slot, so
        // cached name/system.skills could never persist; adding them in
        // prepare made the link look changed and wrote the linked actor
        // on every prepare. Readers resolve the actor live by uuid/id.
        return existingLink;
    }

    async scrapeExternal(externalLink) {
        // const browser = await puppeteer.launch({
        //     headless: false,
        //     defaultViewport: null,
        // });
        //
        //
        // const page = await browser.newPage();
        // await page.goto(externalLink, {
        //     waitUntil: "domcontentloaded",
        // });
        //
        // await page.evaluate(() =>{
        //     console.log(document)
        // })
    }

    applyConversions(speed, conversions) {
        for (const conversion of conversions) {
            const toks = conversion.split("->");
            for (const splitElement of toks[0].split("/")) {
                speed.type = speed.type.replace(splitElement.trim(), toks[1].trim());
            }
        }
        return speed;
    }

    async applyVehicleAttributes(item) {
        SWSEActor.removeChange(this, undefined, false, "vehicleBaseType")

        const data = {};
        const changes = item.system.changes || Object.values(item.system.attributes || {});
        for (const change of changes) {
                change.source = "vehicleBaseType"
                switch (change.key) {
                    case "vehicleSubType":
                        data['system.subType'] = change.value;
                        break;
                    case "baseStrength":
                        data['system.abilities.str.base'] = change.value;
                        break;
                    case "baseDexterity":
                        data['system.abilities.dex.base'] = change.value;
                        break;
                    case "baseIntelligence":
                        data['system.abilities.int.base'] = change.value;
                        break;
                    case "speedCharacterScale":
                        data['system.vehicle.speed.characterScale'] = change.value;
                        break;
                    case "speedStarshipScale":
                        data['system.vehicle.speed.starshipScale'] = change.value;
                        break;
                    case "hitPointEq":
                        const number = parseInt(change.value.replace(",", ""));
                        data['system.health.override'] = number;
                        data['system.health.max'] = number;
                        data['system.health.value'] = number;
                        break;
                    case "damageThresholdBonus":
                        await this.addChange(change)
                        //data['system.vehicle.damageThresholdBonus'] = change.value;
                        break;
                    case "armorReflexDefenseBonus":
                        await this.addChange(change)
                        //data['system.vehicle.armorReflexDefenseBonus'] = change.value;
                        break;
                    case "cost":
                        data['system.vehicle.cost'] = change.value;
                        break;
                    case "crew":
                        data['system.vehicle.crew'] = Number(String(change.value).replace(/,/g, ""));
                        break;
                    case "passengers":
                        data['system.vehicle.passengers'] = change.value;
                        break;
                    case "cargoCapacity":
                        data['system.vehicle.cargo.capacity'] = Number(String(change.value).replace(/,/g, ""));
                        break;
                    case "consumables":
                        data['system.vehicle.consumables'] = change.value;
                        break;
                    case "emplacementPoints":
                        data['system.vehicle.emplacementPoints'] = Number(String(change.value).replace(/,/g, ""));
                        break;
                    default:
                        console.log(change.key);
                }
        }
        await this.safeUpdate(data);
    }

    handleAbilityScore() {

        const attributeGeneration = this.system.settings.attributeGeneration;
        this.system.finalAttributeGenerationType = attributeGeneration;

        this.system.sheetType = "Auto"
        if (this.flags.core?.sheetClass === "swse.SWSEManualActorSheet" || this.type === "vehicle") {
            this.system.finalAttributeGenerationType = "Manual";
            this.system.sheetType = "Manual"
        } else if (!attributeGeneration || attributeGeneration.toLowerCase() === "default") {
            this.system.finalAttributeGenerationType = game.settings.get("swse", "defaultAttributeGenerationType") || "Manual";

        }
    }
}

export default SWSEActor

