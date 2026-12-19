import {initializeStatusEffects, SWSE} from "./common/config.mjs";
import SWSEActor from "./actor/actor.mjs";
import {SWSEActorSheet} from "./actor/actor-sheet.mjs";
import {SWSEItem} from "./item/item.mjs";
import {SWSEItemSheet} from "./item/item-sheet.mjs";
import {rebuildAutoItemMapping, registerSystemSettings} from "./settings/core.mjs";
import {registerHandlebarsHelpers} from "./common/helpers.mjs";
import {clearEmptyCompendiums, deleteEmptyCompendiums, generateCompendiums} from "./compendium/generation.mjs";
import {SWSECompendiumBrowser} from "./compendium/compendium-browser.mjs";
import {getActorFromId, toNumber} from "./common/util.mjs";
import {SWSEActiveEffect} from "./active-effect/active-effect.mjs";
import {SWSEActiveEffectConfig} from "./active-effect/active-effect-config.mjs";
import {registerTestSuites} from "../module_test/quench/test-suites.test.mjs";
import {makeAttack} from "./actor/attack/attackDelegate.mjs";
import {getInheritableAttribute} from "./attribute-helper.mjs";
import {SWSETokenHud} from "./token/token-hud.mjs";
import {initializeDragRuler} from "./module-support/drag-ruler.mjs";
import {initializePolyglot} from "./module-support/polyglot.mjs";
import {initializeMacroBank} from "./module-support/macro-bank.mjs";
import {initializeFlatFooted} from "./module-support/flat-footed.mjs";

import {initializeCompendiumButtons} from "./compendium/compendium-web.mjs";
import {buildRollContent} from "./common/chatMessageHelpers.mjs";
import {SWSETokenDocument} from "./token/token-document.mjs";
import {CharacterDataModel} from "./actor/data/characterdata.mjs";
import {VehicleDataModel} from "./actor/data/vehicledata.mjs";
import {ComputerDataModel} from "./actor/data/computerdata.mjs";
import {ItemDataModel} from "./item/data/itemdata.mjs";
import {WeaponDataModel} from "./item/data/weapondata.mjs";



Hooks.once('quenchReady',  (quench) => {
    //console.warn("It's Quenching time!")
    registerTestSuites(quench);
})


Hooks.once('init', async function () {


    game.swse = {
        SWSEActor,
        SWSEItem,
        rollVariable,
        rollItem,
        makeAttack,
        generateCompendiums, deleteEmptyCompendiums, clearEmptyCompendiums, deleteActorsByName,
        toggleActiveEffect,
        applications: {
            SWSECompendiumBrowser
        }
    };


    /**
     * Set an initiative formula for the system
     * @type {String}
     */
    CONFIG.Combat.initiative = CONFIG.Combat.initiative ?? {};
    CONFIG.Combat.initiative.formula = "1d20 + @initiative";
    CONFIG.Combat.initiative.decimals = 2;


    registerSystemSettings();
    registerHandlebarsHelpers();
    initializeStatusEffects(CONFIG)
    initializeDragRuler();
    initializePolyglot();
    initializeMacroBank();
    initializeFlatFooted();
    initializeCompendiumButtons();

    Hooks.on("updateCombat", (combat, updateData, updateOptions)=>{
        //console.log(combat.combatant.actor.name)
        if(updateOptions.direction > 0){
            //combat.nextCombatant.actor.startOfTurn(updateData);
        }

    })

    // Define custom Entity classes
    CONFIG.SWSE = SWSE;
    CONFIG.Actor.documentClass = SWSEActor;
    CONFIG.Actor.dataModels.character = CharacterDataModel;
    //CONFIG.Actor.dataModels.npc = CharacterDataModel;
    CONFIG.Actor.dataModels.vehicle = VehicleDataModel;
    CONFIG.Actor.dataModels.computer = ComputerDataModel;
    //CONFIG.Actor.dataModels["npc-vehicle"] = VehicleDataModel;
    CONFIG.Item.documentClass = SWSEItem;
    CONFIG.Token.hudClass = SWSETokenHud;
    CONFIG.Token.documentClass = SWSETokenDocument;
    CONFIG.ActiveEffect.documentClass = SWSEActiveEffect;

    //item model registration
    CONFIG.Item.dataModels.weapon = WeaponDataModel;
    CONFIG.Item.dataModels.armor = ItemDataModel;
    CONFIG.Item.dataModels.equipment = ItemDataModel;
    CONFIG.Item.dataModels.feat = ItemDataModel;
    CONFIG.Item.dataModels.talent = ItemDataModel;
    CONFIG.Item.dataModels.species = ItemDataModel;
    CONFIG.Item.dataModels.class = ItemDataModel;
    CONFIG.Item.dataModels.upgrade = ItemDataModel;
    CONFIG.Item.dataModels.forcePower = ItemDataModel;
    CONFIG.Item.dataModels.starShipManeuver = ItemDataModel;
    CONFIG.Item.dataModels.affiliation = ItemDataModel;
    CONFIG.Item.dataModels.forceTechnique = ItemDataModel;
    CONFIG.Item.dataModels.forceSecret = ItemDataModel;
    CONFIG.Item.dataModels.forceRegimen = ItemDataModel;
    CONFIG.Item.dataModels.classFeature = ItemDataModel;
    CONFIG.Item.dataModels.trait = ItemDataModel;
    CONFIG.Item.dataModels.template = ItemDataModel;
    CONFIG.Item.dataModels.vehicleSystem = ItemDataModel;
    CONFIG.Item.dataModels.vehicleTemplate = ItemDataModel;
    CONFIG.Item.dataModels.vehicleBaseType = ItemDataModel;
    CONFIG.Item.dataModels.language = ItemDataModel;
    CONFIG.Item.dataModels.background = ItemDataModel;
    CONFIG.Item.dataModels.destiny = ItemDataModel;
    CONFIG.Item.dataModels.beastAttack = ItemDataModel;
    CONFIG.Item.dataModels.beastSense = ItemDataModel;
    CONFIG.Item.dataModels.beastType = ItemDataModel;
    CONFIG.Item.dataModels.beastQuality = ItemDataModel;
    CONFIG.Item.dataModels["droid system"] = ItemDataModel;
    CONFIG.Item.dataModels.hazard = ItemDataModel;
    CONFIG.Item.dataModels.implant = ItemDataModel;

    //CONFIG.debug.hooks = true

    foundry.applications.apps.DocumentSheetConfig.registerSheet(ActiveEffect, "swse", SWSEActiveEffectConfig, { makeDefault: true })
    foundry.applications.apps.DocumentSheetConfig.registerSheet(Actor, "swse", SWSEActorSheet, {
        label: "SWSE Actor Sheet",
        types: ["character", "vehicle", "computer"],//, "vehicle-npc", "npc"],
        makeDefault: true
    });
    foundry.applications.apps.DocumentSheetConfig.registerSheet(Item, "swse", SWSEItemSheet, {
        label: "SWSE Item Sheet",
        makeDefault: true
    });



    await foundry.applications.handlebars.loadTemplates([
        'systems/swse/templates/actor/manual/parts/actor-summary.hbs',
        'systems/swse/templates/actor/manual/parts/actor-ability-scores.hbs',
        'systems/swse/templates/actor/manual/parts/actor-health.hbs',
        'systems/swse/templates/actor/manual/parts/actor-shields.hbs',
        'systems/swse/templates/actor/parts/actor-affiliations.hbs',
        'systems/swse/templates/actor/parts/actor-summary.hbs',
        'systems/swse/templates/actor/parts/actor-weapon-armor-summary.hbs',
        'systems/swse/templates/actor/parts/skills/actor-skills.hbs',
        'systems/swse/templates/actor/parts/skills/skill-row.hbs',
        'systems/swse/templates/actor/parts/actor-classes.hbs',
        'systems/swse/templates/actor/manual/parts/skills/actor-skills.hbs',
        'systems/swse/templates/actor/parts/actor-ability-scores.hbs',
        'systems/swse/templates/actor/parts/actor-health.hbs',
        'systems/swse/templates/actor/parts/actor-condition.hbs',
        'systems/swse/templates/actor/parts/actor-portrait.hbs',
        'systems/swse/templates/actor/parts/actor-darkside.hbs',
        'systems/swse/templates/actor/parts/actor-defenses.hbs',
        'systems/swse/templates/actor/parts/actor-defense-block.hbs',
        'systems/swse/templates/actor/manual/parts/actor-defenses.hbs',
        'systems/swse/templates/actor/manual/parts/actor-defense-block.hbs',
        'systems/swse/templates/actor/parts/item-entry.hbs',
        'systems/swse/templates/actor/parts/item-list.hbs',
        'systems/swse/templates/actor/vehicle/vehicle-summary.hbs',
        'systems/swse/templates/actor/vehicle/vehicle-stations.hbs',
        'systems/swse/templates/actor/vehicle/vehicle-station.hbs',
        'systems/swse/templates/actor/parts/attack/attack-dialogue.hbs',
        'systems/swse/templates/actor/parts/attack/single-attack.hbs',
        'systems/swse/templates/actor/parts/attack/weapon-block.hbs',
        'systems/swse/templates/item/parts/levels.hbs',
        'systems/swse/templates/item/parts/providedItem.hbs',
        'systems/swse/templates/item/parts/providedItems.hbs',
        'systems/swse/templates/item/parts/summary.hbs',
        'systems/swse/templates/item/parts/prerequisites.hbs',
        'systems/swse/templates/item/parts/prerequisite.hbs',
        'systems/swse/templates/item/parts/ammunition.hbs',
        'systems/swse/templates/change/change-list.hbs',
        'systems/swse/templates/change/change.hbs',
        'systems/swse/templates/actor/vehicle/vehicle-template.hbs',
        'systems/swse/templates/actor/vehicle/vehicle-crew.hbs',
        'systems/swse/templates/credits/credit-chip.hbs',
        'systems/swse/templates/settings/setting.hbs',
        'systems/swse/templates/actor/parts/attack/attack-chat-card.hbs',
        'systems/swse/templates/actor/parts/attack/attack-chat-card-individual-attack.hbs',
        'systems/swse/templates/actor/parts/attack/attack-dialogue.hbs',
        'systems/swse/templates/actor/parts/attack/attack-dialogue-single-attack.hbs',
        'systems/swse/templates/roll/roll.hbs',
        'systems/swse/templates/roll/roll-target.hbs',
        'systems/swse/templates/roll/roll-tooltip.hbs',
        'systems/swse/templates/active-effect/active-effect-list.hbs',
        'systems/swse/templates/common/select.hbs',
        'systems/swse/templates/common/rollable.hbs',
        'systems/swse/templates/actor/parts/armor-block.hbs']);

        //
        // if (!game.server) return;
        //
        // const app = game.server.app;
        //
        // app.get("/my-module/hello", (req, res) => {
        //     res.json({
        //         ok: true,
        //         message: "hello from foundry"
        //     });
        // });
        //
        // app.post("/my-module/data", express.json(), (req, res) => {
        //     console.log(req.body);
        //
        //     res.json({
        //         received: req.body
        //     });
        // });
});

Hooks.once("ready", () => {
    game.socket.on("module.my-module", async (payload) => {
        console.log("Received:", payload);

        if (payload.action === "createActor") {
            await Actor.create({
                name: payload.name,
                type: "character"
            });
        }
    });
});


function deleteActorsByName(name){
    game.actors.filter(actor => actor.name === name).forEach(actor => actor.delete())
}

function getHitOptionHTML(target, attack, tokenId) {
    let hit = target.defense.reflex.total <= attack;

    return `<h4>Target: ${target.name} (Reflex Defense: ${target.defense.reflex.total})</h4>
<div class="flex flex-col" data-type="target" data-target="${tokenId}">
    <div>
        <label>Hit: <input data-attribute="target-hit" type="checkbox" ${hit ? "checked" : ""}></label>
    </div>
    <div class="panel">
        <label>Damage Resistance</label>
        <div class="flex flex-row" >
            <label>Additional:<input data-attribute="additional-damage-resistance" type="number"></label> 
            <label>Bypass:<input data-attribute="bypass-damage-resistance" type="checkbox"></label>
        </div>
    </div>
    
    <div class="panel">
        <label>Shield Rating</label>
        <div class="flex flex-row" >
            <label>Additional:<input data-attribute="additional-shield-rating" type="number"></label>
            <label>Bypass:<input data-attribute="bypass-shields" type="checkbox"></label>
        </div>
    </div>
    
    <div class="panel">
        <label>Affect Condition</label>
        <div class="flex flex-row" >
            <input data-attribute="bypass-damage-threshold" type="checkbox" checked>
        </div>
    </div>
</div>`;
}


async function selectTargetList(originallyTargeted, currentlyTargeted) {
    if (!(originallyTargeted.length > 0 && currentlyTargeted.length > 0)) {
        return originallyTargeted.length > 0 ? originallyTargeted : currentlyTargeted;
    }
    const sortedOriginal = originallyTargeted.map(a=> a.name).sort();
    const sortedCurrent = currentlyTargeted.map(a=> a.name).sort();
    if(sortedOriginal.every((val, index) => val === sortedCurrent[index])){
        return originallyTargeted;
    }
    let response = await openTargetListResolutionDialog(sortedOriginal, sortedCurrent)

    return response === "Original" ? originallyTargeted : currentlyTargeted;
}

async function openTargetListResolutionDialog(sortedOriginal,sortedCurrent) {
    return new Promise((resolve) => {
        new Dialog({
            title: "Target Selection",
            content: `<p>Do you want to attack the originally selected targets or the current targets?</p>
<div class="flex flex-row">
<div><ul><li>`+ sortedOriginal.join("</li><li>")+`</li></ul></div>
<div><ul><li>`+ sortedCurrent.join("</li><li>")+`</li></ul></div>
</div>`,
            buttons: {
                original: {
                    label: "Original",
                    callback: () => resolve("Original")
                },
                current: {
                    label: "Current",
                    callback: () => resolve("Current")
                }
            },
            default: "original",
            close: () => resolve("Original") // Optional: handle dialog close without button press
        }).render(true);
    });
}

// v14test71: the card damage buttons (Damage / Half / Double / Heal)
// now resolve the chat message they were rendered from and FAIL
// VISIBLY when anything about the card cannot be resolved. Through
// v14test70 every failure here was silent: an unparseable
// data-attack-summary made attackSummaries.map throw inside the async
// handler (an unhandled rejection, console-only), and a target that
// could not be found was skipped with a bare continue -- so in the
// v14test70 live prove a sidebar Damage click could do nothing at all
// with no signal to the user. The damage maths is unchanged.
const applyAttack = async (event) => {
    let element = $(event.currentTarget);
    let type = element.data("type")

    try {
        // The message this button was rendered from. If the card's
        // message id is known but the message is no longer in the
        // collection (a stale card), say so instead of applying damage
        // from a card that no longer exists.
        const messageElement = typeof element.closest === "function" ? element.closest("[data-message-id]") : null;
        const messageId = messageElement?.data?.("messageId") ?? messageElement?.dataset?.messageId ?? null;
        if (messageId && !game.messages?.get(messageId)) {
            ui.notifications.error(`SWSE: this attack card's chat message (${messageId}) no longer exists, so its damage cannot be applied. Re-roll the attack.`);
            return;
        }

        // jQuery .data() returns the parsed array when the attribute
        // holds JSON, but the raw string when it does not parse; the
        // old code called .map on whatever came back. Accept an array
        // directly, parse a string, and treat anything else as a
        // broken card -- visibly.
        const rawSummaries = element.data("attackSummary");
        let attackSummaries = rawSummaries;
        if (typeof rawSummaries === "string") {
            try {
                attackSummaries = JSON.parse(rawSummaries);
            } catch (e) {
                attackSummaries = null;
            }
        }
        if (!Array.isArray(attackSummaries)) {
            ui.notifications.error("SWSE: this attack card carries no readable target data, so its damage cannot be applied. Re-roll the attack.");
            return;
        }

        let actorUUIDs = attackSummaries.map(a=>a.uuid);
        let targetActors = game.actors.filter(actor => actorUUIDs.includes(actor.uuid)).reduce((actorMap, actor) => {actorMap[actor.uuid] = actor; return actorMap}, {})

        canvas.tokens.placeables
            .filter(token => actorUUIDs.includes(token.actor?.uuid))
            .map(token => token.actor)
            .reduce((actorMap, actor) => {actorMap[actor.uuid] = actor; return actorMap}, targetActors)

        let applied = 0;
        let skipped = 0;
        for (const attackSummary of attackSummaries) {
            const targetActor = targetActors[attackSummary.uuid]

            if (!targetActor) { skipped++; continue; }
            applied++;
            if (type === "heal") {
                await targetActor.applyHealing({heal: attackSummary.damage})
            } else {
                await targetActor.applyDamage({
                    // v14test21: honor the card buttons. Half halves once
                    // (including an area Half Damage result); Double doubles
                    // the rolled amount before shields/DR.
                    damage: type === "double" ? attackSummary.damage * 2 : attackSummary.damage,
                    affectDamageThreshold: true,
                    damageType: attackSummary.damageType,
                    isLightsaber: attackSummary.isLightsaber === true,
                    skipShields: false,
                    skipDamageReduction: false,
                    halfDamage: type === "half" || (type !== "double" && attackSummary.result === "Half Damage")
                })
            }
        }
        if (skipped > 0) {
            ui.notifications.warn(`SWSE: ${skipped} target(s) on this attack card could not be found, so no damage was applied to them.`);
        }
        if (applied === 0 && attackSummaries.length > 0) {
            ui.notifications.warn("SWSE: none of this attack card's targets could be found, so nothing was applied.");
        }
    } catch (err) {
        console.error("SWSE: failed to apply attack card damage", err);
        ui.notifications.error("SWSE: applying this attack card's damage failed. See the console for details.");
    }
}

Hooks.on('renderChatMessageHTML', async (message, html) => {
    if (typeof message.flags?.swse?.context === 'undefined') {
        return true;
    }

    if(message.flags.swse.context.type === "attack-roll"){
        $(html).find('[data-action="apply-attack"]').click(applyAttack.bind(this));
    }
    if(message.flags.swse.context.type === "damage-result"){
        await resolveDamageResultMessage(message);
    }

    return true;
})

// v14test71: damage-result resolution is exactly-once per message and
// delete-safe. Through v14test70 the resolution AND the unawaited
// message.delete() ran inside renderChatMessageHTML, which Foundry
// fires once per chat app that renders the message -- in v14 the
// sidebar ChatLog and a popped-out Chat Log are separate apps, so with
// a popout open (exactly the v14test70 live-prove setup) every
// damage-result message was resolved and deleted once per render. The
// redundant delete targets a message the server has already removed
// and is rejected with "ChatMessage '<id>' does not exist!" -- and
// because every Damage click mints a NEW damage-result message, each
// click produced that error with a fresh message id (four clicks, four
// different ids in the prove), while the actor-side dedup state is
// written asynchronously, so the duplicate resolutions also raced.
// The claim below is taken synchronously, before any await, so
// concurrent renders of the same message cannot both enter; the
// delete re-checks that the message still exists in the collection
// and is awaited, with a redundant delete treated as already handled.
const damageResultResolutionsInFlight = new Set();

async function resolveDamageResultMessage(message) {
    if (!message?.id || damageResultResolutionsInFlight.has(message.id)) {
        return false;
    }
    damageResultResolutionsInFlight.add(message.id);
    try {
        let activeGM = game.users.activeGM
        if(activeGM && game.user.id === activeGM.id){
            /**
             * SWSEActor
             */
            let targetActor = game.actors.find(a => a.uuid === message.flags.swse.context.damageTarget)
            if(!targetActor){
                targetActor = game.actors.get(message.flags.swse.context.damageTarget)
            }

            if(!targetActor){
                targetActor = canvas.tokens?.placeables?.find(token => message.flags.swse.context.damageTarget === token.actor?.uuid)?.actor
            }

            // v14test20: delete only a result that actually resolved (or
            // was already resolved). A missing target -- e.g. a token on
            // another scene -- or an invalid amount stays queued.
            if (targetActor && await targetActor.resolveDamage(message.flags.swse.context.damage, message.timestamp, message.id)) {
                // v14test71: delete only a message that is still in
                // the collection, await the delete, and treat a
                // "does not exist" rejection as the duplicate-render
                // race already handled -- never an error banner.
                if (game.messages.has(message.id)) {
                    try {
                        await message.delete();
                    } catch (err) {
                        if (!String(err?.message ?? err).includes("does not exist")) throw err;
                        console.warn(`SWSE: damage-result message ${message.id} was already removed by another render; nothing further to do.`);
                    }
                }
                return true;
            }
        }
        return false;
    } finally {
        damageResultResolutionsInFlight.delete(message.id);
    }
}

Hooks.on("ready", async function () {


    let startTime = new Date();
    game.generated = {};
    game.generated.species = {}
    game.generated.species.replicaDroidChoices = []
    game.generated.weapon = {}
    game.generated.weapon.exoticWeapons = [];
    game.generated.weapon.exoticMeleeWeapons = [];
    game.generated.weapon.exoticRangedWeapons = [];

    game.generated.species.replicaDroidChoices = new Promise(async resolve => {
        const replicaDroidChoices = [];
        for (const pack of game.packs.filter(p => p.metadata.name.toLowerCase().includes("species"))) {
            let indices = await pack.getIndex()
            for (const index of indices.filter(i => i.type === "species")) {
                const entity = await pack.getDocument(index._id)
                if (entity.changes?.filter(c => c.key === "isDroid" && (c.value === "true" || c.value === true)).length > 0) continue;

                let attributes = [];
                for (const change of entity.changes || []) {
                    attributes.push({key: change.key, value: change.value});
                }
                replicaDroidChoices.push({name: entity.name, attributes: attributes});
            }
        }
        resolve(replicaDroidChoices)
    }).then(result => game.generated.species.replicaDroidChoices = result);

    new Promise(async resolve => {
        game.packs.forEach(pack => {
            pack.getIndex().then(index => {
                index.filter(i => i.type === "weapon" || i.type === "template")
                    .forEach(i => pack.getDocument(i._id)
                    .then(entity => {
                        ///list all exotic weapons
                        if (entity.type === 'weapon') {
                            let subTypeKey = entity._source.system.subtype.toLowerCase();
                            if (subTypeKey.includes('exotic')) {
                                game.generated.weapon.exoticWeapons.push(entity.name);
                                if(subTypeKey.includes('melee')){
                                    game.generated.weapon.exoticMeleeWeapons.push(entity.name);
                                } else {
                                    game.generated.weapon.exoticRangedWeapons.push(entity.name);
                                }
                            } else {
                                let exoticWeaponTypes = getInheritableAttribute({
                                    entity,
                                    attributeKey: "exoticWeapon",
                                    reduce: "VALUES"
                                })
                                game.generated.weapon.exoticWeapons.push(...exoticWeaponTypes);
                            }
                        } else if (entity.type === 'template') {
                            let exoticWeaponTypes = getInheritableAttribute({
                                entity,
                                attributeKey: "exoticWeapon",
                                reduce: "VALUES"
                            })
                            game.generated.weapon.exoticWeapons.push(...exoticWeaponTypes);
                        }
                    }))
            });
        });
    })

    rebuildAutoItemMapping();


    console.log("TOTAL TIME FOR GENERATED FIELDS " + (new Date().getMilliseconds() - startTime.getMilliseconds()) + "ms");
});




if (!Map.prototype.computeIfAbsent) {
    Map.prototype.computeIfAbsent = function (key, mappingFunction) {
        if (!this.has(key)) {
            this.set(key, mappingFunction.call(key))
        }
        return this.get(key);
    };
}

Array.prototype.distinct = function () {
    return this.filter((value, index, self) => {
        if ("object" === typeof value) {
            let keys = Object.keys(value);
            let foundIndex = self.findIndex((val, i, s) => {
                if (Object.keys(val).length !== keys.length) {
                    return false
                }

                for (let key of keys) {
                    if (value[key] !== val[key]) {
                        return false;
                    }
                }
                return true;
            });
            return foundIndex === index
        } else {
            return self.indexOf(value) === index
        }
    })
}

function getHumanReadable(prerequisite) {
    if (prerequisite.type.toLowerCase() === "range") {
        return "Requires " + prerequisite.requirement + " range.";
    }

    return prerequisite.type + " " + prerequisite.requirement;
}

function getTitle(term) {
    if(!term.options.prerequisites || term.options.prerequisites.length === 0){
        return "";
    }

    let titles = []
    for (const prerequisite of term.options.prerequisites) {
        titles.push(getHumanReadable(prerequisite));
    }

    return ` title="${titles.join(", ")}" `;
}

if(Roll.prototype.formattedFormula === undefined){
    Object.defineProperty(Roll.prototype, 'formattedFormula', {
        get: function () {
            const renderedExpressions = [];
            for (const term of this.terms) {
                const classes = [];
                const title = getTitle(term);
                const flavor = term.options.flavor ? ` [${term.options.flavor}]` : "";
                if(term.options.prerequisites && term.options.prerequisites.length > 0){
                    classes.push("conditional-term");
                }


                    const asterix = term.options.prerequisites && term.options.prerequisites.length > 0 ? "*" : "";
                    renderedExpressions.push(`<span class="${classes.join(" ")}"${title}>${term.expression}${flavor}${asterix}</span>`);

            }

            return renderedExpressions.join("");
        }
    })
}

//TODO reference for formatting of formulas, delete when done
//    get renderFormulaHTML(){
//         let response = "";
//         for(let term of this.roll.terms){
//             let expression1 = term.expression;
//             let expression = `<span>${expression1}</span>`;
//             if(term.options.flavor){
//                 expression = `<span title="${term.options.flavor}">${expression1}</span>`
//             }
//             response += expression;
//         }
//         return response
//     }
//     get renderWeaponBlockFormulaHTML(){
//         let response = "";
//         for(let term of this.roll.terms){
//             let expression1 = term.expression;
//             let expression = `<span>${expression1}</span>`;
//             if(term.options.flavor){
//                 expression = `<span title="${term.options.flavor}">${expression1}</span>`
//             }
//             if(term instanceof foundry.dice.terms.Die){
//                 for(const additionalTerm of this.additionalTerms){
//                     expression += `<span>/</span><span>${additionalTerm.expression}</span>`
//                 }
//             }
//             response += expression;
//         }
//         return response
//     }

/**
 * Convert a string to Title Case where the first letter of each word is capitalized
 * @memberof String.prototype
 * @returns {string}
 */
// String.prototype.titleCase = function () {
//     if (!this.length) return this;
//     return this.toLowerCase().split(' ').reduce((parts, word) => {
//         if (!word) return parts;
//         const title = word.replace(word[0], word[0].toUpperCase());
//         parts.push(title);
//         return parts;
//     }, []).join(' ').split('(').reduce((parts, word) => {
//         if (!word) return parts;
//         const title = word.replace(word[0], word[0].toUpperCase());
//         parts.push(title);
//         return parts;
//     }, []).join('(');
// };


Hooks.on("hotbarDrop", async (bar, data, slot) => {

    let type = data.type.toLowerCase();
    if (type === "skill" || type === "ability") {
        await createVariableMacro(data, slot);
        return false;

    }
    // v14test70 (T20, Matt ruling 2026-12-18): dragged-item hotbar macros
    // are REMOVED. They did nothing (the generated command embedded
    // provider:"undefined" and called an empty rollItem). Item drops on
    // the hotbar now fall through to Foundry's default handling.
    if (type === "attack") {
        await createAttackMacro(data, slot);
        return false;

    } if(type === "activeeffect"){
        await createEffectToggleMacro(data, slot);
        return false;
    }
    return true;
});


async function createVariableMacro(data, slot) {
    let actorId = data.actorId;
    const actor = getActorFromId(actorId);
    if (!actor) return;

    const command = `game.swse.rollVariable("${actorId}", "${data.variable}");`;
    const name = `${actor.name}: ${data.label}`
    let macro = game.macros._source.find((m) => m.name === name && m.command === command);
    if (!macro) {
        macro = await Macro.create(
            {
                name: name,
                type: "script",
                img: "systems/swse/icon/skill/default.png",
                command: command,
                flags: {"swse.skillMacro": true},
            },
            {displaySheet: false}
        );
    }

    await game.user.assignHotbarMacro(macro, slot);
}

function getNumericArray(start, end) {
    let array = [];
    for (let i = start; i <= end; i++) {
        array.push(i);
    }
    return array;
}

function getAvailableMacroSlot() {
    const user = game.users.get(game.userId)
    const hotbar = Object.entries(user.hotbar).filter(i => !!game.macros.get(i[1])).map(i => toNumber(i[0]))
    return getNumericArray(1, 50).find(i => !hotbar.includes(i))
}

/**
 * Creates an attack macro for the given data and assigns it to a specified hotbar slot.
 *
 * @param {Object} data - The data required to create the attack macro.
 * @param {string} data.actorId - The ID of the actor associated with the macro. deprecated -> use actorUUID
 * @param {string} data.actorUUID - The UUID of the actor associated with the macro.
 * @param {Array} data.attackKeys - A list of keys representing the available attacks.
 * @param {Array} data.attacks - A list of attacks associated with the actor.
 * @param {Object} data.changes - Any changes or modifications relevant to the macro creation.
 * @param {string} [data.macroName] - Optional custom name for the macro. Defaults to a combination of the actor's name and the label.
 * @param {string} data.actorName - The name of the actor to be displayed in the macro name.
 * @param {string} data.label - A label or descriptor for the macro name.
 * @param {string} [data.img] - Optional image to use for the macro. Defaults to the system's default image.
 * @param {number} [slot=getAvailableMacroSlot()] - The hotbar slot where the macro will be assigned. Defaults to the first available slot.
 * @return {Promise<void>} Resolves when the macro is created and assigned successfully, or if the macro already exists.
 */
export async function createAttackMacro(data, slot = getAvailableMacroSlot()) {
    let context = {
        actorId: data.actorId,
        actorUUID: data.actorUUID,
        attackKeys: data.attackKeys,
        attacks: data.attacks,
        changes: data.changes,
    };
    const command = `game.swse.makeAttack(${JSON.stringify(context)});`;
    const name = data.macroName ? data.macroName : `${data.actorName}: ${(data.label)}`
    if (game.macros.find((m) => m.name === name && m.command === command)) {
        return;
    }
    let macro = await Macro.create(
        {
            name: name,
            type: "script",
            img: data.img || "systems/swse/icon/skill/default.png", //should refer constant
            command: command,
            flags: {"swse.itemMacro": true},
        },
        {displaySheet: false}
    );
    await game.user.assignHotbarMacro(macro, slot);
}

export async function createEffectToggleMacro(data, slot) {
    let actorId = data.actorId;

    const actor = getActorFromId(actorId);
    if (!actor) return;

    if (!slot) {
        slot = getAvailableMacroSlot();
    }

    let img = "systems/swse/icon/skill/default.png";

    const effect = actor.applicableEffects().find(e =>e.id === data.effectId)

    if (effect.img) {
        img = effect.img;
    }
    if (data.img) {
        img = data.img;
    }


    const command = `game.swse.toggleActiveEffect("${data.actorId}", "${data.effectId}");`;
    const name =  effect.parent instanceof SWSEItem ? `${actor.name}: ${effect.parent.name}: ${effect.name}` : `${actor.name}: ${effect.name}`
    let macro = game.macros.find((m) => m.name === name && m.command === command);
    if (!macro) {
        macro = await Macro.create(
            {
                name: name,
                type: "script",
                img: img,
                command: command,
                flags: {"swse.effectToggle": true},
            },
            {displaySheet: false}
        );
    }

    await game.user.assignHotbarMacro(macro, slot);
}

function toggleActiveEffect(actorId, effectId){
    game.actors.get(actorId)?.toggleStatusEffect(effectId)
}


function rollItem(actorId, itemIds) {
    const actor = getActorFromId(actorId);
    if (!actor) {
        const msg = `${actorId} not found`;
        console.warn(msg);
        return ui.notifications.error(msg);
    }
    return actor.rollOwnedItem(itemIds);
}

function rollAttack(actorId, itemIds) {
    const actor = getActorFromId(actorId);
    if (!actor) {
        const msg = `${actorId} not found`;
        console.warn(msg);
        return ui.notifications.error(msg);
    }
    return actor.attack.makeAttack({type: (itemIds.length === 1 ? "singleAttack" : "fullAttack"), items: itemIds});
}

async function rollVariable(actorId, variable) {
    const actor = getActorFromId(actorId);
    if (!actor) {
        const msg = `${actorId} not found`;
        console.warn(msg);
        return ui.notifications.error(msg);
    }

    let rollStr = actor.resolvedVariables.get(variable);
    let label = actor.resolvedLabels.get(variable);
    let notes = actor.resolvedNotes.get(variable) || [];
    let flavor = label ? `${actor.name} rolls for ${label}!` : '';

    if (variable.startsWith('@Initiative') && game.combat) {
        await actor.rollInitiative({
            createCombatants: false,
            rerollInitiative: true
        })
    } else {
        let roll = new Roll(rollStr);
        await roll.roll()

        let content = buildRollContent(rollStr, roll, notes);


        let speaker = ChatMessage.getSpeaker();
        let messageData = {
            user: game.user.id,
            speaker,
            flavor,
            style: CONST.CHAT_MESSAGE_STYLES?.OTHER ?? 0,
            content,
            sound: CONFIG.sounds.dice,
            roll
        }

        let cls = getDocumentClass("ChatMessage");
        let msg = new cls(messageData);
        cls.create(msg);
    }
}

Hooks.on('renderChatMessageHTML', (chatItem, html) => {
    $(html).find(".toggle-hide").on("click", (ev) => {
        let nodes = $(ev.currentTarget)[0].parentElement.childNodes;
        for (let node of nodes) {
            if (node?.classList?.contains("hideable")) {
                console.log(node);
                if (node.classList.contains("hide")) {
                    node.classList.remove("hide");
                } else {
                    node.classList.add("hide");
                }
            }
        }
    });
//add things you want to like to chat messages here
});