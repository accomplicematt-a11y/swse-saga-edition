import SystemDataModel from "./abstract.mjs";

const fields = foundry.data.fields;

// v14test6: computer previously had no data model and no settings object,
// so shared prepareData threw before the sheet could render.
export class ComputerDataModel extends SystemDataModel {
    static _systemType = "computer";
    static defineSchema() {
        return {
            content: new fields.StringField({initial: ""}),
            pages: new fields.ArrayField(new fields.ObjectField(), {initial: []}),
            cursor: new fields.StringField({initial: "root"}),
            attributes: new fields.ObjectField({initial: {}}),
            settings: new fields.ObjectField({initial: {}}),
            actorLinks: new fields.ArrayField(new fields.ObjectField(), {initial: []}),
        };
    }
}
