# SWSE v14test70 — LIVE PROVE report (2026-12-18, cloud browser)

World: "SWSE v14test69 Disposable Dec 17 2026" ONLY. Mos Eisley/gameplay never opened.
Ran 5:24–6:53 PM EST. World clean-stopped at the end (verified offline on The Forge).
Save Point "Pre-v14test70-prove Dec 18 2026" verified pre-existing (created 16:54:17 EST).
Install via Summon Import Wizard: swse-v14test70.zip SHA-256 e10f52bb…47a9 — "Import Complete: Imported 1 Systems".
Version read-back: SWSE 13.2.7-v14test70, Foundry 14.371, Active Modules 1.

## Per-item results

- **T27 — PASS.** Right-click on Blaster Pistol Attack button opened context menu:
  "Attack with options", "Full Attack with options", "Save Macro". Seen twice.
- **T21 — FAIL (as tested).** Vehicle set Capacity 10 / Cargo 20 (2x overload, persisted)
  + "Heavy Cargo Crate" equipment item via Cargo tab. No "not capable of liftoff" flag,
  warning, or notification on Summary/Systems/Modes/Traits/Cargo tabs or chat.
  CAVEAT: flag may require item-weight-based loading or a starship with engines;
  the manual Cargo field and a zero-weight crate may not be the trigger path.
  → Offline check needed: what does the v14test70 implementation actually key on?
- **T9 — NOT EXERCISED.** Blocked by the damage-button defect (below).
  Test card was ready: Small's Ion Pistol vs Medium, D=10 Ion; Medium HP 30, DT 13,
  DR 0, SR 0; expected HP 30→25, condition unchanged.
- **T12 — NOT EXERCISED.** Blocked by the same defect (also tried with a hitting
  Blaster Pistol card, total 29 vs Reflex 12, D=11, target confirmed).
- **T2 — NOT EXERCISED.** Token drag works and snaps to grid (~40px cells), but the
  movement-ruler label could not be captured mid-drag with the available controls
  (pixel drags don't engage token movement; Measure Distance needs CTRL+Click,
  not sendable). No diagonal-cost reading obtained; nothing faked.
- **T24 — NOT EXERCISED.** No flat-footed state indicator found anywhere searched
  (sheet DEFENSES shows only the static "Reflex (flat-footed)" row; Modes tab empty;
  Token HUD status grid had no identifiable flat-footed icon; combat tracker rows
  only Hide / Mark Defeated / Ping Token). Attack cards show no hit/miss or defense
  used, so flat-footed end timing could not be observed.

## MAJOR FINDING — damage buttons non-functional in v14test70 (blocks T9/T12)

- From a popped-out Chat Log: every Damage click errored with a red banner
  "ChatMessage '<id>' does not exist!" — four clicks, four different message IDs.
  No HP change, no new chat message. Persisted across page reload + fresh popout.
- From the sidebar (window widened to 1920px, buttons genuinely clickable):
  Damage clicks produced no error and no effect. Medium's HP stayed 30 after two
  sidebar Damage clicks with Medium explicitly targeted. Half/Double/Heal share
  the same handler path. NOT a window-size artifact.
- No code was patched live. Defect recorded as observed.
  → Prime suspects for offline investigation: the attack-card/chat-message rework
  in v14test70 (T3/T7 dialog handling, T20 broken-macro removal, T25 macro bank)
  leaving the damage handler looking up a chat message ID that was never created
  or was deleted.

## Window-size context

Viewport was 500px wide most of the session (Foundry below-minimum warning,
sidebar off-screen; DOM refs existed but clicks failed "not_visible"), widening
to 1920x959 at ~6:36 PM EST. T27 was proved in an earlier wide period.

## Throwaway changes left in the disposable world

- Test69 Small Disposable: Ion Pistol + Blaster Pistol added/equipped
  (Power Packs 29/30 and 100/100).
- Test69 Medium Disposable: HP reset 10→30 (never damaged; damage never applied);
  Blaster Pistol Power Pack 97/100; DT 13, Fort 13, DR 0, Speed 6, Shields 0/0.
- Test69 Vehicle Disposable: Cargo 20, Capacity 10, + Heavy Cargo Crate item.
- One combat (Round 1) created and ended before clean-stop.
