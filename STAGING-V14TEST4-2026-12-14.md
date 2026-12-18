# SWSE v14 test4 — offline (2026-12-14)
No Forge/browser/Mos Eisley, no npm deps, test3 hash re-verified, attribution preserved, Ryan's Stuff not baked in, upstream packs private pending licence.

## Web buttons absent
Test3 appended real buttons to AppV2 root end. Sidebar is height-constrained flex and system CSS sets .directory-list{height:99%}, so root-end buttons land below visible tab (consistent: [object Object] gone, no visible labels; DOM presence was not proved by visible-text search). Fix: nav.swse-web-button-bar inserted after .directory-header/header (else prepend), dedupe, flex CSS.

## Canonical changes (code-proved)
- Abilities: `<long>Bonus` e.g. strengthBonus (abilities.mjs:110, getLongKey str->strength), VALUES reduce; SKIPPED if generation Manual. Actor initial Default; world default Point Buy; vehicles/manual sheet forced Manual. Test3 keys system.attributes.str.value/str/strength are read by nothing.
- Resolution order add/downgrade/upgrade/multiply/override/swse-x; `custom` deliberately not resolved (upstream too).
- Actors migrated legacy mode->type; ITEMS/vehicles did not, so pack mode:2 changes showed first dropdown option "custom" and a form save could write it back. Added common/change-types.mjs migration to item+vehicle data models.
- Equippable = weapon/armor only (item.mjs:838); general equipment can never equip. Equip drag threw on null subtype.toLowerCase() — guarded. Armor key armorReflexDefenseBonus (MAX, equipped armor only), not armorBonus.
- Chat: CONST.CHAT_MESSAGE_TYPES.ROLL -> CHAT_MESSAGE_STYLES?.OTHER ?? 0. Attacks/combat/computer: Dialog/AppV1 shim and MeasuredTemplate left; not live-proved.

## Exact live recipe (disposable)
1. Compendium tab: three buttons directly under header; click Feat Web, report window/error, close.
2. Disposable character Settings: Attribute Generation NOT Manual (Default/Point Buy). Summary note STR score/mod (expected 10/0).
3. Changes tab + : Key `strengthBonus`, Type `add`, Priority 1, Value `2`. Tab out/close-reopen. Expected Summary STR 12, Mod 1. Delete change: back to 10/0.
4. Armor (optional, drag-dependent): open Armor pack, DRAG Battle Armor onto character sheet (click only opens it), Equipment tab drag it Unequipped -> Equipped. First read its Changes: type should now read add, key armorReflexDefenseBonus; expected Reflex rises by that value vs heroic level (level-0 disposable: +value, Dex cap may trim Dex mod if >cap; with Dex 10 no trim). Drag back to Unequipped to revert. If browser drag fails, step 3 alone proves resolution.
5. Attack/combat/computer only if trivially safe; capture console errors.

## Tests/package
74 module JS/MJS syntax clean; change-migration logic PASS. No live Pass. Upstream actor tests not rerun (chai dep absent, no npm).
staging-v14test4/swse-v14test4.zip 116,651,798 bytes, 895 entries, SHA-256 41e36986110842f33872391a334ef74f6f604590a694e3105c30281777bab683
