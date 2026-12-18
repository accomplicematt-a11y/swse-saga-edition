# SWSE v14 test7 — offline (2026-12-14)

Offline only: no Forge/browser live test, no npm/new dependencies, no Ryans Stuff copied or baked in. Clean build remains separate from any private compendium; upstream attribution/licence fields preserved, upstream packs still private pending licence/source review. Test6 ZIP hash re-verified before copying: `abad93f9a67fdcb09ae2b488d799ae13b125810d93601b9f41d0d8b1d7a3660a`. No live Pass claimed for test7.

Live test6 (2026-12-14 22:06–22:14 EST, disposable, Foundry Build 371, Safe Configuration): Equip/Unequip armor and weapon fixed, Blaster Pistol attack card, Computer opens/persists, 47 packs/Web buttons/vehicle intact; but equipped Battle Armor left defenses at 10/10/10 with Reflex armor component 0, expected 18/10/10.

## Diagnosis: every partial item update replaced `system`

The shipped armor pack data is correct. Decoded offline, plain Battle Armor is type `armor`, subtype Medium Armor, with `system.changes` including `armorReflexDefenseBonus +8`, `equipmentFortitudeDefenseBonus +2`, `maximumDexterityBonus +2`, and `armorType Medium Armor` (legacy `mode: 2`, migrated to string type `add`). The defense pipeline is also sound for present data: `DefenseFunctions.armorReflexDefenseBonus` takes equipped armor, `SWSEItem.armorReflexDefenseBonus` reads that change key with MAX, `+8` resolves to 8, stripping defaults to 0, and `_selectRefBonus` returns the raw armor bonus even when the character is not armor-proficient. Fortitude is different: its equipment bonus is proficiency-gated in the item getter, so 10 remains expected for the disposable character. The change has no prerequisite, and absent prerequisites pass; item/actor caches are reset on prepare.

Root cause is in `SWSEItem._preUpdate`:

```js
if (this.type !== changed.type) options.recursive = false;
```

`changed` is a differential update. An ordinary partial update such as `{'system.equipped': 'equipped'}` has no `type` key, so `changed.type` is `undefined`, the comparison is always true, and every item update was forced non-recursive. In Foundry's documented update semantics, `recursive: false` replaces inner objects explicitly instead of merging them, so the equip update replaced the whole `system` object with essentially just `equipped`, losing `system.changes`, subtype, description, and the rest. That exactly matches live test6: Equip/Unequip visibly worked, but the armor bonus was 0. The actor-side equivalent already guards this correctly by checking whether `type` is present.

Fix (the only code change in test7, plus version bump):

```js
if (changed.type !== undefined && this.type !== changed.type) {
    options.recursive = false;
}
```

Only an explicitly supplied, different type now gets non-recursive treatment.

Important consequence: this cannot restore data already lost. The disposable Battle Armor (and Blaster Pistol, and any other item updated under test5/test6) has likely already lost its `system.changes` in the world database. Retesting those same items would still show +0 even with the fix. The live recipe below therefore uses fresh items.

## Missing-schema audit (narrow, no widening in test7)

Defense-path fields are in `ItemDataModel`: `changes`, `subtype`, `equipped`, `quantity`. `armorType` is derived from changes/subtype, not a stored field. Battle Armor's stripped pack fields (`cost`, `weight`, `availability`, `size`, `type`, `categories`, `items`, `isSupplied`, stored `armorType`) are not on the defense path, and cost/weight/availability/armor type are duplicated inside `changes`. The previously flagged fields (`prerequisite`, `hidden`, `hasItemOwner`, `items`, `uses`, `categories`, `activeModes`, `levels`, `toggles`, armor/cost fields outside weapon) remain missing and were deliberately not restored blind in this minimal fix: prerequisite enforcement is probably still inert, item ownership/hidden/active modes likely do not persist, and restoring them needs its own audited pass because it could suddenly block adds/equips. Also flagged, not changed: `system.stripping` is dynamic and not in the schema (defaults to 0, so it does not explain +0, but stripping choices probably do not persist), and ActiveEffect `disable()` explicitly passes `{recursive: false}` with a partial `system.disabled` update, which may have the same data-loss shape for effects.

## Exact disposable live recipe

1. Disposable world only, Build 371, Safe Configuration, usual Save Points/quota checks by the live lane. Use a fresh disposable character (level 0, abilities 10), or first delete the old disposable Battle Armor and Blaster Pistol from the existing disposable character — do not retest the old items, their changes are likely already gone. Record defenses: expected 10/10/10.
2. From the sheet Item Browser, Add plain **Battle Armor** fresh. If the item sheet shows changes, confirm `armorReflexDefenseBonus +8` is present before equipping; close without saving changes.
3. Click **Equip** once. Expected: Equipped, button reads Unequip, **Reflex 18, Fortitude 10, Will 10**, Reflex armor component 8. Reload/reopen the sheet: still 18/10/10 and the item still has its changes/description. Click Unequip: 10/10/10. Re-equip: 18/10/10 again. Report any notification/console error exactly.
4. Add a fresh plain **Blaster Pistol**, Equip it, click its attack once with no scene/targets: chat card with real weapon data (not blank/default damage), do not apply damage.
5. Regression: Computer opens/persists, 47 packs, labelled Web buttons, vehicle/notes intact, Unarmed attack, Initiative roll.

## Tests/package

`staging-v14test7/offline-tests.mjs` PASS: source assertions for the guard and pipeline, documented recursive-merge model reproducing test6 data loss (equipped kept, changes lost, 10/10/10) and test7 preservation through equip/unequip (18/10/10), explicit-type-change cases. This is a deterministic mock, not a Foundry runtime. 75 module JS/MJS syntax clean, 10 JSON files valid, ZIP test clean. Diff from test6: only `module/item/item.mjs` and `system.json` version (`13.2.7-v14test7`). Upstream tests not rerun (chai absent, no new dependencies).

Unproved: everything live in test7; missing-schema fields above, ActiveEffect non-recursive disable, encounter initiative, drag-and-drop, ammo/critical/damage application, templates/regions, whisper mode, Computer terminal navigation, AppV1 Dialog shims.

`staging-v14test7/swse-v14test7.zip` — 116,653,504 bytes, 896 entries, SHA-256 `8e920534a3275075941a49fe0427369d8ba244e0b7e2d60173f057c43bb1195b`
