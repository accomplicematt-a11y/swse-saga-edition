import {getInheritableAttribute} from "../attribute-helper.mjs";

// v14test19: system.credits is an integer NumberField with min 0, but these
// dialogs accepted blank, negative, fractional and over-balance input, and
// a transfer could deduct from the actor even when no item credit change
// was credited. Validate the whole transaction before either write.
export function creditAmount(value) {
    if (typeof value === "string") {
        if (!/^\d+$/.test(value.trim())) return null;
        value = Number(value.trim());
    }
    return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export function creditBalance(value) {
    if (typeof value === "string" && /^\d+$/.test(value.trim())) value = Number(value.trim());
    return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

function warn(message) {
    ui.notifications?.warn(`SWSE credits: ${message}`);
}

export function addSubCredits(type, actor) {
    let d = new Dialog({
        title: type === 'add' ? "Add Credits" : "Subtract Credits",
        content: `<label>Credits
                         <input type="number" value="0" min="1" step="1" id="credits" data-action="${type === 'add' ? "add" : "sub"}" name="credits"></label>`,
        buttons: {
            one: {
                icon: '',
                label: "Cancel",
                callback: () => {
                }
            },
            two: {
                icon: '',
                label: type === 'add' ? "Add" : "Subtract",
                callback: async (html) => {
                    let input = html.find("#credits")[0];
                    let action = $(input).data('action');
                    let amount = creditAmount(input.value);
                    let balance = creditBalance(actor.credits);
                    if (amount === null || balance === null) {
                        warn("enter a positive whole number of credits.");
                        return;
                    }
                    if (action !== 'add' && amount > balance) {
                        warn("that is more than the current balance.");
                        return;
                    }
                    let proposed = action === 'add' ? balance + amount : balance - amount;
                    if (!Number.isSafeInteger(proposed)) {
                        warn("that amount is too large.");
                        return;
                    }
                    if (!await actor.safeUpdate({'system.credits': proposed})) warn("the balance could not be updated.");
                }
            }
        },
        default: "two"
    });
    d.render(true);
}

export function transferCredits(actor) {
    // Only an item carrying its own credit change can actually receive a
    // transfer; an inherited credit attribute alone has nowhere to write.
    let eligible = actor.items.filter(item =>
        getInheritableAttribute({entity: item, attributeKey: "credit"}).length > 0
        && (item.system.changes ?? []).some(attr => attr.key === 'credit'));
    if (!eligible.length) {
        warn("no item on this sheet can receive credits.");
        return;
    }
    let options = eligible
        .map(item => `<option data-credits="${getInheritableAttribute({
            entity: item,
            attributeKey: "credit",
            reduce: "FIRST"
        })}" value="${item.id}">${item.name}</option>`)
    let content =
        `<div class="flex flex-row">
                     <div><label>Your Credits: <div>${actor.credits}</div></label></div>
                     <div>
                         <label>Credits
                             <input type="number" value="0" min="1" step="1" id="credits" name="credits">
                         </label>
                     </div>
                     <div><select>${options}</select><label>Credits:<div class="item-credits">0</div></label></div>
                 </div>`;
    let d = new Dialog({
        title: "Transfer Credits",
        content: content,
        buttons: {
            one: {
                icon: '',
                label: "Cancel",
                callback: () => {
                }
            },
            two: {
                icon: '',
                label: "Confirm",
                callback: async (html) => {
                    let input = html.find("#credits")[0];
                    let select = html.find("select")[0];
                    let amount = creditAmount(input.value);
                    let balance = creditBalance(actor.credits);
                    let item = actor.items.get(select.value);
                    let changes = item ? (item.system.changes ?? []).map(attr => ({...attr})) : [];
                    let creditChange = changes.find(attr => attr.key === 'credit');
                    let itemBalance = creditChange ? creditBalance(creditChange.value) : null;
                    if (amount === null || balance === null || !creditChange || itemBalance === null) {
                        warn("choose a credit item and a positive whole number of credits.");
                        return;
                    }
                    if (amount > balance) {
                        warn("that is more than the current balance.");
                        return;
                    }
                    if (!Number.isSafeInteger(itemBalance + amount)) {
                        warn("that amount is too large.");
                        return;
                    }
                    const original = changes.map(attr => ({...attr}));
                    creditChange.value = itemBalance + amount;
                    if (!await item.safeUpdate({'system.changes': changes})) {
                        warn("the item could not be updated; no credits moved."); return;
                    }
                    if (!await actor.safeUpdate({'system.credits': balance - amount})) {
                        await item.safeUpdate({'system.changes': original});
                        warn("the balance could not be updated; the item was restored.");
                    }
                }
            }
        },
        default: "two",
        render: (html) => {
            let select = html.find("select");
            let itemCredit = html.find(".item-credits")
            select.on('change', (event) => {
                let option = Object.values($(event.currentTarget)[0]).find(element => element.selected)
                itemCredit.empty()
                itemCredit.append($(option).data("credits"));
            })
            let option = Object.values($(select)[0]).find(element => element.selected)
            itemCredit.empty()
            itemCredit.append($(option).data("credits"));
        }
    });
    d.render(true);
}
