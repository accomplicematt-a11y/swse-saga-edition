# SWSE v14 test1 — offline staging (2026-12-14)

Matt approved after plain-word risk explanation, check first. No Forge/browser/account work, no live Pass.

## Plain-text check first (no guarantee)
Package scripts are node tests and Sass compilation; no install/pre/post hooks in package.json. No non-sample git hooks; .gitattributes only marks packs binary; git config is plain origin/main. JS/MJS scan found no child_process, process.env, fs/net/http imports, eval/new Function, cookie/storage, credential or key access, persistence, or host file deletion. Fetch is local compendium JSON generation; external URLs are wiki links/comments; deletes are Foundry documents/compendiums in system/test code. This is a red-flag scan, not proof of safety. No npm install was run (no new dependencies); a temporary local chai stub was used for the node test and removed before packaging.

## Git comparison
13.2.7..main (f7755a89): 9 commits, 27 files, 887 insertions / 495 deletions. Upstream already has V14 wip, region attack placement, item/effect data models, prerequisite and initiative fixes. Main still version 13.2.7, verified 13 / maximum 14, download pointed at old tag.

## Static/tests
- 99 JS/MJS files syntax-check clean, before and after patches.
- system/template/lang/package JSON parse; 47 pack paths exist; 52 template refs exist; only missing import was commented out.
- Upstream node actor test initially failed on incomplete mocks (Handlebars, v14 change types). Test-only mocks added; then 3/3 actor tests pass. Quench suites need live Foundry, unrun.
- Smoke: status effects initialize 12 as v13 array and 12 as v14 id-keyed object.

## Minimal fixes in staging-v14/swse only (upstream untouched)
- CONFIG.statusEffects array/object handling and Object.values lookups (v14 is id-keyed).
- Bare setProperty/getProperty/hasProperty -> foundry.utils.* in compendium browser.
- ActiveEffect changes update -> system.changes; removed legacyTransferral branch.
- Registered computer actor sheet type (template existed; v14 has no default Actor sheet).
- Manifest version 13.2.7-v14test1, download/manifest removed so old tag is not mistaken for this build; verified stays 13, maximum 14. Attribution/license preserved, no book content added.

## Package
staging-v14/swse-v14test1.zip — 116,649,299 bytes, 893 files, system.json at root
SHA-256 8083e0c0d9254bee2606744af1e013c049113d056d78033d7b19db1285c3c21f

## Remaining risks / unrun live checklist
Shared id `swse`: Forge import replaces it account-wide; League first, backups/Save Points, fresh test world, quota check, lock updates. AppV1 sheets, MeasuredTemplate/SWSETemplate, CONST.ACTIVE_EFFECT_MODES, rollMode, template.json are v14 deprecation shims and may still break in places; pack LevelDB migration, data-model completeness (computer has no TypeDataModel), Active Effects, token HUD, drag-ruler/polyglot, Quench imports unproven.
Live, modules off: launch/console; create character/vehicle/computer; sheets edit/save/reload; every pack count/import sample; rolls/chat/damage; attacks incl. area/region, shields/condition; effects create/toggle/transfer; combat/HUD/statuses; settings/browser/persistence/clean restart; optional modules one at a time.
