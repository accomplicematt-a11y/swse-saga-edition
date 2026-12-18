# SWSE 2026-12-18 rulings — implementation report (v14test70)

Implements the rulings addenda in `TEST59-BOOK-AUDIT-2026-12-17.md`
("Matt rulings — 2026-12-18") and the research-settled items in
`GATED-RESEARCH-2026-12-18.md` into `staging-v14test70/`
(ZIP 116,691,835 bytes, SHA-256
`e10f52bbf1610787afb14be19ac551e7c53834d6f4b8d0e072a4bc81853447a9`,
version `13.2.7-v14test70`). Offline only — no live Forge world touched,
nothing installed. Full offline suite passes (lanes a–at, incl. new lane AT).
Staging note: `STAGING-V14TEST70-2026-12-18.md`.

## Per-item disposition

- **T1 Enter-to-attack — unchanged**, as ruled (Matt's existing setting).
  The T27 dialog refactor kept the dialog's top-level callback on
  `performAttack`, so Enter still attacks.
- **T2 token geometry — IMPLEMENTED.** `getTokenDistanceInSquares`
  (util.mjs) now measures centre-to-centre, using the footprint centre for
  multi-square tokens (grid width read from the token document); `getDistance`
  returns dx+dy so every diagonal counts 2 (p.158), replacing the alternating
  1-2 formula. Cover/sight code untouched (book corner/any-point tests,
  pp.157–160). Lane AT exercises the shipped functions, incl. a 2×2 token.
- **T3 choice dialogs — IMPLEMENTED.** Dismissing a choice dialog
  (Dialog.prompt cancel), or taking the suppress-dialog path, no longer
  fails the choice: it records an uncleared choice on the item and lets the
  build continue (choice.mjs: `recordUnclearedChoice` /
  `clearUnclearedChoice`; a later answer clears the record). The sheet flags
  it via T7's indicator. Enforcement stays the GM's call, per the ruling.
- **T7 uncleared choices + GM over-building — IMPLEMENTED with one disclosed
  partial.** Sheet-top warnings (warnings.mjs) now list, per item, each
  uncleared choice ("has a choice still to make: …"). Shortfalls render
  orange as before; overages render in the new `.overage` style — blue
  background (`#2456a6`) with white text — covering both negative
  available-item counts and "Too Many Skills Selected". **Partial:** no
  GM-only *permission gate* was added, because item adds were never blocked
  for anyone in this build; the ruling's operative half (allow + flag in a
  distinct colour) is fully in, but nothing technically restricts
  over-building to GMs.
- **T9 ion — ALREADY CONFORMING; comment added, no behaviour change.**
  Verified in `applyDamage`: halved ion/stun already rounds DOWN
  (`Math.floor`); SR already applies before DR; the
  `takesFullDamageFromIon` getter already gives full ion damage to droids
  and equipped unshielded cybernetic implants — the specific-beats-general
  override the ruling requires. The book's pre-halving Damage Threshold
  comparison and −2/−5 condition effects (pp.159–160) belong to the
  droid/vehicle/cybernetic class only, whose branch never halves, so they
  were already satisfied; living creatures without cybernetics take no
  other ion effects. An explanatory `v14test70 (T9)` comment records this
  in the ion branch. Lane AT pins the rounding and the SR-before-DR order.
- **T12 shields — IMPLEMENTED, with tracked-charge limits.**
  - *One shield at a time (Matt ruling):* shield rating is now computed per
    source and only the strongest single source counts — in both
    `_prepareShieldsDerivedData` (shields.mjs) and `resolveShield`
    (health.mjs). Sources are grouped by their inheritable-attribute
    source; values are read unreduced.
  - *SR drop trigger:* SR drops 5 when damage EXCEEDS the current SR
    generally (p.161); it also drops on EQUALS when the defender is a droid
    (p.197) or when the counting (strongest) shield source is an item whose
    name matches the S&V armor Shield Generator. Lane AT covers all four
    cases against the real `applyDamage`.
  - *Damage types:* the existing `bypassShields` already blocks only Energy
    / Energy (Ion) damage, matching KOTOR energy shields — no change.
  - **Limits:** KOTOR shield charges (~5, once per encounter) and the S&V
    generator's 10-rounds-per-energy-cell are NOT tracked (the pre-existing
    code already disclosed untracked charges); shield activation remains a
    single actor-level toggle, so "strongest source counts" applies among
    equipped sources rather than modelling per-item activation.
- **T16 — IMPLEMENTED / verified, one absence disclosed.**
  - *Int-increase skill pool:* the `classSkills` getter and
    `_getClassSkills` already union the class-skill lists of ALL classes
    held; lane AT proves the union incl. Knowledge expansion. A `v14test70`
    comment pins the ruling at both sites.
  - *Conditional bonus feats:* conditional traits are already
    prerequisite-gated and re-evaluated on every prepare
    (`inheritableItems` + `meetsPrerequisites` in util.mjs), which makes
    the grant automatic and bidirectional exactly as ruled; comment added.
  - *Primitive-species bar:* **no gate exists anywhere** — "primitive"
    appears only in flavour text in code and packs, so nothing bars the
    1st-level grant today, and level-up/multiclass feats are unblocked
    (the ruling's operative half). Implementing a 1st-level bar would need
    pack-data identification of the Primitive trait; packs are unchanged
    by project convention. Disclosed, not silently skipped.
- **T19 supplied items — IMPLEMENTED.** `removeItem`/`removeItems`
  (actor.mjs) no longer cascade-delete supplied items; the new
  `releaseSuppliedItems` detaches orphans (supplier cleared via
  `safeUpdate`) on the actor and its linked actors. Applies uniformly,
  including class deletion. Lane AT: parent deleted, ammunition kept with
  supplier null.
- **T20 item macros — IMPLEMENTED.** The `type === "item"` hotbar-drop
  branch and the `createItemMacro` function are removed from swse.mjs;
  item drops fall through to Foundry's default. **Disclosed:** the legacy
  `game.swse.rollItem` / `rollOwnedItem` functions and the empty
  `SWSEItem.rollItem` remain as inert API surface; only the broken macro
  creation the ruling targeted was removed.
- **T21 cargo — IMPLEMENTED.** New `isOverweight` getter (actor.mjs,
  vehicle types only): cargo value over parsed capacity. The sheet warning
  fires the moment the derived state crosses — "Ship no longer capable of
  liftoff — overweight." Loading is never blocked. Cargo Capacity /
  Carried Craft / Payload remain distinct fields (research-settled).
  Note: the warning is derived-on-prepare; there is no separate launch
  mechanic in the build to hard-block, so the flag + warning is the
  enforcement the build supports.
- **T24 flat-footed — IMPLEMENTED, one pre-existing gap disclosed.**
  New `module-support/flat-footed.mjs`: a per-combatant flag cleared on
  combat advance at the earlier of the combatant having acted (incl. the
  surprise round) or the start of round 2 (first regular turn), per the
  harmonised RAW reading. A combat-tracker button labelled
  "GM only: Flat-Footed" is rendered for GMs only, and `toggleFlatFooted`
  refuses non-GM users. **Gap (pre-existing, not introduced here):** attack
  resolution does not consume the flat-footed defense value — the derived
  "Reflex (Flat-Footed)" remains display-only in this build.
- **T25 macro bank — IMPLEMENTED.** New `module-support/macro-bank.mjs`:
  on `deleteActor`, macros whose command references the deleted actor
  (attack and variable-roll commands, by actor id or UUID) are copied into
  a per-player "Macro Bank" journal (pages named after the macro, command
  preserved in the page body) for every non-GM owner of the actor and any
  user who has the macro on their hotbar. The macros themselves are never
  deleted or modified; the owner can copy/paste back out, per the ruling.
- **T27 attack context menu — IMPLEMENTED.** `attackOptions` (util.mjs)
  now returns three entries: "Attack with options" and "Full Attack with
  options" (both open the options dialog, refactored
  `openAttackOptionsDialog`) and "Save Macro" (writes the macro directly,
  no modifiers). Lane AT pins the exact entry names/order.
- **T28 fighting space — IMPLEMENTED.** `getGridSizeFromSize` (size.mjs):
  Fine/Diminutive/Tiny 0.5, Small/Medium 1, Large 2, Huge 3, Gargantuan 4,
  Colossal 6; Colossal (Frigate/Cruiser/Station) grades stay undefined.
  **Disclosed:** the book gives Tiny-and-below as "<1 square"; 0.5 is a
  token-rendering choice, not a book number. Gargantuan 4 / Colossal 6 are
  the research-settled book numbers.
- **T32 range reduction — VERIFIED, no change needed.** The weapon-group
  ladder (`reduceRange`/`reduceWeaponRange`) exists only behind the S&V
  stripping gates (item.mjs `getStripping("reduceRange")`, attack.mjs
  `stripping["reduceRange"]`); there is no Far Shot / Targeting Scope
  combat implementation to fix. Lane AT pins gate adjacency and scans the
  module tree (exactly 2 definitions + 2 gated call sites). A comment in
  `canReduceRange` records the settlement.
- **Remaining T items (T4, T5, T6, T8, T10, T11, T13, T14, T15, T17, T18,
  T22, T23, T26, T29, T30, T31):** book/errata-answered or book-silent
  dispositions, implemented across legs v14test60–69 and pinned by the
  carried lanes (all still passing). No test70 change was required; the
  2026-12-18 rulings did not reopen them.

## Test results

- `node offline-tests.mjs` in `staging-v14test70/`: **all lanes a–at PASS**;
  final line "v14test70 offline tests PASS".
- Lane AT (new) covers every item above against the shipped code.
- Carried pins updated only where they asserted superseded behaviour, each
  with a `v14test70` disclosure comment (two shield fixture stubs; lane O
  Tiny pin; lane AS size table).
- `node --check` passes on every changed/new module file.
- ZIP verified: 901 entries; version read back `13.2.7-v14test70`; all 480
  pack entries byte-identical to test69 (name + CRC).

## Not done / not claimed

- No live Forge run: nothing installed, no world opened, no browser used.
  A disposable-world live prove list is in the staging note.
- Not implemented as ruled, with reasons: T7 GM-only gate (nothing to gate —
  adds were never blocked; flag implemented), T12 charge/activation
  bookkeeping (no charge model exists in the build), T16 primitive
  1st-level bar (trait not identifiable in pack data; packs unchanged by
  convention), T24 flat-footed defense consumption in attack resolution
  (pre-existing display-only derived value; outside the ruling's scope).
