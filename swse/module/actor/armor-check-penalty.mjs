import {equippedItems, filterItemsByTypes} from "../common/util.mjs";
import {getInheritableAttribute} from "../attribute-helper.mjs";

/**
 *
 * @param actor {SWSEActor}
 * @returns {number}
 */
export function generateArmorCheckPenalties(actor) {
    let armorProficiencies = getInheritableAttribute({
        entity: actor,
        attributeKey: "armorProficiency",
        reduce: "VALUES"
    });

    let actsAs = getInheritableAttribute({
        entity: actor,
        attributeKey: "actsAs",
        reduce: "VALUES"
    })

    let lightProficiency = armorProficiencies.includes("light");
    let mediumProficiency = armorProficiencies.includes("medium");
    let heavyProficiency = armorProficiencies.includes("heavy");


    mediumProficiency = mediumProficiency && lightProficiency;
    heavyProficiency = heavyProficiency && mediumProficiency;

    let wearingLight = false;
    let wearingMedium = false;
    let wearingHeavy = false;

    /**
     *
     * @type {(string)[]}
     */
    // v14test12: personal energy shields carry a Light/Medium/Heavy Armor
    // subtype, but their armor check penalty is not the worn-suit rule.
    // KOTOR Campaign Guide pp.71-72: the shield's penalty applies while it
    // is activated, regardless of proficiency, and not while inert. No pack
    // item supplies the energyShieldArmorType attribute read below, so the
    // equipped shield items themselves are the source. Same own-changes
    // shield marker as the test11 suit predicate, so a suit with a
    // shield-granting mod (a separate item) still counts as worn armor.
    const equippedArmor = filterItemsByTypes(equippedItems(actor), ["armor"]);
    const isEnergyShield = (candidate) => (candidate.system?.changes ?? []).some((change) => change?.key === "shieldRating"
        || (change?.key === "actsAsForProficiency" && change?.value === "Energy Shield"));
    const armorItems = equippedArmor.filter(a => !isEnergyShield(a)).map(a => a.system.subtype);
    armorItems.push(...actsAs)
    for(let armor of armorItems){
        if('Heavy Armor' === armor){
            wearingHeavy = true;
        }
        if('Medium Armor' === armor){
            wearingMedium = true;
        }
        if('Light Armor' === armor){
            wearingLight = true;
        }
    }

    let energyShieldArmorTypes = getInheritableAttribute({
        entity: actor,
        attributeKey: "energyShieldArmorType",
        reduce: "VALUES"
    })
    // Activation is the shield status effect (same test as shields.mjs,
    // read directly because skills are prepared before shields).
    const shieldActive = !!actor.effects?.find(effect => effect.statuses?.has("shield") && effect.disabled === false);
    if (shieldActive) {
        energyShieldArmorTypes.push(...equippedArmor.filter(isEnergyShield).map(a => a.system.subtype));
    }

    if((wearingHeavy && !heavyProficiency) || energyShieldArmorTypes.includes("Heavy Armor")){
        return -10;
    }

    if((wearingMedium && !mediumProficiency)||energyShieldArmorTypes.includes("Medium Armor")){
        return -5;
    }

    if((wearingLight && !lightProficiency)||energyShieldArmorTypes.includes("Light Armor")){
        return -2;
    }

    return 0;
}