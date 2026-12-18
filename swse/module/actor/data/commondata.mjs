import {AbilityFields} from "./templates/abilities.mjs";
import {HealthFields} from "./templates/health.mjs";
import {ShieldFields} from "./templates/shields.mjs";
import {DefenseFields} from "./templates/defenses.mjs";

const fields = foundry.data.fields;

export default class CommonActorData {
    static get commonData() {

        return {
            test: new fields.BooleanField({initial: false, label:"this is only true if this was created during testing"}),
            abilities: new fields.SchemaField({
                ...AbilityFields.physical,
                ...AbilityFields.mental,
            }),
            ...AbilityFields.darkside,
            health: new fields.SchemaField({
                ...HealthFields.common,
            }),
            shields: new fields.SchemaField({
                ...ShieldFields.common,
            }),
            toggles: new fields.ObjectField({
                label: "Stored Sheet Toggles",
            }),
            overrides: new fields.ObjectField({
                label: "Stored Sheet Overrides",
            }),
            actorLinks: new fields.ArrayField(new fields.SchemaField({
                id: new fields.DocumentIdField(),
                uuid: new fields.StringField({required: true}),
                position: new fields.StringField({initial: "neutral"}),
                slot: new fields.StringField({
                    nullable: true,
                    initial: null}),
            }), {
                label: "Actor Links",
                initial: []
            }),
            changes: new fields.ArrayField(new fields.SchemaField({
                key: new fields.StringField({required: true}),
                mode: new fields.NumberField({required: false, nullable: true}),
                type: new fields.StringField({required: true}),
                priority: new fields.NumberField({initial: 1}),
                value: new fields.StringField({})
            })),
            settings: new fields.SchemaField({
                isNPC: new fields.BooleanField({
                    initial: false
                }),
                autoSizeToken: new fields.BooleanField({
                    initial: false
                }),
                allowSheetLighting: new fields.BooleanField({
                    initial: false
                }),
                ignorePrerequisites: new fields.BooleanField({
                    initial: false
                }),
                ignorePrerequisitesOnDrop: new fields.BooleanField({
                    initial: false
                }),
                attributeGeneration: new fields.StringField({
                    initial: "Default",
                    label: "Ability Generation",
                }),
            }),
            defense: new fields.SchemaField({
                ...DefenseFields.character
            }),
            // v14test20: resolveDamage wrote this dedup timestamp, but it
            // was in no data model, so the TypeDataModel dropped it.
            lastResolvedMessageTS: new fields.NumberField({
                initial: 0,
                min: 0,
                integer: true,
                label: "Last Resolved Damage Message",
            }),
            // v14test28: live counters/toggles the sheets already write but
            // no model declared, so cleanData stripped every write
            // (deflect penalty always 0, recovery always 0/3, Second Wind
            // and First Aid toggles never persisted). firstDay spelling is
            // what template and lookup agree on.
            deflectCount: new fields.NumberField({initial: 0, integer: true, min: 0}),
            recoveryActions: new fields.NumberField({initial: 0, integer: true, min: 0}),
            secondWind: new fields.ObjectField({initial: {}}),
            firstDay: new fields.ObjectField({initial: {}}),
            resolvedDamageMessageIds: new fields.ArrayField(new fields.StringField({required: true}), {
                initial: [],
                label: "Resolved Damage Messages",
            })
        };
    }
}
