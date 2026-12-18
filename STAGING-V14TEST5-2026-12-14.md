# SWSE v14 test5 — offline (2026-12-14)
No Forge/browser/Mos Eisley/Discord, no npm deps, test4 hash re-verified, attribution preserved. Ryans Stuff permission verified in chat but export pending; NOT copied/baked in — clean build separate, private compendium separate. Upstream packs private pending licence.

## Drag/equip diagnosis: code bug, not only browser drag
- Item Browser built short UUIDs `Compendium.${pack.metadata.id}.${id}`; Foundry v14 requires document name (`Compendium.swse.armor.Item.<id>`). `resolveEntity` then dereferenced the failed result / never used authoritative pack+id. Same short UUID in name lookup. Fixed: actual `item.uuid`/`entry.uuid`, pack+id `getDocument` fallback, null guards.
- New-item `_onDropItem` ignored target container, so even a successful drop on EQUIPPED would add unequipped. Fixed: equipped/installed target equips added equippable items (prerequisites still enforced).
- Browser synthetic HTML5 drag may still be unreliable, so non-drag path added: browsers opened from an actor sheet carry actorUuid and each Item entry gets **Add**; equippable owned items get **Equip/Unequip** button. Core pack-window drag should also now resolve (core UUID + fallback), but Add/Equip is the deterministic test.
- Fixed equip override callback undefined `itemId`, parseSlot `newEquipType` mismatch.

## Attacks/combat/computer audit
- `game.combat.combatants` crashed initiative with no encounter → optional chain. Attack targeted/template/distance crashed with no scene/tokens → no-scene returns no targets; empty/missing attack guards. Removed-`.data` crashes fixed (item mods always [], parent/revoke/mode, trait/prereq finalName, item-create `itemData.data`).
- Computer: sheet used `actor.data.*`, prepare was commented out and JSON.parse unguarded. Now `actor.system.pages/cursor`, safe parse (invalid/plain content = no pages), template pages[].
- Left, not live-proved: AppV1 Dialog/Application shims, MeasuredTemplate/region placement, whisper-mode constant check, ammo/critical/chat-card damage application. Combat is mostly core + initiative formula `1d20 + @initiative`; updateCombat hook is a no-op.

## Exact disposable live recipe
1. Character (generation not Manual), record Ref/Fort/Will. Equipment tab → armor folder-plus icon (Item Browser opened FROM sheet), search exact `Battle Armor`, click **Add** on the plain Battle Armor entry (not powered/variants). Close browser: item should be in Unequipped. If a prerequisite dialog appears, report its exact text and stop armor step — do not guess.
2. Click its **Equip**. Expected for level-0, Dex 10, all defenses 10, not armor-proficient: **Reflex 18** (+8 armor, Dex mod 0 under cap 2), **Fortitude 10** (equipment Fort +2 applies only if proficient in code), **Will 10**. Generally Ref = baseline+8 at heroic level 0. Click Unequip: back to baseline. Re-equip optional.
3. Weapon: weapons icon, Add a plain weapon (e.g. Blaster Pistol if present; report exact name), Equip, confirm it appears in Equipped/attacks. With NO scene/targets click its attack (or Unarmed) once: expected chat attack card or a clean dialog, capture any console error; do not apply damage.
4. Combat: create disposable encounter, add character if UI allows without a scene/token; otherwise report token required. Roll initiative from tracker/sheet; also click sheet Initiative with no encounter first if easy (should roll chat, not crash). Delete disposable encounter after.
5. Computer: create disposable Computer actor, open Summary (blank safe), Edit tab type `Disposable computer test5`, save, close/reopen: content persists, Summary does not crash. Delete disposable computer/encounter only.
6. Regression: web buttons, strengthBonus, vehicle/notes.

## Tests/package
74 JS/MJS syntax clean, template JSON valid, zip test clean. No live Pass; upstream tests not rerun (chai absent).
staging-v14test5/swse-v14test5.zip 116,652,456 bytes, 895 entries, SHA-256 408e1bc13ee1dacbded43def01a9a620e6d8a067be5a64e2fdf7abf0fdacfda7
