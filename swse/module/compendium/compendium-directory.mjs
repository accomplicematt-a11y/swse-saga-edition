import {SWSECompendiumBrowser} from "./compendium-browser.mjs";

export class SWSECompendiumDirectory extends (foundry.applications.sidebar.tabs.CompendiumDirectory ?? CompendiumDirectory)
{
    // static get defaultOptions() {
    //     return mergeObject(super.defaultOptions, {
    //         template: "systems/swse/templates/compendium/compendium.hbs",
    //     });
    // }
    async render(force=false, options={}) {
        //game.packs.initializeTree();
        return super.render(force, options);
    }

    activateListeners(html) {
        super.activateListeners(html);

        //html.find('[data-action="compendium"]').click(SWSECompendiumDirectory.viewCompendiumItemsByFilter.bind(this));
        //html.find('[data-action="compendium"]').click(SWSECompendiumDirectory.viewCompendiumItemsByFilter.bind(this));
    }
    //
    _contextMenu(html) {
        ContextMenu.create(this, html, ".compendium-filter", this._getEntryContextOptions());
    }
    //
    static viewCompendiumItemsByFilter(event){
        let element = $(event.currentTarget);
        let filterString = element.data("filter")
        let type = element.data("type")
        let pack = element.data("pack")
        let actionModifier = element.data("action-modifier")

        if(game.settings.get("swse", "enableAdvancedCompendium")) {
            new SWSECompendiumBrowser({filterString, type, pack, actionModifier, actorUuid: this.object?.uuid})._render(true);
        } else {
            let found = game.packs.get(pack);

            if(found){
                found.render(true);
                return;
            }

            let packName
            if(pack){
                packName = pack.split(".")[1]
            }
            if(!packName && filterString){
                // v14test44: only the type token names the pack — trailing
                // advanced-browser search terms ("-type:vehicleSystem
                // hyperdrive") are not part of any pack name, and the
                // destiny pack is "destinies", which does not contain
                // "destiny". Other live filters derive exactly as before.
                let filterType = filterString.split(":")[1]?.trim().split(/\s+/)[0]
                if(filterType){
                    packName = filterType === "destiny" ? "destinies"
                        : filterType.split(/(?=[A-Z])/).join("-").toLowerCase()
                }
            }

            found = game.packs.find(p => p.metadata.name.includes(packName));
            if(found){

                found.render(true);
            } else {
                console.warn("could not find appropriate pack " + packName)
            }
        }
    }
}