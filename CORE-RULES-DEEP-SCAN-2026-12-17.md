# SWSE Core rules deep scan — functional authority (2026-12-17)

Private code-audit synthesis of Matt's owned core, in own words. This is a
pointer/formula audit, not a rulebook substitute: no book prose, reproduced
tables, stat blocks, catalogs, or complete species/feat/talent/power/item
lists. Named-item, class-table, DC and price data must be checked on the cited
page in Matt's copy before coding.

## Source, method, coverage, gaps

- Copy: `SW_Saga_Edition_Core_Rulebook.pdf`, 334 PDF pages, 38,822,281 B,
  MD5 `3084b6284f4926f903ce08e23f13a375`; Drive copies byte-identical
  (ERRATA-2026-12-17.md). Composite PDF: book plus inserted web/errata material.
- Lanes viewed every page PDF 1-295 rendered: lane1 PDF1-64, lane2 65-123,
  lane3 124-171, lane4 172-233, lane5 234-295. Errata lane read PDF49-55 and
  296-334. Lane files: `core-scan-lane1.md` … `core-scan-lane5.md`.
- **Lane5 limit (honest):** PDF234-295 is coverage/pointers only, no rule
  values. In this synthesis only two lane5 pages were re-viewed for terse audit
  checks (stacking sidebar PDF249/printed241; gravity PDF264-265/256-257).
  Astrogation, encounters/XP awards, hazards, beasts, nonheroic, archetypes
  and other species are pointers only below — values not transcribed.
- Folios: PDF2-48 = printed+1; insert PDF49-55; PDF56 onward = printed+8.
  Citations below are printed pages unless PDF is stated.
- **p.287 character sheet absent:** PDF295 is back cover; PDF294 printed286 is
  index. Sheet layout unverified.
- Named-item data not transcribed anywhere: equipment, vehicles, droids,
  prestige/sample stat blocks, planets, era characters. Pack/compendium data
  in test59 was not decoded, so data-driven progressions are not verified here.
- Authority order: official Wizards errata **E08** (Oct 2008, PDF305-310) and
  official clarifications **C08** (PDF311-313) override/clarify printed core;
  flagged inline as [E08 p.X] / [C08 p.X]. Community compilations, forum FAQ,
  and the fan stat-block document (PDF314-319) are reference only, never used
  as authority here. Enhancements/house rule are separate at the end.
- "Silent" = no governing passage found in the lanes viewed; "ambiguous" =
  passages conflict or a term is undefined. No community ruling fills a gap.

## Introduction and creation (pp.6-15)

- Uncertain action: d20 + modifiers; meeting target succeeds (p.9).
- Creation order: generate scores, species, class, assign then species
  adjustments, derived stats, trained skills, feats, talent, credits/gear,
  identity (pp.13-15). Heroes normally start 1st level in a heroic class.
- Preview formulas for defenses/threshold/attack/skills are superseded in
  detail by Chapters III-IV and IX; headline defense formulas omit species/misc
  terms (lanes 1,3).

## I. Abilities (pp.16-19)

- Six abilities; modifier `floor((score-10)/2)`, uncapped (p.18).
- Generation methods and reroll gate p.17; planned-generation budget/costs and
  fixed package p.18 (check page; audit check only in TEST59 file).
- Permanent score changes propagate retroactively (HP, trained skills/
  languages, powers per Force Training instance) (p.19). Temporary changes:
  silent in lane1. Two different scores +1 at character levels divisible by 4
  up to 20 (pp.19,36-37).

## II. Species (pp.20-33)

- Adjustment/language tables p.22, entries pp.23-33 — not reproduced. Results
  above 18/below 3 allowed. Language capability needs speak/read/write flags;
  extra languages from Intelligence bonus only (p.22).
- Core heroic species Medium speed 6 except Small Ewok speed 4; Small Reflex/
  Stealth/carrying effects p.26. Some have swim speed: multiple modes needed.
- Data-model warnings: conditional bonus feats (trigger trained later/lost:
  silent), primitive loss of certain 1st-level proficiencies (multiclass case
  silent, p.26), rerolls that force second result vs keep better, natural armor
  stacking with armor bonus (p.31), conditional weapon familiarity.
- No species prerequisite for heroic class/talent here; era availability p.23 is
  narrative. [C08 pp.27/32/285] named species weapon-familiarity clarifications.

## III. Heroic classes (pp.34-55)

- Level types: class, character, heroic (heroic+prestige only) (p.36). BAB
  summed across classes; full vs three-quarter progressions in class tables
  pp.38-51 (Noble table typesetting fault mid-teens). [E08 p.38] BAB is attack
  only, never damage — resolves p.38 vs p.36 conflict.
- Damage level bonus conflict remains in print: p.36 says half character level,
  p.145 half heroic level; E08/C08 do not settle it (see Combat).
- XP/feat/ability cadence table p.37 (not reproduced); talent odd / bonus feat
  even class levels; talent sourced from granting class (Force substitution
  pp.85,100); no repeat unless entry allows. Trained-skill bases p.38, minimum
  1 total trained skill pp.57-58. Level 21+, XP loss, retraining: silent.
- HP: first heroic class starting total by class + Con modifier once; later
  class die + Con, **at least 1 per new level** (pp.13,37). Class dice/tables on
  class pages. No starting-total floor stated.
- Defenses: 10 + heroic level (armor bonus substituted in Reflex if worn, not
  choose-higher) + ability + best-only class bonus + specific terms (pp.13-14,
  36,145-146). Class bonuses do not stack. [E08 p.51] Soldier 1st-level class
  bonuses confirmed +1 Reflex/+2 Fortitude. [E08 pp.38/59/62] Jedi class skills
  add Jump/Mechanics.
- Threshold Small/Medium = Fortitude (p.14); larger size additions p.146.
- Five classes: starting feats/credits/trees pp.38-53, not listed. Prerequisite-
  gated starting feats not gained if unmet; later grant silent. Lightsaber
  construction gate conflicts Jedi 7 (table) vs seven heroic levels (p.40).
  Gambling subsystem p.47. Talent errata: [E08 p.40] Resilience, [E08 p.41]
  Block/Deflect area/ally, [E08 p.44] Wealth and [E08 p.47] Hyperdriven class
  level, [E08 p.46] Fool's Luck competence, [E08 p.52] Stunning Strike damage-
  roll trigger. [C08 p.36] unspecified talent "class level" = combined levels
  in classes granting access. [C08 p.41] sensing Dark Side / Lightsaber Throw;
  [C08 p.52] Harm's Way.
- Force Points per level `5+floor(character level/2)`, unspent lost (class
  sections; pp.92-93; prestige may grant more).
- Multiclass (pp.54-55): new class gives BAB, best-only defense bonuses, class
  skills list, die HP, talent, one starting feat; not rest of starting feats,
  tripled HP, credits, or trained skills. Silent: damaged levelling current HP,
  deleting/reordering/interleaving levels, first-class reconstruction, classless
  or nonheroic/beast-first heroes. Acquisition order is load-bearing.

## IV. Skills (pp.56-77)

- Check `d20+floor(character level/2)+ability+misc`, +5 trained (pp.57-58).
  Condition penalties come from p.148, not the skill formula. DC equal succeeds;
  opposed tie: higher modifier, then reroll (p.58).
- Trained-only skills/applications pp.61-62. Conflict: pp.57-58 imply Use the
  Force untrained ban; p.62/77 specific entry allows Force-Sensitive untrained
  use of unmarked applications. E08/C08 do not remove this conflict.
- Take 10/20 conditions and per-skill exceptions pp.60-77; cooperation DC10 aid
  +2 each, no take 10 on aid (p.61); ability check = d20+ability only.
- Armor check penalty only if nonproficient: light -2/medium -5/heavy -10 to
  flagged skills and attacks; loss of special equipment bonuses (pp.61,82,132).
  Flagged set pp.62/132 — Pilot is not flagged.
- Per-skill DCs/actions/defense targets pp.62-77 not reproduced; model needs
  DC, opposed, defense, tiered, persistent-condition and tool/attitude gates.
  Errata touchpoints: [E08 p.62] Acrobatics, [E08 p.68] Jump Down,
  [E08 pp.69-70] Mechanics jury-rig/aid, [E08 p.73] concealed draw,
  [C08 pp.72-73] Ride/Stealth actions, [C08 p.77] Use the Force applications.
- Initiative is a skill, ACP-flagged; pilot vehicle size modifier, trained Pilot
  substitution in vehicle combat (pp.68,71-72,169-170).

## V. Feats (pp.78-89)

- Prerequisites are live: lost prerequisite = feat unusable until regained, not
  deleted; same-level prerequisite allowed (p.79). Prerequisite types in entries
  exceed p.79 list (size, trait, non-droid, parameterized proficiency).
- Repeat/parameterization only where stated; chosen skill/weapon/group is identity.
- Weapon nonproficiency -5 attack (pp.84,89,120); exotic per weapon.
  [C08 p.119] group qualification vs benefit only if proficient; [C08 p.120]
  unarmed/natural light simple, everyone proficient; [C08 p.89] Weapon Focus.
- Extra-damage exclusion groups; dual/Double/Triple penalties pp.84,89,154-155;
  mixed-source exact arithmetic ambiguous in lane2, cumulative sources p.154.
- Dodge bonuses stack, lost with Dex bonus to Reflex (pp.84,86).
- Unarmed base dice only Small/Medium/Large in feat chain p.86 (equipment/combat
  Small/Medium pp.123,163); Gargantuan/Colossal and below-Small progression silent.
- Improved Damage Threshold +5 repeatable (p.86). Rage matrix vs entry value
  conflict pp.80/84, not settled in E08/C08 summary.
- Errata: [E08 p.82] Acrobatic Strike/Burst Fire, [E08 p.85] Force Training each
  taking 1+Wis modifier, [E08 p.88] Rapid Shot/Strike prerequisites removed with
  low-ability penalties, [E08 p.89] Whirlwind targets, [C08 p.83] Cleave adjust.

## VI. The Force (pp.90-107)

- Force Points: start 5; level pool above; roll boost best of level-banded dice;
  generally one per round unless noted; death avoidance exception p.146.
  [E08 p.93] regaining spent power is a reaction (resolves p.93 vs p.96).
  [E08 p.96] natural 20 activation regains all spent powers at end of turn.
- Dark Side Score 0 to Wisdom score; dark descriptor +1; atonement limits
  pp.93-95. Wisdom later dropping below score: silent.
- Suite is copies/uses, duplicates allowed; power spent on success or failure;
  tiered check sets maximum tier, lesser allowed (p.95). Refresh after combat +
  rest, natural 20, Force Point, talents (p.96). Descriptors p.96 plus
  [E08 p.96] new telekinetic descriptor and named powers (cover/concealment).
- Per-power values pp.96-100 not reproduced. Errata overrides must be read in
  E08 before coding a named power: [E08 pp.96-100] Battle Strike, Grip, Disarm,
  Slam, Stun (Fortitude), Thrust, Move Object, Surge, Disciplined Strike,
  Telekinetic Power/Savant; [E08 p.102] Force Point Recovery deletion;
  [C08 pp.97,100] Disarm/Lightning/Rebuke/Sever/Vital Transfer;
  [C08 pp.40/101/214/223-224] Force skill substitutions general.
  Size Fortitude bonuses vs certain powers are in E08, not a general size rule.
- Force talents may substitute whenever a talent would be gained, prerequisites/
  tradition membership permitting (pp.85,100). Techniques/secrets immutable once
  selected (pp.101-103); percentage rounding silent. Traditions pp.104-107 are
  membership/narrative gates, not numeric-only.

## VII. Heroic traits and Destiny (pp.108-115)

- Age bands/adjustments p.110 not reproduced; cumulative, no score below 1 from
  aging; store base + category. Appearance/background descriptive.
- Destiny optional, heroic only; points accumulate to character level if unspent;
  spend categories p.113; transfer only on fulfillment, max 1 per ally.
  [E08 p.113] act out of turn once per encounter. Silent/ambiguous: per-round
  Destiny limit, late destiny retroactive points, destiny bonus stacking beyond
  p.241 typed-bonus rule.

## VIII. Equipment (pp.116-141)

- Money/licensing/black market pp.117-119; restriction table p.119 not reproduced.
- Proficiency by group, exotic per weapon; nonproficient -5; relative weapon size
  light/one-handed/two-handed/too large (pp.119-120). Lightsabers ignore DR unless
  noted, SR still applies (p.119).
- Range bands/penalties p.129: canonical Heavy/Pistols/Rifles/Simple/Thrown only,
  penalties 0/-2/-5/-10; no Exotic row, beyond long no band. Printed accurate/
  inaccurate undefined — **[E08 pp.126-127] defines them**: accurate = no short-
  range penalty (label/category not said to become point-blank), inaccurate =
  cannot fire long; named weapons on that errata page. [E08 p.120] stun = normal
  damage, ranged stun max 6 squares unless noted; [E08 pp.122-123,126-128] stun
  columns/exceptions and sporting rifle fix. [C08 p.120] one non-default setting
  at a time; [C08 p.128] bowcaster rifle ranges; [C08 p.129] ion item wording.
- Category reduction in core is band/category, not weapon-group ladder: Far Shot
  p.85 (short/medium/long considered one less; point-blank-benefit and beyond-long
  ambiguous/silent) and aimed targeting scope p.140.
- Armor pp.131-133: armor bonus substitutes heroic level in Reflex; Fortitude
  equipment bonus if listed; max Dex caps Dex bonus; medium/heavy speed
  floor(3/4), heavy run x3; ACP nonproficiency only, Reflex armor bonus not denied.
- General gear pp.133-140 item data only; computer Will 15+Int modifier (p.134);
  medpac limits p.138; cybernetics p.137. [C08 p.137] cross-reference fix.
- Load pp.140-141: heavy at **equals or exceeds** `(Str/2)^2` kg; -10 listed
  skills only, speed floor(3/4), run x3. Lift and strain capacities on p.141;
  strain = lose Dex bonus, 1 square/round full-round; no speed-0 tier stated.
  Size carrying multipliers p.141; whether heavy threshold itself is multiplied
  not explicit. Armor-or-load speed wording supports one reduction, no explicit
  non-stacking sentence (pp.140,159).

## IX. Combat (pp.142-163)

- Surprise/flat-footed pp.143,149-150: lose Dex bonus, keep penalty (p.145);
  duration wording conflicts (acting vs first regular turn); all-unaware edge
  conflicts. Dodge lost with Dex bonus (pp.84,86). No flat-footed override concept.
- Round/actions p.144; downgrade only. [C08 p.144] one reaction per trigger,
  reactions after trigger; [C08 p.144] crit negation; [C08 p.153] draw includes
  activation if proficient; [C08 p.156] involuntary movement no AoO;
  [C08 p.162] Ready replaced.
- Attack hit at >= Reflex; natural 20 auto hit/crit double, natural 1 auto miss
  (pp.144-145). Double-damage method/bonuses silent. Melee/thrown/ranged damage
  p.145 uses half heroic level (cf p.36 character); hit at least 1; two-handed
  double Strength bonus if any, not light; negative handling not explicit.
- Defenses/size Reflex modifiers pp.145-146; nonliving Fortitude uses Strength;
  helpless Dex treated 0; unconscious Wis 0 for Will.
- Threshold = Fortitude + larger-size addition; **equality >=** for condition
  step, death/destruction at 0, objects, ion, stun (pp.146,148,151,159-163).
  Second wind amount/limits p.146; death/unconscious/healing pp.146-148.
- Condition track pp.148-149: numeric steps to defenses and attack/ability/skill
  checks; half speed at -10 step; last step helpless/unconscious/disabled with
  **no numeric penalty**. Recover 3 swift for +1; persistent conditions typed.
  Vehicle penalties cumulative with occupants' personal penalties.
- Actions pp.150-155 not catalogued here. [E08 p.152] Charge replaced;
  [E08 p.154] Aim no area benefit. Full attack: extra sources cumulative, targets
  declared per roll, two-weapon/double/Double/Triple penalties pp.154-155;
  three+ weapons alone still one two-weapon extra.
- Area: [E08 p.155] one roll, modified 10+ vs every Reflex, natural 20 hits all
  but area crits never double. [E08 p.157] cover/improved cover area protection
  and centre-vs-attacker judging. Autofire/burst, concealment, cover +5/+10,
  total cover pp.155-158.
- DR p.158: **multiple DR do not add**; single most beneficial for damage type.
  SR before DR p.161. Threshold vs raw/post-reduction damage: silent.
- Grid: diagonal counts 2 each (p.158); cover/sight corner/any-point tests
  pp.157-160; fighting space Small/Medium 1, Large 2, Huge 3, Gargantuan/Colossal
  unnumbered, Tiny- silent (p.159). No centre/nearest/footprint distance
  algorithm, height/tall-token rule, or multi-square distance origin — UX/geometry
  decision, with diagonal-as-2 as book counting constraint.
- Ion/stun pp.159-163: half damage to HP in general text, pre-halving >= threshold
  = -2 steps, 0 HP = -5/unconscious or disabled; stun creatures only, blaster
  6-square cap. Conflicts/silences: ion item/cybernetics full-damage wording
  (pp.129-130,137) vs general half; rounding; SR/DR order; -2 vs ordinary -1;
  area miss-half; kill/destroy at 0. E08/C08 stun/ion items above do not settle
  these.
- Shields p.161: droids/devices/vehicles SR; damage reduced by SR first; SR drops
  5 when damage **exceeds** SR; recharge 3 swift + check +5 to max. Droid chapter
  p.197 says equals-or-exceeds — internal conflict. Personal shields, charges,
  activation limits, multiple SR stacking: silent in core lanes.
- Reach Small/Medium 1; larger unnumbered; Tiny- must enter space (p.161).
  Prone, delay, squeezing pp.161-162; squeezing cost silent.

## X. Vehicles (pp.164-183)

- Scales, types, Colossal grades pp.165-167; vehicle size Reflex modifiers p.166
  (Medium- silent). Weapon attack = d20 + gunner BAB + vehicle Int modifier +
  range; bands by type/scale p.168 not reproduced. [E08 p.167] no auto-crit effects
  unless expressly vehicle weapons; [C08 p.168] damage multiplier includes half
  heroic level and misc inside multiplier.
- Ref = 10 + Dex + size + (armor OR pilot heroic level, pilot choice); **Fort =
  10 + Strength modifier only**; no Will; HP listed; threshold = Fort + size
  addition; equality condition step (pp.168-169). [E08 p.169] occupants take half
  excess over threshold; [E08 p.173] collision threshold reduction;
  [E08 p.172] increase speed attempt limit. DR/SR/armor listed values, no derivation
  in chapter; DR mechanics p.158, SR p.161.
- Crew p.169: singleton pilot/copilot/commander/system operator/chief engineer;
  **gunners plural by positions**; other crew/passengers open-ended; one character
  may hold several roles; role-change constraint. No backup-crewman station.
- Initiative pp.169-170: per character, or per vehicle using pilot modifier;
  trained Pilot may substitute Pilot; size always, vehicle Dex for pilot. No
  uncrewed vehicle initiative stat.
- Actions, batteries, dogfight, collisions, ordnance, tractor pp.170-175 — check
  pages; collision dice/crew-quality numbers not reproduced (crew quality audit
  check p.174 in TEST59 file). Cargo = capacity amount, carried craft/payload
  separate; no cargo inventory/pack destination. Astromech bays are ship-specific;
  no generic Core Droid Socket system. No upgrade/emplacement point budget in lane4.
- Catalog pp.175-183 field audit only.

## XI. Droids (pp.184-203)

- Type substitutes species; no Constitution; custom/stock routes, size table p.187
  not reproduced. Traits/immunities/inhibitors/recharge pp.187-188; destroyed
  wording p.188 uses exceeds threshold (cf p.146 >=). [C08 p.186] starting systems
  weightless for capacity; [E08 p.186] Small- accessory weight; [C08 p.188] no Con
  skill bonus / Con prerequisites; [C08 p.192] reprogramming talents per actual class.
- Systems: locomotion plural, speed per system, stationary cannot move; appendages
  (damage by size x type p.190); processors; accessories pp.188-197. [E08 p.191]
  synchronized fire +5. No Droid Socket accessory, no upgradePoints; limits are
  cost/weight/size/checks.
- Built-in vs worn armor bonuses do not stack; built-in no speed penalty, ACP by
  class negated by proficiency, max Dex applies, heavy run x3 (pp.193-196). Winner
  when both present and worn-rule application: silent.
- Shield generator singular, size-gated SR, damage >= SR drops 5, recharge p.197
  (conflict p.161 exceeds). Multiple generators/SR-vs-DR order in chapter: silent
  (combat SR before DR p.161). No charges; operating hours instead.
- Sample droids pp.198-203 shape only. [E08 pp.198-201] named stat corrections,
  including replaced droideka block — use insert, not reproduced here.

## XII. Prestige classes (pp.204-225)

- Optional, requirements before first level; gates include level/BAB, trained
  skills, feats, talent counts, power/technique, tradition, flags, Dark Side =
  Wisdom with loss/restore. No ability/species/base-class gate in core lane4.
  [E08 pp.206-235] minimum level, not minimum heroic level, throughout.
- Per-class dice/BAB/defenses/trees pp.206-225 not listed. Force Points usually
  6+half character level, advanced Force classes 7+half.
- Gated-relevant: Greater Penetrating Attack treats DR 10 lower and **replaces**
  Penetrating (Elite Trooper, pp.211-212); no DR floor stated. Dodge stacking
  Ace Pilot. Errata: [E08 p.207] Juke, [E08 pp.208,216] Hunter's Mark/Debilitating
  Shot, [E08 p.216] Gunslinger pistols/rifles, [E08 p.220] Serenity.

## XIII-XVI. Gazetteer, GM, eras, allies (PDF234-294; pointers)

- XIII Gazetteer PDF234-245: planets not listed; travel/astrogation PDF245 is the
  automation page (values not transcribed). [E08 p.228] Bespin, [E08 p.234] Rodia.
- XIV Gamemastering PDF246-265: stacking sidebar PDF249/printed241 — terse check:
  same-descriptor bonuses best only, unnamed stack, circumstance/dodge exceptions,
  penalties stack. Encounters/CL PDF255, XP/rewards PDF256-257, hazards PDF260-264,
  gravity PDF264-265, visibility PDF265: pointers only except gravity audit check
  in TEST59 file. [C08 p.247] encounter CL clarification; [E08 p.255] falling.
- XV Eras PDF266-279: background and named character statistics, not reproduced.
  [E08 pp.261-271] named stat corrections — use insert.
- XVI Allies PDF280-293: beasts PDF281-285, nonheroic PDF285-286, archetypes
  PDF286-292, other species PDF292-293. Classless HP: no passage in lane5; HP sits
  in beast/nonheroic class sections. [E08 p.278] nonheroic Ride; [E08 pp.281-284]
  archetype corrections. Index PDF294; back cover PDF295; p.287 sheet absent.

## Enhancements, conversion, house rule — separate layer

- Official enhancements (not errata, do not override): Tech Specialist web
  enhancement PDF49-55 and duplicate PDF299-304; Devaronians PDF296-298.
  Content not merged above; implement only if Matt adopts it, from those pages.
- **House rule, unofficial:** Tech Specialist interpolation PDF302 credited
  "mls & rlw" — explicitly not official; do not implement as rules.
- Official Conversion Guide PDF320-334: revised-to-Saga guidelines, not Saga errata.
- Supplement errata existence verified for five books in ERRATA file; contents not
  extracted. Jedi Counseling not retrieved — gap. Threats stat document community.

## Cross-cutting conflicts to keep open

BAB damage resolved by E08; still open: half character vs heroic damage bonus,
Use the Force untrained, lightsaber gate, flat-footed duration, ion full vs half,
SR equality p.161 vs p.197, droid destruction exceeds vs >=, crit doubling method,
threshold raw vs post-reduction, armor/load speed stacking sentence, rage value,
held-object Reflex double-10 (p.151), persistent-condition scope (p.149).
