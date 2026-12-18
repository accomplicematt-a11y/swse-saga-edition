# SWSE v14 test3 — offline (2026-12-14)
Matt approved modding 20:49 EST. No Forge/browser/Mos Eisley, no npm deps (temp chai stub removed), upstream/test2 untouched (test2 hash re-verified), attribution preserved.

## Three [object Object] — proved cause
`initializeCompendiumButtons` appends exactly three jQuery buttons (Talent and Feat Web, Feat Web, Talent Web) to the renderCompendiumDirectory target. In v13/v14 AppV2 that target is an HTMLElement; HTMLElement.append(jQuery) stringifies to [object Object]. Matches exactly three, bottom of sidebar, also v13 reference. Fix: append button[0], dedupe guard.

## Notes
Vehicle editor was button=true (toggled ProseMirror, empty = blank white, hover toggle easily missed); actor sheet button=false. Vehicle now button=false + min-height CSS. Not live-proved; if still blank, console needed.

## v14 deprecations minimal
- CONST.ACTIVE_EFFECT_CHANGE_TYPES is {add:20,...} priorities; upstream uppercase .ADD etc were undefined, so attribute resolution order was broken. Added changeTypeOf(): v14 string type, legacy numeric mode, neither=add, 6=swse-x; resolution in strings. Actor sheet modes now CHANGE_TYPES keys; droid/override writes type strings.
- Application -> foundry.appv1.api.Application (2), getTemplate/renderTemplate/TextEditor namespaced, dead rollMode:false removed, test mocks updated.
- Left: AppV1 sheets/Dialog shim (works v14, v16 removal), MeasuredTemplate/regions, template.json/documentTypes, computer data model/editor, CHAT_MESSAGE_TYPES check live.

## Separation
CONTENT-SEPARATION.md in build; empty private-content-module skeleton outside system. 47 upstream packs retained in private test pending licence review; no Ryan's Stuff.

## Tests/package
73 module JS/MJS syntax clean; logic tests PASS; upstream actor 3/3. No live Pass.
staging-v14test3/swse-v14test3.zip 116,650,844 bytes, 894 entries, SHA-256 8daf8be2990cd06e34047ebea1f2cdc5d4eaa4c48cf1732216bfeac100e281ba
Live: League first, Save Points; check three web buttons labelled/clickable, vehicle+character notes save/reload, item with changes applied (attribute resolution!), attacks/effects/combat/computer.
