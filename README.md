# Star Wars: Saga Edition — Foundry VTT system (Matt's v14 build)

Matt Stetson's stabilized build of the Star Wars: Saga Edition (SWSE) system
for **Foundry VTT v14**, audited and fixed against the game books and official
errata. This repo holds the current build's source and the full project
paper trail: book audits, rulings, and per-build staging reports.

**Current build: v14test70** — system version `13.2.7-v14test70`
(`swse/system.json`), staged 2026-12-18.

- Implements the complete T1–T32 rulings set from the test59 book audit
  (Matt's 2026-12-18 rulings plus the research-settled items). Per-item
  disposition: `RULINGS-IMPL-V14TEST70-2026-12-18.md`; build report:
  `STAGING-V14TEST70-2026-12-18.md`.
- Offline test state: all test lanes a–at pass (twice), plus the combined
  `offline-tests.mjs` runner — see `staging-v14test70/`.
- **Not yet live-proved:** v14test70 has not been installed or tested in a
  live Foundry world. Live proving happens in a disposable world only;
  gameplay worlds are never touched by a staged build.
- The distributable ZIP (`swse-v14test70.zip`, 116,691,835 bytes, SHA-256
  `e10f52bbf1610787afb14be19ac551e7c53834d6f4b8d0e072a4bc81853447a9`) is not
  in this repo; it lives with the local project files.

## Layout

- `swse/` — the system itself, unpacked: `system.json`, `module/` (system
  code), `module_test/` (Quench tests), `templates/`, `scss/` + compiled
  `css/`, `lang/`. The compiled compendium packs (`packs/`, LevelDB) and the
  PNG icon set are **not** in this repo — they are binary and rebuild/ship
  with the ZIP; all 480 pack entries in v14test70 are byte-identical to
  v14test69.
- `staging-v14test70/` — the offline verification lanes for this build.
- Root `*.md` — project documentation: book audits
  (`TEST59-BOOK-AUDIT-2026-12-17.md`, `CORE-RULES-DEEP-SCAN-2026-12-17.md`,
  `ERRATA-2026-12-17.md`, `BOOKS-DIGEST.md`), gated research
  (`GATED-RESEARCH-2026-12-18.md`), and the staging/live report series for
  builds v14test1–v14test70.

Private repository — Matt's working project backup.
