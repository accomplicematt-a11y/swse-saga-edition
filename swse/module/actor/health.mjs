import {getInheritableAttribute} from "../attribute-helper.mjs";
import SWSEActor from "./actor.mjs";
/**
 *
 * @param {SWSEActor|null} actor
 * @returns {{value: number, max: number}}
 */
export function resolveShield(actor) {
    if (!actor?.system?.shields) {
        // v14test26: computers have no shields; a token bar read must
        // not throw or invent a rating.
        return {max: 0, value: 0, active: false, failureChance: 0};
    }
    let shields = actor.system.shields
    const shieldOverride = actor.system.overrides?.shields ?? shields.override;
    shields.max = shieldOverride;
    if(shieldOverride == null){
        // v14test70 (T12, Matt ruling 2026-12-18): ONLY ONE shield at a
        // time — per-source totals, strongest single source counts;
        // mirrors _prepareShieldsDerivedData in shields.mjs.
        let shieldRating = 0;
        const shieldRatingPerSource = {};
        for (const attr of getInheritableAttribute({
            entity: actor,
            attributeKey: 'shieldRating',
        }) || []) {
            const v = Number(attr.value);
            if (!Number.isFinite(v)) {
                continue;
            }
            const src = attr.source ?? "";
            shieldRatingPerSource[src] = (shieldRatingPerSource[src] ?? 0) + v;
        }
        for (const total of Object.values(shieldRatingPerSource)) {
            shieldRating = Math.max(shieldRating, total);
        }

        let advancedShieldRating = getInheritableAttribute({
            entity: actor,
            attributeKey: 'advancedShieldRating',
            reduce: "MAX"
        })
//TODO make sure the 0 state doesn't activate if a users shields are dropped to 0
        if (advancedShieldRating > 0) {
            if (shieldRating === 0) {
                shieldRating = advancedShieldRating * 2 + 10
            } else {
                shieldRating = shieldRating + advancedShieldRating;
            }
        }
        shields.max = shieldRating;
    }

    let value = Array.isArray(shields?.value) ? shields?.value[0] : shields?.value || 0;
    let failureChance = getInheritableAttribute({
        entity: actor,
        attributeKey: 'shieldFailureChance',
        reduce: "MAX"
    });
    let active = !!actor.effects?.find(effect => effect.statuses && effect.statuses.has('shield') && effect.disabled === false);
    shields.value = value;
    shields.failureChance = failureChance;
    shields.active = active;
    return shields;
}

/**
 *
 * @param actor {SWSEActor}
 * @param ignoreCon
 * @return {*|number}
 */
function resolveAttributeMod(actor, ignoreCon) {
    if (ignoreCon) {
        return 0;
    }
    return Math.max(actor.attributes.con.mod, 0);
}