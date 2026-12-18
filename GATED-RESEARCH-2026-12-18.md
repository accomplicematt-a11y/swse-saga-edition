# SWSE gated-item research — 2026-12-18

Method per Matt's standing instruction (2026-12-18): check (1) project
ERRATA-2026-12-17.md and TEST59-BOOK-AUDIT-2026-12-17.md, (2) the SWSE wiki
(Miraheze first, Fandom second), (3) official errata/clarifications and
reputable community sources. SETTLED = a standing resource answers it.
UNRESOLVED = nothing found settles it; goes back to Matt. A pattern or
plausible inference is not counted as a ruling.

---

## T16 — First-level ordering / Intelligence-increase trained skill

**Main question: SETTLED.** When a character's Intelligence modifier
permanently increases, the new trained skill is chosen from the character's
combined list of class skills — the union of the class-skill lists of every
class in which the character has levels. There is no per-class split and no
restriction to the class that granted the level.

- Core text as carried by both wikis: the Int-increase rule grants "one new
  Trained Skill (chosen from his list of Class Skills)" (Fandom, Intelligence
  article, https://swse.fandom.com/wiki/Intelligence).
- A character's "list of Class Skills" is the combined list: "Every time a
  character picks up a new Heroic Class, their list of Class Skills grows to
  include those of the new class" (Miraheze, Class Skills article,
  https://swse.miraheze.org/wiki/Class_Skill); Fandom's Multiclassing article
  states the same and gives the Skill Training parallel: the feat's skill
  "may be chosen from the Class Skills of any Class in which you have levels"
  (https://swse.fandom.com/wiki/Multiclassing).
- Official clarification agrees for the feat route: Jedi Counseling 102
  (Gary M. Sarli, WotC web column): "You can learn new trained skills later
  on by taking the Skill Training feat, and you can use this feat to become
  trained in any class skill for any of your classes" (soldier/scout Survival
  example). The Int-increase text draws on the same "your class skills" pool.
- Project files already had the pieces: core-scan-lane1 (pp.19/37 grant the
  skill on a permanent Int increase; Skill Training expressly allows any
  class held, p.54; the Int text "just says class skills") — the wiki framing
  above resolves which list that is: the character's combined list.

**Sub-cases: UNRESOLVED.**
- Conditional bonus feats triggered after creation (e.g. a species'
  Conditional Bonus Feat — Skill Focus if skill X is trained — when X becomes
  trained later via Skill Training or an Int increase): no book passage,
  errata entry, wiki article, or Jedi Counseling item found that says
  whether the feat is granted then. (A community character-tool changelog,
  SagaForge, implements it as "works with skills trained via the Skill
  Training feat" — tooling practice, not a ruling.)
- Gated starting feats in edge cases (e.g. primitive species taking a later
  multiclass starting feat; the book bars only the 1st-level grant): project
  lane1 already recorded the book as silent; nothing in E08/C08 errata or the
  wikis addresses it. General feat timing is answered (same-level
  prerequisite gain allowed, core p.79) but that does not cover these gates.

## T21 — Vehicle cargo

**Separation: SETTLED.** Cargo Capacity, Carried Craft, and Payload are
three distinct stat-block fields, in the core book and every supplement
block checked.

- Core field definitions (pp.174–175, via project core-scan-lane4): cargo
  capacity is "amount it can carry"; carried craft is its own field;
  payload is a separate line, absent if none.
- Published blocks keep them separate throughout, e.g. Miraheze
  Dreadnaught-class: "Cargo: 9,000 Tons; Consumables: 2 Years; Carried
  Craft: 12 Starfighters" (https://swse.miraheze.org/wiki/Dreadnaught-Class_Heavy_Cruiser).
- Starships of the Galaxy's modification economy operates on Cargo Capacity
  alone: stock-ship base values list Cargo Capacity as a tradable category
  (worsen by 25%/50% to gain Emplacement Points; EP can buy additional cargo
  capacity) — carried craft and payload are not part of that trade
  (Miraheze, Stock Starships, https://swse.miraheze.org/wiki/Stock_Starships).

**Enforcement: UNRESOLVED.** No source found — core, Starships of the
Galaxy, either wiki, or the project errata file — states any mechanic,
penalty, check, or consequence for loading a vehicle beyond its cargo
capacity. The capacity figure is descriptive data everywhere it appears.
Any enforcement behaviour in the build would be invented, so this goes back
to Matt. (Project errata file concurs: vehicle Cargo — "nothing in
E08/C08.")

## T24 — Flat-Footed

**UNRESOLVED (both parts), narrowed as follows.**

- Duration conflict stands in print and no standing resource reconciles it:
  p.143 (Combat Sequence): "Once combatants act, they are no longer
  Flat-Footed." p.149 (Flat-Footed entry): "You remain Flat-Footed until
  your first regular turn in the Initiative Order." Both wikis reproduce
  both passages side by side without flagging or resolving the difference
  (Miraheze Combat Sequence, https://swse.miraheze.org/wiki/Surprise_Round;
  Miraheze Defenses, https://swse.miraheze.org/wiki/Defenses; Fandom Combat
  Sequence, https://swse.fandom.com/wiki/Combat_Sequence). The project
  errata file has no entry on it, and no Jedi Counseling/FAQ reconciliation
  was found. The two texts differ for an aware combatant who acts in the
  surprise round: p.143 ends flat-footed when they act; p.149 keeps it
  until their first regular turn. Community practice merges the two —
  richterbelmont10's Combat & Skills Summary (v3.0/v4.2, citing pp.143,
  149): "All combatants are flat-footed … until they act on their first
  turn" — but that is a community summary, not a ruling. What is NOT in
  dispute anywhere: flat-footed applies only when the battle begins with a
  surprise round; with no surprise round nobody starts flat-footed.
- Manual flat-footed override: no rules source of any kind addresses a
  manual override — it is not a rules question in any book, errata, or wiki.
  The project errata file notes the E08 stat-block flat-footed values are
  test data, "not an override mechanism." Whether the build offers a manual
  override is a UX decision for Matt.

## T28 — Autosize / fighting space for Tiny, Gargantuan, Colossal

**SETTLED.** The full size table is numbered; the audit's gap came from the
p.159 prose, but the book's size table (reproduced identically by both
wikis) fills every category:

| Size | Fighting Space |
|---|---|
| Fine / Diminutive / Tiny | <1 square (share a square; must enter a target's space to attack it) |
| Small / Medium | 1 square |
| Large | 2×2 |
| Huge | 3×3 |
| Gargantuan | 4×4 |
| Colossal | 6×6 or larger (per-creature value) |

- Miraheze, Fighting Space / Threatened Areas article (sourced to the Core
  Rulebook): https://swse.miraheze.org/wiki/Threatened_Areas — table gives
  Gargantuan 4x4, Colossal "6x6+ Squares", Fine/Diminutive/Tiny "<1 Square",
  and the rule that a Fine, Diminutive, or Tiny creature must be in your
  space to attack you.
- Fandom, Fighting Space article: same table
  (https://swse.fandom.com/wiki/Fighting_Space).
- Corroboration from a supplement template: the Chrysalis Beast template
  (Galaxy at War) restates "Large, 2x2; Huge, 3x3; Gargantuan, 4x4;
  Colossal, 6x6" (Miraheze, Category:Chrysalis Beasts).
- Corroboration from stat-block data: published Colossal blocks carry
  per-creature spaces at or above 6×6 (e.g. Rogue Shadow: Fighting Space
  12x12 squares at character scale), consistent with "6x6+" being a floor,
  not a fixed value.

Build implication: autosize can use 4 (Gargantuan) and 6 (Colossal
minimum, overridable by the creature's own listed fighting space), and
<1-square handling for Tiny and below.

## T32 — Range reduction (canReduceRange)

**SETTLED on every sub-part.** In SWSE rules, range reduction is always a
shift of range *category* (Point-Blank → Short → Medium → Long), never a
shift of weapon group.

- Far Shot feat (Core p.85): "the Range category is considered one less"
  (Miraheze, https://swse.miraheze.org/wiki/Far_Shot).
- Targeting Scope (Scum and Villainy upgrade): "reduces the Range by one
  category (for example, from Medium to Short Range)"; requires Aim
  (Miraheze, https://swse.miraheze.org/wiki/Targeting_Scope).
- Great Shot talent (Gunner tree, Starships of the Galaxy): "treat the
  distance to the target as though it were one Range category less"
  (Miraheze, Gunner Talent Tree).
- E-Web Missile Launcher (weapon text): spend two Swift Actions to "treat
  the Range to the target as though it were one step shorter (Short becomes
  Point-Blank, Medium becomes Short, and so forth); this benefit stacks
  with the effect of the Far Shot feat" — reduction floors at Point-Blank;
  no category below Point-Blank exists (Miraheze,
  https://swse.miraheze.org/wiki/E-Web_Missile_Launcher).
- The weapon-group ladder (Heavy → Rifle → Pistol → Thrown) exists in
  exactly one place and is a different mechanism: Scum and Villainy's
  *stripping* rule, where "Reduce a ranged weapon's Range by one step"
  reclassifies the weapon's range increments to gain an upgrade slot
  (Miraheze, Equipment Upgrades). It is not an in-combat range-reduction
  effect and does not belong in a `canReduceRange` effect flag.
- Exotic weapons: no exotic range table and no exotic-specific reduction
  rule exists. Each exotic weapon's own text assigns it a standard group's
  increments ("treated as a Pistol for the purposes of determining the
  weapon's Range" — CR-1 Blast Cannon, Force Unleashed CG; "treated as a
  Thrown Weapon for the purpose of determining Range" — Massassi Lanvarok,
  KOTOR CG). Category-reduction effects then apply normally.
- Beyond Long: Long is the maximum range category; a target beyond a
  weapon's Long increment is out of range, full stop (Miraheze, Ranged
  Attacks: "The maximum Range of a ranged weapon depends on the weapon
  used," categories end at Long). Inaccurate weapons cannot use even Long
  (E08 errata pp.126–127, already in the project errata file).
- Point-blank benefits: reduction changes penalties only, never the actual
  distance, so it cannot confer point-blank benefits. Jedi Counseling Q&A
  (official WotC column, archived on both wikis' Far Shot / Targeting Scope
  / Accurate pages): "The use of a Targeting Scope does not change how far
  your target is from you, so … attack[ing] a target that is 50 squares
  away does not give you the +1 bonus … you would receive if the target
  were within 30 squares." The same Q&A gives the full stacking table for
  Accurate weapons with Far Shot and/or scope aim (Accurate removes the
  Short penalty only; with both Far Shot and an aimed scope, an Accurate
  weapon attacks at Long with no penalty).

## T12 remainder — shield stacking, personal shields, charges/activation

(The SR-drop trigger part of T12 was settled separately: Matt confirmed
specific-beats-general on 2026-12-18 — see TEST59-BOOK-AUDIT addendum.)

**Personal shields: SETTLED.** They exist with complete rules in the
Knights of the Old Republic Campaign Guide — "Energy Shields":

- Personal shield generators (worn on forearm/upper arm) granting SR 5, 10,
  15, 20, 25, or 30, typed as Light/Medium/Heavy armor for proficiency.
- "Functions exactly as normal shielding"; protects only against Energy
  damage — any other damage type bypasses the SR entirely.
- Source: Miraheze, Energy Shields,
  https://swse.miraheze.org/wiki/Energy_Shields.

**Charges / activation limits: SETTLED, per system** (each shield system
carries its own limits; there is no universal charge rule):

- KOTOR CG Energy Shields: activated as a Swift Action; typically 5
  charges; can be activated only once per encounter; each activation
  consumes one charge and lasts through the end of the encounter
  (Miraheze, Energy Shields).
- Scum and Villainy armor Shield Generator (SR 5/10 upgrade): Swift Action
  on/off; operates 10 rounds on a standard Energy Cell (Miraheze, Shield
  Generator, https://swse.miraheze.org/wiki/Shield_Generator).
- Core vehicle/droid shields: active/inactive state via the Raise/Lower
  Shields action; no charges (project core-scan-lane4, p.172 area).
- Force Shield (Force Unleashed CG Force power): temporary SR that
  "cannot be recharged by any means" — an explicit per-effect exception
  (Miraheze, Force Shield).

**Shield stacking: UNRESOLVED.** No source found — core, any supplement
checked, either wiki, errata, or Jedi Counseling — addresses a target having
two SR sources at once (e.g. KOTOR energy shield plus an armor Shield
Generator, or Force Shield over a droid's generator). Every text speaks of
a target's single "Shield Rating," and starship shields are a single
purchased system (Starships of the Galaxy), but no text states "SR does not
stack" or "use the highest." Per the no-pattern-as-ruling rule, this goes
back to Matt rather than being inferred. The project errata file concurs:
"Shield stacking … untouched by errata."

---

## Summary for Matt

SETTLED: T16 main question (combined class-skill list); T21 separation
(cargo / carried craft / payload are distinct fields); T28 (full fighting-
space table incl. Gargantuan 4×4, Colossal 6×6+, Tiny and below <1 square);
T32 (category-step reduction; group ladder is only the stripping rule;
no point-blank benefits from reduction); T12 personal shields and
per-system charges/activation limits.

UNRESOLVED (need Matt): T16 sub-cases (conditional bonus feats triggered
after creation; gated starting feats in multiclass/primitive edge cases);
T21 cargo-capacity enforcement (no mechanic exists anywhere); T24
flat-footed duration conflict (pp.143 vs 149) and manual override;
T12 shield stacking (two simultaneous SR sources).
