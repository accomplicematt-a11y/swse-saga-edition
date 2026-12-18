# SWSE test60 assessment — no build (2026-12-16)

Offline only. No Forge/browser, Mos Eisley untouched, no package built.
Live test59 supplied: legs 16-22, 24-28 PASS, leg8 PASS with boundary note,
leg29 regressions PASS, leg25 Full Attack dropdown anomaly.

## Leg25 dropdown anomaly — not a proved code defect

`attackDelegate.mjs getAttacksFromUserSelection()` is a `Dialog.wait` with
buttons Attack / Save Macro and `default: "attack"`. The select's only change
handler is `handleAttackSelect(selects)` (`util.mjs:565`), which solely
enables/disables options — it cannot close the dialog, roll, or spend ammo.
Attack runs only from the Attack button callback (or core activating the
default button, e.g. Enter). Live: the browser automation select action twice
closed+fired, keyboard selection then worked and Save Macro was ammo-neutral.
That shape is an automation/default-button activation, not a change-handler
defect. Removing `default:"attack"` would be a UX decision (Enter-to-attack is
plausibly intended), not a clean bug fix on this evidence. If Matt wants Enter
in the Full Attack dialog never to attack, that is a one-line decision-gated
slice with a disposable retest.

## Leg8 13/14 boundary — recipe expectation wrong; geometry gated

Thrown grid: Long 11-12, so distance 13 is Out (`config.mjs`). But targeted
distance is attacker token **centre** (`attack.mjs getDistanceModifier`) to
target token **top-left** (`targetedActors`: `targetToken.x/y`), then
`getDistance` floors each axis. Target to the right, separation s squares:
computed distance s-1 (6→5 PB, 8→7 Short, 10→9 Medium, 12→11 Long,
13→12 Long, 14→13 Out) — exactly the live cards. The test59 recipe's
"13 out" assumed separation = distance; leg27's recipe already knew better
(71 separation = distance 70). Bands/resolver are correct for computed distance.

Real but gated: this centre-to-corner convention is direction-asymmetric
(target 13 to the left computes 13 = Out; 13 to the right computes 12 = Long),
and large/tall tokens disagree further. Fixing it requires choosing the
geometry — centre-to-centre (breaks adjacent large-token melee, grid 0-1),
nearest-square, or footprint-aware — which is the already-listed tall-token
geometry decision. No silent maths change without Matt's call.

## Verdict

No test60. Test59 stands; all carried legs now passed live except the gated
items. Remaining decision-gated (from STAGING-V14TEST59, plus the two above):
Enter/default Attack in Full Attack dialog; token range geometry
(centre/nearest/footprint, tall/large); gated talent-source Dialog.prompt
contract; `#crewman` backup recursion, pack Droid Socket data, plural Gunners,
uncleared choices, vehicle Fort/armor/threshold/DR/initiative, ion/stun,
classless HP, load equality, shields stacking/droid armor/inert speed/charges,
nonproficiency, threshold equality, DR stacking, first-level ordering, Greater
Penetrating, damaged multiclass interleaving, supplied-item deletion cleanup,
item-macro purpose, vehicle Cargo pack, upgradePoints, Accurate/Short label,
Flat-Footed override, old actorId-only macro rescue, attack multiplicity
collapse, Full Attack context-menu dialog-opener, autosize below Medium,
OUT-condition skill penalty, SPECIES prerequisite recording,
Gargantuan/Colossal unarmed progression, non-canonical canReduceRange.
Dead/unproved list unchanged in the staging note.
