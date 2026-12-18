# SWSE v14 test9 — offline (2026-12-14)
No Forge/browser, no npm/new deps, test8 hash re-verified (`12956940…`), attribution preserved. Ryans Stuff NOT copied/baked in — clean build separate, private compendium separate; upstream packs private pending licence. Live test8 (disposable): fresh Battle Armor Equip, no prerequisite dialog, 18/10/10; feat prerequisite type/text visible, Add correctly blocked Armor Proficiency (Heavy) without Light/Medium; fresh Blaster Pistol Equipped but ammo 0/100, Attack card posted, ammo stayed 0, no decrement/reload verified; 47 packs/Web ok. Computer two-page, talent-tree, vehicle, Unarmed, Initiative not re-run. No live Pass claimed for test9.

## Ammo diagnosis and fixes
Test8's 0/100 was not a persistence failure: nothing ever initialized `system.ammunition`, so `current` defaulted to 0, `decreaseAmmunition` returned NOT ENOUGH AMMO (with `response.remaining` undefined, which the caller checked), and the attack posted silently. Fixes:
- **Initialization** (`SWSEItem._preCreate`): a weapon embedded on an actor gets each declared `ammo` type stored full (`{value: capacity, queue: []}`), only where nothing is already stored. World/pack templates untouched; existing or partially spent weapons never refilled. Design choice flagged: fresh weapons start loaded rather than requiring a first Reload. The test8 pistol already in the world stays 0/100 — use a fresh one, or Reload it.
- **Decrement**: `ammoUseMultiplier` was filtered on `m.type`, but changes carry the attribute in `key` (`type` is the change mode), so multipliers never applied; NaN ammoUse values could poison the count. Both fixed. Insufficient ammo now warns (`ui.notifications.warn`) but stays non-blocking, as upstream — the card still posts.
- **Reload/eject/queue**: `setAmmunition` merges with the stored entry (value-only updates cannot drop the queue) and uses the ammo type as a literal key, not dot-notation. `eject` crashed on an absent queue and left the round count loaded — now guarded and empties to 0. `ejectSpentAmmunition` crashed if the queued item was gone and removed every duplicate id — now guarded, drops only the head. `getAvailableAmmunition` checked `system.hide`; the field is `system.hidden`, so queued/hidden ammo could be offered again.
- Reload itself unchanged in shape: with a matching ammo item it queues it and fills; with none it shows the Insufficient Ammunition dialog whose Ignore fills the weapon. That dialog is AppV1 `Dialog`, still to be proved live in v14.

## Next safe audited fix: roll mode
The flagged whisper branch tested `CONST.CHAT_MESSAGE_TYPES` / `ChatLog._getWhisperTargets`, both gone in v14, so it was inert and attack cards ignored the user's roll mode. Attack cards now `msg.applyRollMode(game.settings.get("core","rollMode"))` (public/private/blind/self). Other chat paths (`toChat`, initiative roll) left alone this pass.

Left flagged: encounter initiative, drag-and-drop, critical/damage application, templates/regions, AppV1 Dialog shims generally, mods/ownership (`system.items` mixed ids/objects), ammo queue with real power-pack items beyond the guards above, attack not blocked at 0 ammo (warn only).

## Exact disposable live recipe
1. Disposable only, Build 371, Safe Configuration, Save Points/quota. Fresh character abilities 10. Regression: fresh Battle Armor Add/Equip = 18/10/10, no prerequisite dialog; Armor Proficiency (Heavy) Add still blocked without Light/Medium.
2. Ammo init: add a **fresh** Blaster Pistol (not the test8 one), Equip. Expected **100/100** before any Reload. Reopen sheet: still 100/100.
3. Decrement: Attack once, no targets. Expected card plus **99/100**, persisting after reopen/reload. Attack again: 98/100.
4. Reload/eject: on the item sheet, Eject Ammunition — expected 0/100, no error. Attack once at 0: card posts with a not-enough-ammo warning, stays 0. Reload: if no power pack is owned, Insufficient Ammunition dialog should appear; click Ignore — expected 100/100 persisting. Report exactly if the dialog does not appear or errors. Also test + / − buttons once each.
5. Optional real ammo: add a matching power-pack/ammunition item if the browser offers one, Eject, Reload, record whether it queues/hides and fills; do not force if none matches.
6. Roll mode: set chat roll mode to Private GM Roll, attack once, confirm the card is private; set back to Public.
7. Un-run regressions from test8: Computer two-page JSON (root option payload `logs`, click through, persists after reopen, delete after); talent browser/web tree names non-blank; vehicle/notes intact; Unarmed attack; sheet Initiative (no encounter); 47 packs, labelled Web buttons.

## Tests/package
`staging-v14test9/offline-tests.mjs` PASS (source assertions plus initializer/decrement/multiplier/merge models — not a Foundry runtime). 75 module JS/MJS syntax clean, 10 JSON valid, ZIP test clean. Diff from test8: `module/item/item.mjs`, `module/item/ammunition/ammunitionDelegate.mjs`, `module/actor/attack/attack.mjs`, `module/actor/attack/attackDelegate.mjs`, `system.json` version `13.2.7-v14test9`. Upstream tests not rerun (chai absent).
`staging-v14test9/swse-v14test9.zip` — 116,655,228 bytes, 896 entries, SHA-256 `91591fdf087a27120f76a87d5ee80a1ebd9cdcd7604bffdfbe897535f1bf48d0`
