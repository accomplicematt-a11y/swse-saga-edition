import SystemDataModel from "./abstract.mjs";
import CommonActorData from "./commondata.mjs";

import {AbilityFields, AbilityFunctions} from "./templates/abilities.mjs";
import {DefenseFields, DefenseFunctions} from "./templates/defenses.mjs";
import {DetailFunctions, DetailFields} from "./templates/details.mjs";
import {HealthFunctions} from "./templates/health.mjs";
import {ShieldFunctions} from "./templates/shields.mjs";
import {SkillFunctions, SkillFields} from "./templates/skills.mjs";
import {TraitsFields, TraitsFunctions} from "./templates/traits.mjs";
import {CREW_QUALITIES} from "../../common/constants.mjs";
import {migrateChangeTypes} from "../../common/change-types.mjs";

const fields = foundry.data.fields;
const vehicleFunctionClasses = [
    AbilityFunctions,
    DefenseFunctions,
    DetailFunctions,
    HealthFunctions,
    ShieldFunctions,
    SkillFunctions,
    TraitsFunctions,
];

export class VehicleDataModel extends SystemDataModel.mixin(...vehicleFunctionClasses) {
    static _systemType = "vehicle";

    static migrateData(source) {
        migrateChangeTypes(source.changes);
        source.details ??= {};
        source.vehicle ??= {};

        // v14test29: schema home is vehicle.crewQuality (all 786 pack
        // vehicles store a valid string there, top-level {}). The sheet
        // once wrote undeclared top-level crewQuality.quality, stripped on
        // submit; salvage only a valid legacy value, else keep pack data.
        const legacyQuality = typeof source.crewQuality === "string" ? source.crewQuality
            : source.crewQuality?.quality ?? source.crewQuality?.quantity;
        if (CREW_QUALITIES.includes(legacyQuality)) source.vehicle.crewQuality = legacyQuality;
        delete source.crewQuality;

        // v14test2: pack data (786 vehicles) stores CL as cl:{value:int} and
        // leaves details.cl empty, so cl.value is canonical for vehicles.
        // Accept legacy scalar cl / details.cl without losing a set value.
        const clNumber = v => {
            const n = parseInt(String(v ?? "").replace(/,/g, ""), 10);
            return Number.isFinite(n) ? n : 0;
        };
        if (typeof source.cl !== "object" || source.cl === null) {
            source.cl = {value: clNumber(source.cl)};
        }
        if (!source.cl.value && source.details.cl) {
            source.cl.value = clNumber(source.details.cl);
        }
        source.cl.value = clNumber(source.cl.value);

        // Notes editor used undeclared system.description; declared home is details.
        if (!source.details.description && source.description) {
            source.details.description = source.description;
        }

        // Sheet/base-type code once wrote vehicle.cargoCapacity.*; pack data
        // stores vehicle.cargo.capacity and vehicle.consumables.
        const legacyCargo = source.vehicle.cargoCapacity;
        if (legacyCargo && typeof legacyCargo === "object") {
            source.vehicle.cargo ??= {};
            if (source.vehicle.cargo.capacity == null && legacyCargo.capacity != null) {
                source.vehicle.cargo.capacity = Number(String(legacyCargo.capacity).replace(/,/g, ""));
            }
            if (source.vehicle.cargo.value == null && legacyCargo.value != null) {
                source.vehicle.cargo.value = Number(String(legacyCargo.value).replace(/,/g, ""));
            }
            if (!source.vehicle.consumables && legacyCargo.consumables) {
                source.vehicle.consumables = legacyCargo.consumables;
            }
            delete source.vehicle.cargoCapacity;
        }

        return super.migrateData(source);
    }

    static defineSchema() {
        return {
            ...CommonActorData.commonData,
            // v14test28: crew station cover selects and the astromech
            // checkbox wrote undeclared fields, stripped on every submit.
            crewCover: new fields.ObjectField({initial: {}}),
            hasAstromech: new fields.BooleanField({initial: false}),
            defense: new fields.SchemaField({
                ...DefenseFields.npc,
            }),
            skills: new fields.SchemaField({
                ...SkillFields.vehicle, // v14test23: SkillFields has no npc getter
            }),
            details: new fields.SchemaField({
                ...DetailFields.npc,
            }),
            ...TraitsFields.npc,
            subType: new fields.StringField({
                initial: "",
                label: "Vehicle Type",
            }),
            captain: new fields.StringField({
                initial: "",
                label: "Captain",
            }),
            vehicle: new fields.SchemaField({
                cover: new fields.StringField({
                }),
                passengers: new fields.StringField({
                    required: false,
                }),
                crewQuality: new fields.StringField({
                    required: true,
                    choices: CREW_QUALITIES,
                    initial: "Normal",
                    blank: false,
                    label: "Crew Quality",
                    hint: "The quality of the crew of this vehicle",
                }),
                consumables: new fields.StringField({
                    required: false,
                }),
                cargo: new fields.SchemaField({
                    value: new fields.NumberField({
                        nullable: true,
                        initial: null,
                    }),
                    capacity: new fields.NumberField({
                    })
                }),
                cost: new fields.StringField({
                    initial: "",
                    label: "Cost",
                }),
                emplacementPoints: new fields.NumberField({
                    nullable: true,
                    initial: null,
                    label: "Emplacement Points",
                }),
                fightingSpace: new fields.SchemaField({
                    characterScale: new fields.StringField({initial: ""}),
                    starshipScale: new fields.StringField({initial: ""}),
                }),
                speed: new fields.SchemaField({
                    starshipScale: new fields.NumberField({
                    }),
                    characterScale: new fields.NumberField({
                    }),
                    maximumVelocity: new fields.NumberField({
                    })
                }),
                crew: new fields.NumberField({
                    initial: 0
                })
            })
            ///attacks: new fields.ArrayField({}),
        };
    }

    /**
     * @override
     * This is the final place to manipulate a document's data in a way that is generally
     * accessible within the foundry API. Derived data is the place to calculate modifiers,
     * encumbrance, and all of the other pieces of information you want available.
     *
     * If you have a system data model, you can run type-specific logic here. Keep in mind
     * that you're operating within the system object, so you'll need to call this.parent to
     * access the actual document properties, e.g. this.parent.items to access the items
     * collection.
     */
    prepareDerivedData() {
        this.parent.cache?.invalidateAll();

        //Traits - currently needs to be first for grabbing class level resolved data.
        this._prepareCharacterTraitsDerivedData();

        //Abilities
        this._prepareAbilityDerivedData();
        // v14test21: vehicle HP is stored data, not class-derived, so the
        // character health preparer stays off.
        this._prepareShieldsDerivedData();
        // v14test27: existing Fortitude/Reflex calculations only (no Will,
        // no damage threshold); see _prepareVehicleDefenseDerivedData.
        this._prepareVehicleDefenseDerivedData();
    }
}
