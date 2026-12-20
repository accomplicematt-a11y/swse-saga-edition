# Star Wars: Saga Edition — Foundry VTT system (Matt's v14 build)

Matt Stetson's stabilized build of the Star Wars: Saga Edition (SWSE) system
for **Foundry VTT v14**, audited and fixed against the game books and official
errata. This repo holds the current build's source and the full project
paper trail: book audits, rulings, and per-build staging reports.

**Current build: v14test72** — system version `13.2.7-v14test72`
(`swse/system.json`), staged 2026-12-19. **Live-proved all-pass
2026-12-19 in a disposable world only** (gameplay worlds are never
touched by a staged build).

- v14test72 fixes the two defects found in the v14test71 live prove
  (2026-12-19, disposable world): (1) T9 ion damage was halved against
  vehicles and no -2 condition step could ever fire — vehicles and
  npc-vehicles now take full ion damage (core p.160), and `applyDamage`
  derives a vehicle's Damage Threshold on the spot (Fortitude + size
  modifier + threshold bonuses) when no derived total exists; (2) the
  T21 over-capacity liftoff flag ignored summed unequipped item weights
  — `isOverweight` now also sums the vehicle's items directly via
  `resolveWeight` and flags on the greater load. Build report:
  `V14TEST72-BUILD-2026-12-19.md`; staging report:
  `STAGING-V14TEST72-2026-12-19.md`.
- Offline test state: all test lanes a–av pass, plus the combined
  `offline-tests.mjs` runner — see `staging-v14test72/`. New lane AV
  (39 assertions) pins the T9/T21 fixes against the shipped functions.
- v14test71 (the previous build) was live-proved 2026-12-19 in a
  disposable world only: damage buttons and T12 shields passed; the
  T9/T21 defects above were found there. v14test70 was live-proved
  2026-12-18 (`LIVE-PROVE-V14TEST70-2026-12-18.md`).
- Implements the complete T1–T32 rulings set from the test59 book audit
  (Matt's 2026-12-18 rulings plus the research-settled items). Per-item
  disposition: `RULINGS-IMPL-V14TEST70-2026-12-18.md`; build report:
  `STAGING-V14TEST70-2026-12-18.md`.
- The distributable ZIP (`swse-v14test72.zip`, 116,695,066 bytes, SHA-256
  `4d2656e540961bfcd61efb4fc7e4993f6281db0bc387f80bb768350a906a6f42`) is not
  in this repo; it lives with the local project files.

## Install in Foundry VTT

In Foundry VTT, go to **Game Systems -> Install System** and paste this
manifest URL:

```
https://github.com/accomplicematt-a11y/swse-saga-edition/releases/latest/download/system.json
```

That installs the current release (system version `13.2.7-v14test72`,
tag `13.2.7-v14test72`) and lets Foundry check for updates against the
same manifest. Release page:
https://github.com/accomplicematt-a11y/swse-saga-edition/releases/tag/13.2.7-v14test72

## Layout

- `swse/` — the system itself, unpacked: `system.json`, `module/` (system
  code), `module_test/` (Quench tests), `templates/`, `scss/` + compiled
  `css/`, `lang/`. The compiled compendium packs (`packs/`, LevelDB) and the
  PNG icon set are **not** in this repo — they are binary and rebuild/ship
  with the ZIP; all 480 pack entries are byte-identical to v14test69.
- `staging-v14test72/` — the offline verification lanes for this build
  (`staging-v14test71/` and `staging-v14test70/` kept for the previous
  builds).
- Root `*.md` — project documentation: book audits
  (`TEST59-BOOK-AUDIT-2026-12-17.md`, `CORE-RULES-DEEP-SCAN-2026-12-17.md`,
  `ERRATA-2026-12-17.md`, `BOOKS-DIGEST.md`), gated research
  (`GATED-RESEARCH-2026-12-18.md`), and the staging/live report series for
  builds v14test1–v14test72.

Public repository (made public 2026-12-19) — Matt's working project backup and the distribution home for this build.
