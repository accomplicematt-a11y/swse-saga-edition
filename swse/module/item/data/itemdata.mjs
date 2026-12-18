import SystemDataModel from "./abstract.mjs";
import {migrateChangeTypes} from "../../common/change-types.mjs";
// v14test27: pure, no imports, no cycle.
import {explicitActiveCategory} from "../../actor/feat-source.mjs";
// v14test28: pure, no imports, no cycle.
import {normalizeLevelsTaken} from "../../common/levels-taken.mjs";

const itemFunctionClasses = [];

const fields = foundry.data.fields;
const objectArray = () => new fields.ArrayField(
    new fields.ObjectField(),
    {initial: []}
);

export class ItemDataModel extends SystemDataModel.mixin(...itemFunctionClasses){
    static migrateData(source){
        migrateChangeTypes(source.changes);
        // v14test22: legacy ownership mixed ids and document-like objects
        if (Array.isArray(source.items)) source.items = [...new Set(source.items.map(i => typeof i === "string" ? i : i?._id ?? i?.id).filter(Boolean))];
        if (Array.isArray(source.selectedChoices)) source.selectedChoices = source.selectedChoices.map(String);
        // v14test27: the chosen feat/talent/force source. Shipped code could
        // store it as a one-element array (single-provider drop) or under
        // the older bonusFeatCategory name, which is not in this schema and
        // would be stripped by cleanData; fold either into the StringField.
        // An ambiguous multi-element array records no single choice, so it
        // becomes null and the readers' legacy inference applies.
        // v14test28: levelsTaken holds character-level numbers; repair
        // entries the old ObjectField schema cleaned into non-numbers.
        if (Array.isArray(source.levelsTaken)) source.levelsTaken = normalizeLevelsTaken(source.levelsTaken);
        const activeCategory = explicitActiveCategory(source);
        if (activeCategory) source.activeCategory = activeCategory;
        else if ("activeCategory" in source && typeof source.activeCategory !== "string") source.activeCategory = null;
        return super.migrateData(source);
    }
    static defineSchema() {
        return {
            subtype: new fields.StringField({nullable: true}),
            finalName: new fields.StringField({initial: ""}),
            description: new fields.StringField({initial: ""}),
            textDescription: new fields.StringField({initial: ""}),
            sourceString: new fields.StringField({initial: ""}),
            attributes: new fields.ObjectField({initial: {}}),
            quantity: new fields.NumberField({initial: 1}),
            changes: objectArray(),
            choices: objectArray(),
            modes: objectArray(),
            providedItems: objectArray(),
            possibleProviders: new fields.ArrayField(new fields.StringField(), {nullable: true}),
            payload: new fields.StringField({initial: ""}),
            buildInstructions: objectArray(),
            supplier: new fields.ObjectField({initial: {}}),
            activeCategory: new fields.StringField({nullable: true, initial: null}),
            // v14test6: was absent, so TypeDataModel cleanData silently stripped
            // every system.equipped update (Equip click = no dialog, no error, no change).
            equipped: new fields.StringField({nullable: true, initial: null}),
            // v14test8 audited restoration: every field below is in the
            // upstream template.json item templates and/or read or written
            // by shipped code/templates, but was absent here, so cleanData
            // stripped it (prerequisites inert, ammunition/hidden/uses/
            // stripping never persisted, talent trees blank). Shapes follow
            // template.json and the call sites. Deliberately NOT restored:
            // system.items (upstream mixes id strings and document objects
            // and no items getter exists), species traits, equipment/upgrade
            // objects (no reads).
            prerequisite: new fields.ObjectField({nullable: true, initial: null}),
            categories: objectArray(),
            activeModes: new fields.ArrayField(new fields.StringField(), {initial: []}),
            levels: objectArray(),
            hidden: new fields.BooleanField({initial: false}),
            hasItemOwner: new fields.BooleanField({initial: false}),
            isSupplied: new fields.BooleanField({initial: false}),
            uses: new fields.ObjectField({initial: {}}),
            toggles: new fields.ObjectField({initial: {}}),
            stripping: new fields.ObjectField({initial: {}}),
            ammunition: new fields.ObjectField({initial: {}}),
            cost: new fields.StringField({initial: ""}),
            weight: new fields.StringField({initial: ""}),
            availability: new fields.StringField({initial: ""}),
            size: new fields.StringField({initial: ""}),
            type: new fields.StringField({initial: ""}),
            armorType: new fields.StringField({initial: ""}),
            treatedAsSubtype: new fields.StringField({nullable: true, initial: null}),
            talentTree: new fields.StringField({initial: ""}),
            talentTreeSource: new fields.StringField({initial: ""}),
            talentTreeUrl: new fields.StringField({initial: ""}),
            bonusTalentTree: new fields.StringField({initial: ""}),

            // v14test28: character levels taken, numbers not objects
            // (ObjectField cleaned [1, 2] into non-numbers; see
            // common/levels-taken.mjs).
            levelsTaken: new fields.ArrayField(new fields.NumberField({integer: true}), {initial: []}),
            // v14test22: choices shown in item names and owned-item ids were
            // written by shipped code but stripped by cleanData. Ownership is
            // ids only; documents are resolved from the owning actor.
            selectedChoices: new fields.ArrayField(new fields.StringField(), {initial: []}),
            items: new fields.ArrayField(new fields.StringField(), {initial: []}),
        };
    }
}