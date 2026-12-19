# Star Wars: Saga Edition — Foundry VTT system (Matt's v14 build)

Matt Stetson's stabilized build of the Star Wars: Saga Edition (SWSE) system
for **Foundry VTT v14**, audited and fixed against the game books and official
errata. This repo holds the current build's source and the full project
paper trail: book audits, rulings, and per-build staging reports.

**Current build: v14test71** — system version `13.2.7-v14test71`
(`swse/system.json`), staged 2026-12-18. **Not yet installed or
live-proved.**

- v14test71 fixes the two defects found in the v14test70 live prove
  (`LIVE-PROVE-V14TEST70-2026-12-18.md`): damage-result chat messages are
  now resolved exactly once (the Damage/Half/Double/Heal buttons errored
  when the Chat Log was popped out alongside the sidebar), and the T21
  over-capacity cargo liftoff flag now also fires from summed item
  weights. Fix detail: `FIXES-IMPL-V14TEST71-2026-12-18.md`; build
  report: `STAGING-V14TEST71-2026-12-18.md`.
- Offline test state: all test lanes a–au pass, plus the combined
  `offline-tests.mjs` runner — see `staging-v14test71/`.
- v14test70 (the previous build) was live-proved 2026-12-18 in a
  disposable world only: T27 PASS; the damage-button defect above was
  found there. Gameplay worlds are never touched by a staged build.
- Implements the complete T1–T32 rulings set from the test59 book audit
  (Matt's 2026-12-18 rulings plus the research-settled items). Per-item
  disposition: `RULINGS-IMPL-V14TEST70-2026-12-18.md`; build report:
  `STAGING-V14TEST70-2026-12-18.md`.
- The distributable ZIP (`swse-v14test71.zip`, 116,715,282 bytes, SHA-256
  `088a3d1c89b2a0885aafa7199a1d28e9f7f0d1ce8d60147ef849aee942eb2055`) is not
  in this repo; it lives with the local project files.

## Layout

- `swse/` — the system itself, unpacked: `system.json`, `module/` (system
  code), `module_test/` (Quench tests), `templates/`, `scss/` + compiled
  `css/`, `lang/`. The compiled compendium packs (`packs/`, LevelDB) and the
  PNG icon set are **not** in this repo — they are binary and rebuild/ship
  with the ZIP; all 480 pack entries are byte-identical to v14test69.
- `staging-v14test71/` — the offline verification lanes for this build
  (`staging-v14test70/` kept for the previous build).
- Root `*.md` — project documentation: book audits
  (`TEST59-BOOK-AUDIT-2026-12-17.md`, `CORE-RULES-DEEP-SCAN-2026-12-17.md`,
  `ERRATA-2026-12-17.md`, `BOOKS-DIGEST.md`), gated research
  (`GATED-RESEARCH-2026-12-18.md`), and the staging/live report series for
  builds v14test1–v14test71.

Private repository — Matt's working project backup.
