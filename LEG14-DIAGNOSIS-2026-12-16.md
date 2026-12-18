# SWSE leg 14 diagnosis — test59 live FAIL both routes (2026-12-16, offline)

No Forge/browser/import, Mos Eisley untouched, no live Pass claimed. **No v14test60 built: the live failure is explained by the test data, not a reproduced code defect.**

## Live (parent-supplied)
Verbatim pack names Toughness/Great Fortitude/Iron Will were reported confirmed; mapping `FEAT:Toughness>FEAT:Great Fortitude,FEAT:Toughness>FEAT:Iron Will` saved; without reload only Toughness landed; after reload on a fresh character again only Toughness; setting cleared empty.

## Cause, verified in the shipped packs
Decoded the test59 LevelDB packs offline:
- `packs/feats` (569 docs): **Toughness** is a feat (`zIcSXoUO6bFYQup0`, no choices/prerequisite/providedItems). **Great Fortitude and Iron Will are not in the feats pack at all.**
- `packs/traits` (526 docs): **Great Fortitude** (`XfG0b8dro4Eq03Uy`) and **Iron Will** (`PcS0Iw9uvN7isVac`) exist there, type **trait**, no choices/prerequisite/providedItems. (Iron Will also exists as an upgrade; embedded copies exist in units packs.)

So the names exist verbatim in the system, but not as feats. The consumer path then fails exactly as observed, both routes:
1. Mapping parser (`module/settings/core.mjs`) lowercases the configured type: bonus items are `{name, type:"feat"}`.
2. `addItem` (`module/actor/actor.mjs:2795`) looks up `feat:Toughness`, marks bonuses provided, attaches them; `checkPrerequisitesAndResolveOptions` puts non-modifiers in `toBeAdded`; lazy `addItems` calls `addItem` per bonus.
3. `resolveEntity` → `getIndexAndPack` → `getCompendium` (`module/compendium/compendium-util.mjs`): case `'feat'` searches only `world.*` and `swse.feats` packs. Neither bonus name is in `swse.feats`, so no index entry, `entity` is null.
4. `addItem` returns `{failedToAdd: item}` with only a console warn (`attempted to add ...`); `addItems` logs failed items to console. No dialog/toast — silent in UI, trigger alone lands. Reload cannot change this; the test59 onChange fix is neither proved nor disproved by this leg.

Caveat: a `world.*` pack in the disposable world containing feats with those names would have been searched too; none is in the shipped system, and the live result (neither landed) is consistent with no such world entry. Console text was not in the live report, so the warn itself is not live-verified.

## Correct retest (test59, no new build needed)
Use real feats with no choices/prerequisite, verified in `packs/feats`: **Improved Defenses** (`kivtpte3PPTWev36`) and **Point-Blank Shot** (`SVOJhdIkA8s5xiAw`), trigger Toughness.
Mapping: `FEAT:Toughness>FEAT:Improved Defenses,FEAT:Toughness>FEAT:Point-Blank Shot`
- Route A no reload: save, do not reload, fresh disposable character with none of the three, add Toughness by normal route. Expected if test59 fix works: all three land.
- Route B reload control: reload once, second fresh character, add Toughness — all three again.
- Clearing control: restore empty, save, no reload, third fresh character — Toughness only.
- Record exact console text if bonuses still absent; `attempted to add` warns would point at resolution, their absence at mapping/consumer.
Optional trait control, only if wanted: `FEAT:Toughness>TRAIT:Great Fortitude` should resolve via `swse.traits`, but traits on a character via this route are not otherwise judged.

## Holds
- No test60: no code defect reproduced; changing code to guess types across packs would be inventing behavior.
- Silent failedToAdd (console only) is a disclosed UX limit, not bundled into a fix without a decision.
- Test59 onChange slice remains live-unproved until the corrected leg runs.
