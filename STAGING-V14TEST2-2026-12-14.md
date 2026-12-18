# SWSE v14 test2 — offline staging (2026-12-14)

Matt explicitly approved processing/modding the downloaded code at 20:49 EST after the execution-risk warning was restated. Offline only: no Forge/browser, no Mos Eisley access, upstream and v14test1 ZIP untouched (test1 SHA-256 re-verified 8083e0c0…c21f), no npm install/new dependencies (temporary local chai stub removed), attribution/license preserved.

## Pack evidence (decoded locally, read-only)
Vehicles pack: 786 vehicle actors. All store `cl:{value:int}` (0) and empty `details.cl`, so `system.cl.value` is canonical. 773 store `vehicle.cargo.capacity` (numeric) and `vehicle.consumables`; none store subType/captain/cost/fightingSpace/cargoCapacity. Vehicle base types (31) supply vehicleSubType, cost as comma strings, crew incl. "20,000", cargoCapacity numeric strings, consumables, emplacementPoints.

## Fixes (7 files vs test1)
- Vehicle schema: declared `subType`, `captain`, `vehicle.cargo.value`, `vehicle.cost` (string), `vehicle.emplacementPoints`, `vehicle.fightingSpace.{characterScale,starshipScale}`.
- Vehicle migration: normalizes scalar/object CL to `cl.value` (legacy `details.cl` only if cl unset), moves legacy `system.description` to `details.description`, moves legacy `vehicle.cargoCapacity.*` to `vehicle.cargo.*`/`consumables` without overwriting set values.
- Details migration: description move for characters; no longer copies an object CL into string details.cl.
- Vehicle summary: CL input is `system.cl.value` (number), cargo inputs use `vehicle.cargo.*`, consumables submits to `vehicle.consumables`.
- Vehicle and actor notes editors target declared `system.details.description`.
- Base-type apply: cargo to `vehicle.cargo.capacity`; crew/cargo/emplacement parsed as numbers with commas stripped.
- Manifest version 13.2.7-v14test2; verified stays 13, maximum 14.

## Tests
- 99 JS/MJS syntax clean.
- Custom offline schema/migration/template tests PASS (declared paths; pack CL preserved; scalar CL, details.cl, legacy cargo/description migration; empty source).
- Upstream actor tests 3/3 PASS. Quench still needs live Foundry.

## Package
staging-v14test2/swse-v14test2.zip — 116,650,024 bytes, 893 entries, system.json at root, zip test clean
SHA-256 16fdf2a80b2e06646a00a21cf8b14f2af607424430caa91f76fe9304f1ad1cff

## Gaps / live checklist
No live Pass. Three compendium "[object Object]" labels from test1 not identified/proved offline (entry template renders name/type/subtype/talentTree); capture exact view/console next live run. Derived actor getters for subType/cargo/fighting space still come from inheritable item attributes and may differ from stored sheet fields — verify with a base type applied. Then: disposable vehicle Type/Captain/CL/cargo/consumables/cost/fighting-space/notes save+reload; import one pack vehicle and one base type; character notes; plus remaining test1 checklist (attacks/regions, effects, combat/HUD, computer, optional modules). Shared id `swse` replaces account-wide; League first, Save Points, quota check.
