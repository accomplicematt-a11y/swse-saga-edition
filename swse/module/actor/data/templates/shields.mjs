import {getInheritableAttribute} from "../../../attribute-helper.mjs";

const fields = foundry.data.fields;

export class ShieldFields {
    static get common() {
        return {
            value: new fields.NumberField({
                step: 5,
                integer: true,
                min: 0,
                label: "Current Shield Rating",
            }),
            max: new fields.NumberField({
                nullable: true,
                initial: null,
                step: 5,
                integer: true,
                min: 0,
                label: "Max Shield Rating",
            }),
            override: new fields.NumberField({
                nullable: true,
                initial: null,
                integer: true,
                min: 0,
                label: "Override Max Shield Rating",
            }),
        };
    }
}

export class ShieldFunctions {
    _prepareShieldsDerivedData() {
        let system = this;
        const actor = system.parent;

        // v14test23: sheet writes system.shields.override; older data may
        // use system.overrides.shields. Null means derive, so 0 is valid.
        const shieldOverride = system.overrides?.shields ?? system.shields.override;
        if (shieldOverride == null) {
            //Shield Rating
            // v14test70 (T12, Matt ruling 2026-12-18): ONLY ONE shield at a
            // time ("only one Kenobi"). shieldRating changes are totalled
            // per providing source and only the strongest single source
            // counts; two shield sources never add into one rating.
            let shieldRating = 0;
            const shieldRatingPerSource = {};
            for (const attr of getInheritableAttribute({
                entity: actor,
                attributeKey: "shieldRating",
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

            //Advanced Shield Rating
            let advancedShieldRating = getInheritableAttribute({
                entity: actor,
                attributeKey: "advancedShieldRating",
                reduce: "MAX",
            });
            //Calculate max shields based on the advanced shield rating and the shield rating
            //TODO make sure the 0 state doesn't activate if a users shields are dropped to 0
            if (advancedShieldRating > 0) {
                if (shieldRating === 0) {
                    shieldRating = advancedShieldRating * 2 + 10;
                } else {
                    shieldRating = shieldRating + advancedShieldRating;
                }
            }
            system.shields.max = shieldRating;
        } else {
            system.shields.max = shieldOverride;
        }

        if (system.shields.value > system.shields.max)
            system.shields.value = system.shields.max;

        //Failure Chance
        let failureChance = getInheritableAttribute({
            entity: actor,
            attributeKey: "shieldFailureChance",
            reduce: "MAX",
        });
        system.shields.failureChance = failureChance;

        //Active
        let active = !!actor.effects.find(
            (effect) =>
                effect.statuses.has("shield") && effect.disabled === false
        );
        system.shields.active = active;
    }
}
