# SWSE v14test71 — fix implementation report (2026-12-18)

Fixes the two defects recorded in `LIVE-PROVE-V14TEST70-2026-12-18.md`,
in `staging-v14test71/` (ZIP 116,715,282 bytes, SHA-256
`088a3d1c89b2a0885aafa7199a1d28e9f7f0d1ce8d60147ef849aee942eb2055`,
version `13.2.7-v14test71`). Offline only — no live Forge world
touched, nothing installed. Full offline suite passes (lanes a–au,
incl. new lane AU). Staging note: `STAGING-V14TEST71-2026-12-18.md`.

## Defect 1 — damage buttons non-functional (critical; blocked T9/T12)

### What the prove observed

- Popped-out Chat Log: every Damage click errored with a red banner
  "ChatMessage '<id>' does not exist!" — four clicks, four DIFFERENT
  message IDs. No HP change, no new chat message.
- Sidebar (1920px, genuinely clickable buttons): clicks produced no
  error and no effect; the target's HP never moved. Half/Double/Heal
  share the handler path.

### Root cause

The defect is in the system's damage-flow design (inherited from
upstream, carried through the whole v14 port), NOT in the v14test70
rulings changes: a full-tree diff shows test70 changed nothing in
this flow (its `swse.mjs` edits were T20/T24/T25 only; the hook and
`applyAttack` are byte-identical test69→test70). Two coupled flaws:

1. **Resolution + delete inside a per-render hook, with no
   exactly-once guard and an unawaited, unchecked delete.**
   `applyDamage`/`applyHealing` do not change HP directly; they post
   a `damage-result` chat message, and the active GM's client resolves
   it (applies HP via `resolveDamage`) and deletes it inside
   `renderChatMessageHTML`. Foundry fires that hook once per chat app
   that renders the message — in v14 the sidebar ChatLog and a
   popped-out Chat Log are separate apps. With a popout open (exactly
   the prove's setup), every damage-result message was therefore
   resolved and deleted once per render. The redundant delete targets
   a message the server has already removed and is rejected with
   "ChatMessage '<id>' does not exist!". Because every Damage click
   mints a NEW damage-result message, each click produced that error
   with a fresh message ID — matching the prove's four clicks / four
   IDs exactly. The dedup that should have made this harmless lives
   on the actor (`system.resolvedDamageMessageIds`) and is written by
   an async `safeUpdate`, so two concurrent render invocations could
   both pass the check before either write landed: resolution itself
   was not exactly-once either. Core is behaving as designed here —
   rendering a message in several apps and rejecting deletes of
   nonexistent documents are both legitimate; the system's hook
   design was the defect. (Consistent with the record: the buttons
   last provably worked live in `LIVE-V14TEST20-2026-12-15.md`, a
   sidebar-only session; the test70 prove is the first recorded
   popout session.)
2. **`applyAttack` had no failure surface at all.** If
   `element.data("attackSummary")` came back as anything but an array
   (jQuery `.data()` returns the raw string when the JSON attribute
   does not parse), `.map` threw inside the async click handler — an
   unhandled rejection visible only in the console. Targets that
   could not be resolved were skipped with a bare `continue`. In any
   rendering where the data or binding path failed, a click was a
   true no-op with no signal to the user — the sidebar symptom.

### Fix (`module/swse.mjs`)

- Resolution extracted into `resolveDamageResultMessage(message)`,
  called from the same render hook (reload-recovery semantics kept:
  a queued result from a previous session still resolves on first
  render). A module-level `Set` claim is taken synchronously, before
  any await, so concurrent renders of the same message cannot both
  enter; the claim is released in `finally`, so a result that stays
  queued (target missing, invalid amount — the v14test20 rule,
  unchanged) is retried on a later render.
- The delete is now guarded and awaited: it runs only when
  `game.messages.has(message.id)` still holds, and a
  "does not exist" rejection is caught and treated as the
  duplicate-render race already handled (console warning, no banner).
  Any other delete error still propagates. Target lookup fallbacks
  (world actors → `game.actors.get` → canvas tokens) and the
  active-GM gate are unchanged.
- `applyAttack` resolves the message it was rendered from: it reads
  the enclosing `[data-message-id]` and checks `game.messages`; a
  stale card whose message is gone produces a visible error and
  applies nothing. Summaries are parsed defensively (array accepted
  as-is, string JSON-parsed, anything else → visible error).
  Unresolved targets are counted and reported with a warning (and a
  second warning if nothing applied at all); any exception in the
  handler surfaces as an error notification. The damage maths
  (Damage as rolled, Half halved once incl. area Half Damage,
  Double doubled before shields/DR, Heal) is unchanged from
  v14test21, and lanes B/AL — which exercise the real handler —
  pass unmodified.

### Tests (lane AU)

The lane stubs a message collection whose `delete()` throws
`ChatMessage '<id>' does not exist!` for a message not in the
collection (core's contract) and runs the shipped code: concurrent
double render → HP applied exactly once, one delete, no throw;
stale third render → no-op; rejected redundant delete handled,
other delete errors propagate; unresolvable → stays queued and
retries; missing target / non-GM → queue untouched; distinct
messages independent. For `applyAttack`: all four buttons with
exact amounts against world and unlinked-token targets, JSON-string
summaries, and the four visible-failure cases (missing data,
unparseable data, stale card message, unresolved target).

## Defect 2 — T21 liftoff flag did not appear

### Ruling (TEST59-BOOK-AUDIT addendum, Matt 2026-12-18)

Loading past cargo capacity is ALLOWED, but the moment the load
crosses capacity the system warns immediately and flags the ship:
"Ship no longer capable of liftoff — overweight."

### What v14test70 actually keyed on

`isOverweight` read only the `cargoCapacity` getter, which is built
purely from inheritable attributes: load = SUM of `weight`
attributes (item weights), capacity = FIRST `cargoCapacity`
attribute. It never read `system.vehicle.cargo.value` /
`system.vehicle.cargo.capacity` — the fields the vehicle sheet's
Summary tab displays and edits (`templates/actor/vehicle/
vehicle-summary.hbs`), and the same stored capacity the
`cargoCapacity` change application writes (`module/actor/actor.mjs`).
The prove set the manual fields (Cargo 20, Capacity 10, persisted)
and added a zero-weight crate: item-weight sum 0, no attribute
capacity — no flag anywhere, exactly as the implementation dictated.

### Fix (`module/actor/actor.mjs`, `isOverweight` only)

The flag now fires when EITHER load crosses the effective capacity:
the sheet's stored Cargo value, or the summed item weights. The
effective capacity is the sheet's stored Capacity (what the user
sees; change-driven capacity lands there too), falling back to the
attribute-derived capacity when none is stored. Null/empty means
"not stored"; a capacity of 0 keeps the v14test70 `> 0` guard
(treated as no capacity recorded). Loading is still never blocked;
the consumer (`warnings.mjs`) and the warning text are unchanged.

### Tests (lane AU)

The shipped getter is executed against the full matrix: the prove
case (manual 20 > 10, item sum 0) flags; string-typed sheet fields
flag; npc-vehicle flags; within and exactly-at capacity do not;
item-weight overload against the sheet capacity flags; attribute
capacity alone (nothing stored) flags an item overload; item load
under the sheet's capacity does not flag on a larger attribute
capacity; no capacity anywhere never flags; non-vehicles never flag.

## Test results

- `node offline-tests.mjs` in `staging-v14test71/`: **all lanes
  a–au PASS**; final line "v14test71 offline tests PASS" (run
  twice, same result).
- Lane AU (new) covers both fixes against the shipped code, as
  detailed above.
- Carried pins updated only where they asserted superseded
  behaviour, each with a `v14test71` disclosure comment: the version
  pin; the v14test20 delete pin (unguarded `message.delete()` →
  resolve call + guarded awaited delete); the v14test21
  `if (!targetActor) continue;` pin (→ counted-skip form).
- `node --check` passes on both changed module files.
- ZIP verified: 901 entries; version read back `13.2.7-v14test71`;
  all 480 pack entries byte-identical to test70; only `system.json`,
  `module/swse.mjs` and `module/actor/actor.mjs` differ by CRC.

## Not done / not claimed

- No live Forge run: nothing installed, no world opened, no browser
  used. A disposable-world live prove list is in the staging note;
  T9 and T12 remain NOT EXERCISED live until that prove runs.
- The exactly-once claim is per client (resolution has always been
  performed by the active GM's client); the actor-side message-id
  dedup remains the cross-client backstop, as before.
