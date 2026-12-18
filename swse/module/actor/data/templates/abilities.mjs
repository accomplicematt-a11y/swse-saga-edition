import {getInheritableAttribute} from "../../../attribute-helper.mjs";
import {conditionModifier, getLongKey, resolveValueArray} from "../../../common/util.mjs";

const fields = foundry.data.fields;

export class AbilityFields {
    static migrateData(source) {
        function coerceOldAttributes(attributes) {

            for (let [key, value] of Object.entries(attributes)) {
                if(value.manual === "-"){
                    value.manual = null;
                }
            }
            return attributes;
        }

        if(!source.abilities && source.attributes){
            source.abilities = coerceOldAttributes(source.attributes);
            delete source.attributes;
        }
    }


    static #abilityProperties(ability) {
        return new fields.SchemaField({
            value: new fields.NumberField({
                initial: 10,
                integer: true,
                min: 0,
                label: `${ability} Score`,
            }),
            manual: new fields.NumberField({
                nullable: true,
                initial: null,
                integer: true,
                min: 0,
                label: `${ability} Manual`,
            }),
            base: new fields.NumberField({
                nullable: true,
                initial: 10,
                integer: true,
                min: 0,
                label: `${ability} Base`,
            }),
            customBonus: new fields.NumberField({
                initial: 0,
                integer: true,
                label: `${ability} Custom`,
            }),
            skip: new fields.BooleanField({
                initial: false,
                label: `${ability} Skip`,
            })
        });
    }

    static get physical() {
        return {
            str: this.#abilityProperties("Strength"),
            dex: this.#abilityProperties("Dexterity"),
            con: this.#abilityProperties("Constitution"),
        };
    }

    static get mental() {
        return {
            int: this.#abilityProperties("Intelligence"),
            wis: this.#abilityProperties("Wisdom"),
            cha: this.#abilityProperties("Charisma"),
        };
    }

    static get darkside() {
        return {
            darkside: new fields.SchemaField({
                value: new fields.NumberField({
                    initial: 0,
                    min: 0,
                    integer: true,
                    label: "Darkside Score",
                }),
            }),
        };
    }
}
export class AbilityFunctions {
    _prepareAbilityDerivedData() {
        let actor = this.parent;
        let abilityGenType = this.settings.attributeGeneration;
        if(abilityGenType === "Default"){
            abilityGenType = game.settings.get("swse", "defaultAttributeGenerationType") || "Manual";
        }

        let hide = [];
        if(actor.type === "vehicle"){
            hide = ["cha", "wis"];
        }
        if(actor.isDroid){
            hide = ["con"]
        }

        // Loop through ability scores, and add their modifiers to our sheet output.
        for (let [key, ability] of Object.entries(this.abilities)) {
            if (abilityGenType !== "Manual") {
                let longKey = getLongKey(key);
                if (!longKey) continue;

                let bonuses = getInheritableAttribute({
                    entity: actor,
                    attributeKey: `${longKey}Bonus`,
                    reduce: "VALUES",
                });

                ability.bonus = resolveValueArray(bonuses, actor);
            }

            if(hide.includes(key)){
                ability.skip = true;
            }

            // if there's no base, set value to 10.  is that right?
            ability.value = ability.base === null ? 10 : ability.base + (ability.bonus ?? 0) + ability.customBonus;

            // Calculate the modifier using d20 rules.
            ability.mod = Math.floor(
                (ability.value - 10) / 2
            );

            // Prepare the roll data. v14test61: health has no condition
            // field and nothing ever set one, so ability checks took no
            // condition penalty at any step. Read the real track
            // numerically (OUT is 0, no invented penalty). Only the
            // check total below carries it: ability.mod and @XMOD stay
            // the plain modifier, because skills, attacks and defenses
            // add condition themselves and pack changes read @XMOD as
            // the plain modifier (defense-substitution differences,
            // power counts, skill bonuses).
            let totalModifiers = ability.mod + conditionModifier(actor.condition);
            let label = CONFIG.SWSE.Abilities.abilitiesShort[key];

            ability.label = key.toUpperCase();
            // v14test41: the ability-scores sheet renders attribute.roll
            // in its click-roll data-roll, but nothing ever set it.
            ability.roll = totalModifiers;

            let rollLabel = label + " Modifer";
            actor.setResolvedVariable(
                "@" + key.toUpperCase() + "ROLL",
                "1d20" + (totalModifiers ? " + " : " - ") + totalModifiers,
                rollLabel,
                rollLabel
            );
            actor.setResolvedVariable(
                "@" + key.toUpperCase() + "MOD",
                ability.mod,
                rollLabel,
                rollLabel
            );
            rollLabel = label + " Score";
            actor.setResolvedVariable(
                "@" + key.toUpperCase() + "SCORE",
                ability.value,
                rollLabel,
                rollLabel
            );
        }


        //move this somewhere else.  this is prepped too early
        this.darkside.max = this.abilities.wis.value;
        this.darkside.taint = getInheritableAttribute({
            entity: actor,
            attributeKey: "darksideTaint",
            reduce: "SUM"}
        )
        this.darkside.finalScore = this.darkside.value + this.darkside.taint;

        this.baseAttack = actor.baseAttackBonus;
        this.grapple = actor.grapple;
    }
}
