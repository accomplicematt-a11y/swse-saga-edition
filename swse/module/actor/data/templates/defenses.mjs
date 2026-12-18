import {getInheritableAttribute} from "../../../attribute-helper.mjs";
import {damageReductionDisplay, equippedItems, resolveValueArray, toNumber} from "../../../common/util.mjs";

const fields = foundry.data.fields;

export class DefenseFields {
    //data scheme for npcs
    static get npc() {
        return {
            ref: new fields.SchemaField({
                value: new fields.NumberField({
                    initial: 10,
                    integer: true,
                    min: 0,
                    label: `Reflex Defense`,
                }),
            }),
            fort: new fields.SchemaField({
                value: new fields.NumberField({
                    initial: 10,
                    integer: true,
                    min: 0,
                    label: `Fortitude Defense`,
                }),
            }),
            will: new fields.SchemaField({
                value: new fields.NumberField({
                    initial: 10,
                    integer: true,
                    min: 0,
                    label: `Will Defense`,
                }),
            }),
            reff: new fields.SchemaField({
                value: new fields.NumberField({
                    initial: 10,
                    integer: true,
                    min: 0,
                    label: `Reflex flat-footed Defense`,
                }),
            }),
            special: new fields.StringField({
                initial: "",
                label: "Defense Special",
            }),
            dr: new fields.NumberField({
                initial: 0,
                integer: true,
                min: 0,
                label: `Damage Reduction`,
            }),
        };
    }

    static get character() {
        return {
            damageThreshold:  new fields.SchemaField({
                misc: new fields.NumberField({
                    initial: 0,
                    integer: true,
                    label: `Misc Damage Threshold`,
                })
            }),
        }
    }
}
export class DefenseFunctions {
    get armorBonus() {
        let actor = this.parent;
        let armorReflexDefenseBonus = this.armorReflexDefenseBonus || 0;

        if (["vehicle", "npc-vehicle"].includes(actor.type)) {
            // v14test27: a vehicle base type writes armorReflexDefenseBonus
            // as an actor change (actor.mjs applyVehicleAttributes), not as
            // equipped armor, so the equipped-armor getter above can never
            // see it. Use the legacy defense.mjs vehicle read: the SUM of
            // inheritable armorReflexDefenseBonus changes. Characters keep
            // the equipped-armor path unchanged.
            armorReflexDefenseBonus = getInheritableAttribute({
                entity: actor,
                attributeKey: "armorReflexDefenseBonus",
                reduce: "SUM",
                attributeFilter: attr => !attr.modifier
            }) || 0;
            // v14test66: core p.168 Reflex takes armor or the pilot's
            // heroic level, whichever is higher. actor.pilot was never
            // populated (and counted heroic class items, not levels), so
            // vehicles were always armor-only. The authoritative route is
            // the linked "Pilot" actor; crew quality has no heroic level,
            // so no generic crew level is invented -- no, unresolved or
            // non-finite pilot level stays armor-only, never NaN.
            const pilotHeroicLevel = actor.linkedActors?.get?.("Pilot")?.heroicLevel;
            return Number.isFinite(pilotHeroicLevel)
                ? Math.max(pilotHeroicLevel, armorReflexDefenseBonus)
                : armorReflexDefenseBonus;
        } else {
            return this._selectRefBonus(
                actor,
                actor.heroicLevel,
                armorReflexDefenseBonus
            );
        }
    }

    get armorReflexDefenseBonus() {
        let bonuses = equippedItems(this.parent, "armor")
            .map((i) => i.armorReflexDefenseBonus)
            .filter((bonus) => !!bonus);

        if (bonuses.length === 0) {
            return undefined;
        }
        return Math.max(...bonuses);
    }

    resolvedFort(condition) {
        const actor = this.parent;
        let fortitudeDefense = this.defense?.fortitude ?? {};

        /** @type {{value: number, type: string}[]} */
        let bonuses = [];
        bonuses.push({value: 10, type: "Base"});

        //+ heroic level
        let heroicLevel = actor.heroicLevel;
        bonuses.push({value: heroicLevel, type: "Armor"});

        //+ equipment bonus
        let equipmentBonus = this._getEquipmentFortBonus(actor);
        bonuses.push({value: equipmentBonus, type: "Armor"});

        //+ ability modifier
        let ability = actor.isDroid || actor.ignoreCon()?
            CONFIG.SWSE.Defense.defense.fortitude.droidAbility :
            CONFIG.SWSE.Defense.defense.fortitude.ability;
        let abilityBonus = actor.system.abilities[ability].mod;
        bonuses.push({value: abilityBonus, type: "Ability"});

        //+ class bonus
        let classBonus =
            getInheritableAttribute({
                entity: actor,
                attributeKey: "classFortitudeDefenseBonus",
                reduce: "MAX",
            }) || 0;
        bonuses.push({value: classBonus, type: "Class"});

        //+ fortitude defense bonus
        let fortitudeDefenseBonus = getInheritableAttribute({
            entity: actor,
            attributeKey: "fortitudeDefenseBonus",
            reduce: ["SUM", "SUMMARY", "MAPPED"],
            attributeFilter: (attr) => !attr.modifier,
        });
        bonuses.push({value: fortitudeDefenseBonus["SUM"], type: "Miscellaneous"});

        //+ condition modifier
        bonuses.push({value: condition, type: "Condition"});


        //total
        let name = "Fortitude";
        let total = this.overrides.fort ?? resolveValueArray(bonuses, actor);

        actor.setResolvedVariable("@FortDef", total, name, name);
        fortitudeDefense.name = name;
        fortitudeDefense.defenseBlock = true;
        // v14test33: the sheet's override menu wrote undeclared
        // system.defense.<name>.override paths (stripped by the data
        // model) and def.override was never populated, so Remove
        // Override could never appear. Point the menu at the declared
        // system.overrides.* home the readers above already use, and
        // assign override every prepare so a removed override clears.
        // Flat-Footed gets no overrideKey: no reader exists for it, so
        // its dead menu is dropped rather than a reader invented.
        fortitudeDefense.override = this.overrides.fort;
        fortitudeDefense.overrideKey = "system.overrides.fort";

        this.applyBonuses(fortitudeDefense, total, bonuses);
        return fortitudeDefense;
    }

     resolvedWill(condition) {
        const system = this;
        const actor = system.parent;
        const skip = ["vehicle", "npc-vehicle"].includes(actor.type);
        let willDefense = system.defense?.will ?? {};
        let bonuses = [];
        bonuses.push(10); //base

        //+ heroic level
        let heroicLevel = actor.heroicLevel;
        bonuses.push(heroicLevel);

        //+ ability modifier
        let ability = actor.isDroid ?
            CONFIG.SWSE.Defense.defense.will.droidAbility :
            CONFIG.SWSE.Defense.defense.will.ability;
        let abilityBonus = actor.system.abilities[ability]?.mod ?? 0;
        bonuses.push(abilityBonus);
        willDefense.abilityBonus = abilityBonus;

        // v14test55: the -2 implant penalty counted in the Will total
        // but was pushed straight into bonuses, so the misc column and
        // its tooltip never showed it and the breakdown did not add up.
        // Route it through miscBonuses below, total unchanged.
        const implantPenalty = this.implantInterference(actor);
        //+ class bonus
        let classBonus =
            getInheritableAttribute({
                entity: actor,
                attributeKey: "classWillDefenseBonus",
                reduce: "MAX",
            }) || 0;
        bonuses.push(classBonus);
        willDefense.classBonus = classBonus;

        //+ will defense bonus
        let willDefenseBonus = getInheritableAttribute({
            entity: actor,
            attributeKey: "willDefenseBonus",
            reduce: ["SUM", "SUMMARY", "MAPPED"],
            attributeFilter: (attr) => !attr.modifier,
        });

        let otherBonus = willDefenseBonus["SUM"];
        let miscBonusTip = willDefenseBonus["SUMMARY"];
        let miscBonuses = [otherBonus, condition, ...implantPenalty];

        for (let val of getInheritableAttribute({
            entity: actor,
            attributeKey: "applyBonusTo",
            reduce: "VALUES",
        })) {
            if (val.toLowerCase().endsWith(":will")) {
                let toks = val.split(":");
                let attributeKey = toks[0];

                if (attributeKey === "equipmentFortitudeDefenseBonus") {
                    let equipmentFortBonus = this._getEquipmentFortBonus(actor);
                    miscBonuses.push(equipmentFortBonus);
                    miscBonusTip +=
                        "Equipment Fort Bonus: " + equipmentFortBonus;
                } else {
                    let inheritableAttribute = getInheritableAttribute({
                        entity: actor,
                        attributeKey: attributeKey,
                        reduce: ["SUM", "SUMMARY", "MAPPED"],

                        attributeFilter: (attr) => !attr.modifier,
                    });

                    miscBonuses.push(inheritableAttribute["SUM"]);
                    miscBonusTip += inheritableAttribute["SUMMARY"];
                }
            }
        }
        if (implantPenalty.length) miscBonusTip += `Implant Interference: ${implantPenalty[0]};  `;
        miscBonusTip += `Condition: ${condition};  `;
        willDefense.miscBonusTip = miscBonusTip;

        let miscBonus = resolveValueArray(miscBonuses);
        bonuses.push(miscBonus);
        willDefense.miscBonus = miscBonus;

        let armorBonus = resolveValueArray([heroicLevel]);
        willDefense.armorBonus = armorBonus;

        let total = system.overrides.will ?? resolveValueArray(bonuses, actor);
        let name = "Will";
        willDefense.value = total;
        willDefense.total = total;
        actor.setResolvedVariable("@WillDef", total, name, name);
        willDefense.name = name;
        willDefense.skip = skip;
        willDefense.defenseBlock = true;
        willDefense.override = system.overrides.will;
        willDefense.overrideKey = "system.overrides.will";
        return willDefense;
    }

     implantInterference(actor) {
        let disruption = getInheritableAttribute({
            entity: actor,
            attributeKey: "implantDisruption",
            reduce: "OR"
        })
        let training = getInheritableAttribute({
            entity: actor,
            attributeKey: "implantTraining",
            reduce: "OR"
        })

        if(disruption && !training){
            return [-2]
        }

        return [];
    }

    resolvedRef(condition) {
        const system = this;
        const actor = system.parent;
        let reflexDefense = system.defense?.ref ?? {};

        /** @type {{value: number, type: string}[]} */
        let bonuses = [];
        bonuses.push({value: 10, type: "Base"});

        //+ armor/level bonus
        let armorBonus = this.armorBonus;
        bonuses.push({value: armorBonus, type: "Armor"});

        //+ ability modifier
        let ability = actor.isDroid ?
            CONFIG.SWSE.Defense.defense.reflex.droidAbility :
            CONFIG.SWSE.Defense.defense.reflex.ability;
        let abilityBonus = Math.min(
            actor.system.abilities[ability].mod,
            this._getEquipmentMaxDexBonus(actor)
        );
        bonuses.push({value: abilityBonus, type: "Ability"});

        //+ class bonus
        let classBonus =
            getInheritableAttribute({
                entity: actor,
                attributeKey: "classReflexDefenseBonus",
                reduce: "MAX",
            }) || 0;
        bonuses.push({value: classBonus, type: "Class"});

        //+ reflex defense bonus
        let reflexDefenseBonus = getInheritableAttribute({
            entity: actor,
            attributeKey: "reflexDefenseBonus",
            reduce: ["SUM", "SUMMARY", "MAPPED"],
            attributeFilter: (attr) => !attr.modifier,
        });
        let otherBonus = reflexDefenseBonus["SUM"];
        bonuses.push({value: otherBonus, type: "Miscellaneous"});

        let naturalArmorBonus = getInheritableAttribute({
            entity: actor,
            attributeKey: "naturalArmorReflexDefenseBonus",
            reduce: "SUM",
            attributeFilter: (attr) => !attr.modifier,
        });

        let bonusDodgeReflexDefense = getInheritableAttribute({
            entity: actor,
            attributeKey: "bonusDodgeReflexDefense",
            reduce: ["SUM", "SUMMARY", "MAPPED"],
            attributeFilter: (attr) => !attr.modifier,
        });

        if (
            game.settings.get("swse", "enableEncumbranceByWeight") &&
            actor.carriedWeight >= actor.strainCapacity
        ) {
            const negativeAbilityBonus = abilityBonus * -1;
            bonuses.push({value: negativeAbilityBonus, type: "Encumbrance"});
            //miscBonusTip += `Strained Capacity: ${negativeAbilityBonus};  `;
        }
        bonuses.push({value: bonusDodgeReflexDefense["SUM"], type: "Dodge"});
        bonuses.push({value: condition, type: "Condition"});
        bonuses.push({value: naturalArmorBonus, type: "Natural"});

        reflexDefense.defenseModifiers = [
            this._resolveFFRef(
                actor,
                bonuses,
                reflexDefense.defenseModifiers
            ),
        ];

        let total = system.overrides.ref ?? resolveValueArray(bonuses, actor);
        let name = "Reflex";
        reflexDefense.value = total;
        reflexDefense.total = total;
        actor.setResolvedVariable("@RefDef", total, name, name);

        reflexDefense.name = name;
        reflexDefense.skip = false;
        reflexDefense.defenseBlock = true;
        reflexDefense.override = system.overrides.ref;
        reflexDefense.overrideKey = "system.overrides.ref";

        this.applyBonuses(reflexDefense, total, bonuses)

        return reflexDefense;
    }

     applyBonuses(defense, total, bonuses) {
        defense.total = defense.override ? defense.override : total;
        defense.value = defense.total;
        defense.abilityBonus = bonuses.find(b => b.type === "Ability")?.value || 0;
        // v14test49: Fortitude pushes two Armor rows (heroic level, then
        // the equipment bonus) and both count in the total, but find()
        // kept only the first and misc excludes Armor, so the displayed
        // breakdown dropped the equipment bonus. Sum the Armor rows, as
        // the legacy Fortitude column did; Reflex/Flat-Footed push one.
        defense.armorBonus = bonuses.filter(b => b.type === "Armor").reduce((acc, b) => acc + toNumber(b.value), 0);
        defense.classBonus = bonuses.find(b => b.type === "Class")?.value || 0;
        const miscBonus = bonuses.filter(b => !(b.type === "Ability" || b.type === "Armor" || b.type === "Class" || b.type === "Base"));
        defense.miscBonus = miscBonus.reduce((acc, obj) => acc + toNumber(obj.value), 0);
        defense.miscBonusTip = miscBonus.map(b => `${b.type} ${b.value > -1 ? "Bonus" : "Modifier"}: ${b.value}`).join("\n");
    }

    _prepareDefenseDerivedData() {
        let system = this;
        const actor = system.parent;
        system.defense = system.defense ?? {};

        let condition = getInheritableAttribute({
            entity: actor,
            attributeKey: "condition",
            reduce: "FIRST"
        }) || "0"

        condition = condition === "OUT" ?  0 : condition;

        //TODO can we filter attributes by proficiency in the get search so we can get rid of some of the complex armor logic?

        system.defense.fortitude = this.resolvedFort(condition);
        system.defense.will = this.resolvedWill(condition);
        system.defense.reflex = this.resolvedRef(condition);
        system.defense.damageThreshold = this._resolveDt(system);
        system.defense.situationalBonuses = this._getSituationalBonuses(actor);
        // v14test62: most beneficial single DR (core p.158), displayed
        // by the same helper applyDamage uses -- never the change SUM.
        system.defense.damageReduction = damageReductionDisplay(getInheritableAttribute({
            entity: actor,
            attributeKey: "damageReduction",
        }));

        let armors = [];

        for (const armor of actor.itemTypes.armor.filter(
            (item) => item.system.equipped
        )) {
            armors.push(this.generateArmorBlock(actor, armor));
        }
        system.armors = armors;
    }

    // v14test27: vehicles never ran any defense preparer, so the sheet's
    // defenseBlock rows and the share card (name+total) were always empty.
    // Run only the existing Fortitude/Reflex calculations above -- the same
    // split legacy resolveDefenses used for vehicles (no Will), and the
    // upstream quench vehicle test expects a derived Reflex total. No
    // damage threshold is derived: the vehicle schema has no
    // damageThreshold field, _resolveDt would throw on it, and creating one
    // would switch on condition-track damage mechanics that are still
    // flagged unproved. damageReduction is the applied change DR
    // (v14test62); stored defense.dr stays unapplied.
    // The stored NPC ref/fort/will/reff values are left exactly as stored:
    // resolvedRef reuses defense.ref when present, which would alias it to
    // defense.reflex and render/share the Reflex row twice, so the stored
    // object is set aside for the calculation and put back untouched.
    _prepareVehicleDefenseDerivedData() {
        let system = this;
        const actor = system.parent;
        system.defense = system.defense ?? {};

        let condition = getInheritableAttribute({
            entity: actor,
            attributeKey: "condition",
            reduce: "FIRST"
        }) || "0"
        condition = condition === "OUT" ? 0 : condition;

        system.defense.fortitude = this.resolvedFort(condition);
        const storedRef = system.defense.ref;
        delete system.defense.ref;
        system.defense.reflex = this.resolvedRef(condition);
        if (storedRef !== undefined) {
            system.defense.ref = storedRef;
        }
        system.defense.situationalBonuses = this._getSituationalBonuses(actor);
        // v14test62: most beneficial single DR (core p.158), displayed
        // by the same helper applyDamage uses -- never the change SUM.
        system.defense.damageReduction = damageReductionDisplay(getInheritableAttribute({
            entity: actor,
            attributeKey: "damageReduction",
        }));
    }

    _getEquipmentMaxDexBonus(actor) {
        let equipped = actor.itemTypes.armor.filter(
            (item) => item.equipped === "equipped"
        );
        let bonus = 1000;

        // v14test14: KOTOR pp.71-72 Max Dex restriction applies only while shield activated
        const shieldActive = !!actor.effects?.find(effect => effect.statuses?.has("shield") && effect.disabled === false);
        for (let item of equipped) {
            const isEnergyShield = (item.system?.changes ?? []).some(change => change?.key === "shieldRating" || (change?.key === "actsAsForProficiency" && change?.value === "Energy Shield"));
            if (isEnergyShield && !shieldActive) continue;
            let maximumDexterityBonus = item.maximumDexterityBonus;
            if (!isNaN(maximumDexterityBonus)) {
                bonus = Math.min(bonus, maximumDexterityBonus);
            }
        }

        return bonus;
    }

    _getEquipmentFortBonus(actor) {
        let equipped = actor.items.filter((item) => item.system.equipped);
        let bonus = 0;

        for (let item of equipped) {
            if (item.fortitudeDefenseBonus) {
                bonus = Math.max(bonus, item.fortitudeDefenseBonus);
            }
        }

        return bonus;
    }

    _selectRefBonus(actor, heroicLevel, armorBonus) {
        if (!armorBonus) {
            return heroicLevel;
        }

        let proficientWithEquipped = true;

        for (const armor of actor.itemTypes.armor.filter(
            (item) => item.system.equipped
        )) {
            if (!armor._parentIsProficientWithArmor()) {
                proficientWithEquipped = false;
            }
        }

        if (proficientWithEquipped) {
            let improvedArmoredDefense = getInheritableAttribute({
                entity: actor,
                attributeKey: "improvedArmoredDefense",
                reduce: "OR",
            });
            if (improvedArmoredDefense) {
                return Math.max(
                    armorBonus,
                    heroicLevel + Math.floor(armorBonus / 2)
                );
            }

            let armoredDefense = getInheritableAttribute({
                entity: actor,
                attributeKey: "armoredDefense",
                reduce: "OR",
            });
            if (armoredDefense || actor.isFollower) {
                return Math.max(armorBonus, heroicLevel);
            }
        }
        return armorBonus;
    }

    _resolveFFRef(
        actor, bonuses, defenseModifiers
    ) {
        bonuses = JSON.parse(JSON.stringify(bonuses));

        // v14test68: core pp.84,86,145 -- flat-footed loses dodge bonuses
        // with the Dexterity bonus; a penalty row (-1 or lower, the existing
        // Ability convention) is kept. Duration and any manual override
        // are not decided here.
        bonuses = bonuses.filter(b => !(((b.type === "Ability" || b.type === "Dodge") && b.value > -1) || b.type === "Encumbrance"));

        let total = resolveValueArray(bonuses, actor);
        let name = 'Reflex (Flat-Footed)';

        actor.setResolvedVariable("@RefFFDef", total, name, name);

        let ffReflexDefense =  {};
        if(defenseModifiers){
            ffReflexDefense = defenseModifiers['reflex (flat-footed)'] || {};
        }

        this.applyBonuses(ffReflexDefense, total, bonuses)
        ffReflexDefense.name = name;
        ffReflexDefense.skip = false;
        ffReflexDefense.defenseBlock = true;
        return ffReflexDefense
    }

    _resolveDt(system) {
        const actor = system.parent;
        let bonuses = [];
        const damageThreshold = system.defense.damageThreshold;

        bonuses.push(system.defense.fortitude.value);
        bonuses.push(this._getDamageThresholdSizeMod(actor));
        bonuses.push(
            getInheritableAttribute({
                entity: actor,
                attributeKey: "damageThresholdBonus",
                reduce: "SUM",
            })
        );
        bonuses.push(
            ...getInheritableAttribute({
                entity: actor,
                attributeKey: "damageThresholdHardenedMultiplier",
                reduce: "NUMERIC_VALUES",
            }).map((value) => "*" + value)
        );
        bonuses.push(damageThreshold.misc)

        let total = resolveValueArray(bonuses, actor);
        damageThreshold.total = total
        damageThreshold.value = total

        return damageThreshold
    }

    _getDamageThresholdSizeMod(actor) {
        let attributes = actor.getTraitAttributesByKey(
            "damageThresholdSizeModifier"
        );
        let total = [];

        for (let attribute of attributes) {
            total.push(attribute);
        }

        return toNumber(resolveValueArray(total, actor));
    }

    _getSituationalBonuses(actor) {
        let defenseBonuses = getInheritableAttribute({
            entity: actor,
            attributeKey: [
                "fortitudeDefenseBonus",
                "reflexDefenseBonus",
                "willDefenseBonus",
            ],
            attributeFilter: (attr) => !!attr.modifier,
        });

        let situational = [];
        for (let defenseBonus of defenseBonuses) {
            let value = toNumber(defenseBonus.value);
            let defense = defenseBonus.key.replace("DefenseBonus", "");
            situational.push(
                `${(value > -1 ? "+" : "") + value} ${value < 0 ? "penalty" : "bonus"
                } to their ${defense.titleCase()} Defense to resist ${defenseBonus.modifier
                }`
            );
        }

        let immunities = getInheritableAttribute({
            entity: actor,
            attributeKey: "immunity",
        });

        for (let immunity of immunities) {
            situational.push(`Immunity: ${immunity.value}`);
        }

        return situational;
    }

    generateArmorBlock(actor, armor) {
        let attributes = getInheritableAttribute({
            entity: armor,
            attributeKey: "special",
            reduce: "VALUES",


        });
        if (!armor._parentIsProficientWithArmor()) {
            attributes.push("(Not Proficient)");
        }
        const notes = attributes.join(", ");
        return {
            name: armor.name,
            refDefense: armor.armorReflexDefenseBonus,
            fortDefense: armor.fortitudeDefenseBonus,
            maxDex: armor.maximumDexterityBonus,
            notes: notes,
            subtype: armor.armorType,
            notesHTML: notes,
            notesText: notes,
            modes : armor.modes
        };
    }
}
