# SWSE Core deep scan — lane 1 (PDF 1–64)

Private code-audit analysis of Matt's owned copy
`SW_Saga_Edition_Core_Rulebook_pdf.pdf` (334 PDF pages, 38,822,281 bytes,
MD5 `3084b6284f4926f903ce08e23f13a375`, re-verified before rendering).
Rendered PDF 1–64 at 140 dpi to `.books/core-ocr/lane1/` and viewed every
page image individually. Own words only; no book prose, reproduced tables,
stat blocks, complete species-trait lists, bonus-feat/class-skill lists, or
talent text. Short functional formulas/values only where code must be
audited. Where a full table/list is the authority, its page is cited instead
of copying it.

## Folio verification

- PDF 1 is the cover. PDF 2–48 = printed 1–47 (**PDF = printed + 1**);
  printed folios visible from p.2 onward, with unnumbered title/art/chapter
  openers falling exactly in sequence (title 1, art 4, Introduction 6,
  Abilities 16, Species 20, Heroic Classes 34).
- PDF 49–55 is an inserted seven-page web enhancement, not book pages.
- PDF 56 resumes at printed p.48, so PDF 56–64 = printed 48–56
  (**PDF = printed + 8**). Printed 56 is the unnumbered Skills opener.
- No missing, duplicated, or illegible book page in this range. A few
  typesetting faults are noted below (notably the Noble BAB column, p.43).

## Page coverage log

| PDF | Printed | Type / subject |
|---:|---:|---|
| 1 | — | Cover |
| 2 | 1 | Title page, unnumbered |
| 3 | 2 | Credits / publication data |
| 4 | 3 | Contents |
| 5 | 4 | Art, unnumbered |
| 6 | 5 | Foreword, no rules |
| 7 | 6 | Introduction opener, art |
| 8 | 7 | Introduction: setting and roleplaying overview |
| 9 | 8 | Characters, materials, dice notation, eras |
| 10 | 9 | Core mechanic, GM/heroes, sessions |
| 11 | 10 | Play overview and advice; example begins |
| 12 | 11 | Example of play |
| 13 | 12 | Example of play, mostly art |
| 14 | 13 | Example ends; creation steps 1–5, starting HP, defenses |
| 15 | 14 | Armor/Reflex note, damage threshold, mostly art |
| 16 | 15 | Attack, speed, Force/Destiny Points, creation steps 6–10 |
| 17 | 16 | Chapter I Abilities opener, art |
| 18 | 17 | Ability generation, modifiers, rerolling |
| 19 | 18 | Modifier/point-buy tables, score package, Str/Dex/Con/Int |
| 20 | 19 | Int/Wis/Cha, changing scores, roleplay sidebar |
| 21 | 20 | Chapter II Species opener, art |
| 22 | 21 | Choosing a species |
| 23 | 22 | Species ability-adjustment table, languages |
| 24 | 23 | Human; Bothan begins; era/species sidebar |
| 25 | 24 | Bothan, Cerean begins |
| 26 | 25 | Cerean ends, Duros, Ewok begins |
| 27 | 26 | Ewok traits, Gamorrean, Gungan begins |
| 28 | 27 | Gungan, Ithorian begins |
| 29 | 28 | Ithorian ends, Kel Dor, Mon Calamari begins |
| 30 | 29 | Mon Calamari, Quarren, Rodian begins |
| 31 | 30 | Rodian, Sullustan begins |
| 32 | 31 | Sullustan ends, Trandoshan, Twi'lek begins |
| 33 | 32 | Twi'lek, Wookiee, Zabrak begins |
| 34 | 33 | Zabrak, art |
| 35 | 34 | Chapter III Heroic Classes opener, art |
| 36 | 35 | Choosing a heroic class; multiclass overview |
| 37 | 36 | Class/character/heroic level, BAB, damage, defenses |
| 38 | 37 | XP/level-benefits table; class-description key, HP |
| 39 | 38 | Class key ends, trained-skill counts; Jedi and its table |
| 40 | 39 | Jedi rules and talent trees begin |
| 41 | 40 | Jedi talents; lightsaber-construction sidebar |
| 42 | 41 | Jedi talents end, bonus-feat list, credits |
| 43 | 42 | Noble rules begin |
| 44 | 43 | Noble talents and table |
| 45 | 44 | Noble talents end, bonus-feat list, credits |
| 46 | 45 | Scoundrel and its table |
| 47 | 46 | Scoundrel rules and talents |
| 48 | 47 | Scoundrel ends; gambling sidebar with outcome tables |
| 49 | insert 1/7 | Web enhancement: tech specialist / new talent tree |
| 50 | insert 2/7 | Web enhancement talents and design sidebar |
| 51 | insert 3/7 | Web enhancement feat/modification procedure |
| 52 | insert 4/7 | Web enhancement modification table |
| 53 | insert 5/7 | Web enhancement table ends; sample character |
| 54 | insert 6/7 | Web enhancement sample characters |
| 55 | insert 7/7 | Web enhancement sample ends; web footer |
| 56 | 48 | Scout and its table |
| 57 | 49 | Scout rules and talents |
| 58 | 50 | Scout ends; Soldier begins |
| 59 | 51 | Soldier rules and table; armor talents begin |
| 60 | 52 | Soldier talents |
| 61 | 53 | Soldier talents end, bonus-feat list, credits |
| 62 | 54 | Multiclass characters |
| 63 | 55 | Multiclass advancement and worked example, art |
| 64 | 56 | Chapter IV Skills opener, art only |

## Functional rules authority

### Core mechanic and creation order (pp.8–15)

- Dice notation is count, die size, then any flat addition/subtraction
  (p.8). An uncertain action is d20 plus relevant modifiers against a
  target; **meeting the target succeeds**, falling below it fails (p.9).
  Not every action is rolled; non-d20 dice normally determine magnitude
  after success (p.9).
- The worked example (pp.10–13) is illustrative, not a separate rules
  layer. It is consistent with d20 + skill modifier, descending
  initiative, and cover raising Reflex, but exact action/cover authority
  lies in later chapters.
- Heroes normally start at 1st level. The stated creation sequence is:
  (1) generate six unassigned ability scores, (2) choose species,
  (3) choose class, (4) assign scores and then apply species adjustments,
  (5) derive combat statistics, (6) choose trained skills, (7) choose
  feats, (8) choose a talent, (9) starting credits/gear, (10) identity and
  background (pp.13–15). Feats may change already-recorded values, so step
  5 is not a frozen snapshot (p.15).
- At creation: 5 Force Points (a named feat can add 3); 1 Destiny Point
  only if the optional destiny rules are in use (p.15). Class sections give
  the more general Force Point refresh formula below.
- Skill modifier preview: `floor(character level / 2) + key ability
  modifier`, plus 5 if trained (p.15). Some skills cannot be used
  untrained; details are outside this lane except the p.56 opener.

### Abilities (pp.17–19)

- Six abilities: Strength, Dexterity, Constitution, Intelligence, Wisdom,
  Charisma. Random method: six times, 4d6 drop lowest; assign freely after
  species/class are known, then apply species adjustments (p.17).
- A whole random set may be discarded and rerolled if, before species
  adjustments, its modifiers total 0 or less **or** its highest score is
  13 or lower (p.17).
- Modifier table (p.18) is exactly the familiar
  `floor((score - 10) / 2)`, including score 1 = −5, and continues upward.
  The p.17 remark that a post-species modifier runs −5 to +5 is therefore
  only a creation-range description, not a cap: p.18 extends beyond it and
  p.19 says scores can increase without limit.
- Alternatives: planned generation (all scores start at 8, 25 points,
  escalating costs in the p.18 table, species adjustments afterward;
  species/class decided first) and a fixed standard package on p.18,
  assigned freely before species adjustments. The book does not say in
  this range who chooses among the three methods or forbid mixing methods
  across a party.
- Ability roles, functionally: Str to melee attacks, melee/thrown damage
  (grenades excepted), its skills and Str checks; Dex to ranged attacks,
  Reflex if able to react, and its skills; Con to every HP gain, Fortitude
  and Endurance; Int to starting extra languages, trained-skill count and
  its skills; Wis to Will, its skills, and powers per Force Training;
  Cha to its skills including Use the Force (pp.18–19). Exact skill-to-
  ability mapping belongs to Chapter IV, not copied here.
- Beasts have Int 1–2; sentient creatures at least 3 (p.19). No rule here
  reconciles that floor with a heroic score reduced below 3 by species
  adjustments (p.22 expressly permits scores below 3).
- Permanent ability changes propagate retroactively (p.19): Con changes
  HP; an Int modifier change changes trained skills and languages; a Wis
  modifier change changes known powers/extra uses **per instance** of
  Force Training, with the player choosing what is lost on a reduction.
  Temporary changes are not addressed in this range.
- At character levels 4, 8, 12, 16 and 20, two **different** ability
  scores each rise by 1, permanently (pp.19, 36–37). Aging is deferred to
  p.110.

### Species mechanics (pp.21–33)

- Any species in the chapter may be played and no species/class
  combination is barred here; some are merely better suited to some
  classes (p.21). Era notes (p.23) are availability/social framing: Ewoks
  unavailable in the earliest era and only late in the Rebellion era, with
  other nonhuman restrictions described narratively, not as numeric
  penalties. No SPECIES prerequisite for a heroic class or heroic talent
  appears in pp.21–55.
- Species ability adjustments are in the p.22 table (not reproduced) and
  repeated in each species entry; results above 18 or below 3 are allowed.
  Two chapter species have no ability adjustment.
- Languages (p.22): Basic is understood by all even if not speakable;
  nonhumans normally also get their species language; each point of
  Intelligence **bonus** (so a penalty grants nothing and removes nothing
  stated) adds one chosen language. Individual entries override the
  general speak/read/write pattern — speak-only, cannot-speak, and
  no-written-form cases exist, so language capability needs flags, not a
  bare string list. The common-language list is on p.22.
- Size/speed in this chapter: every species is Medium with speed 6 squares
  except the Small Ewok at speed 4 (pp.23–33; preview p.15). Small gives
  +1 size bonus to Reflex, +5 size bonus to Stealth, and three-quarter
  lifting/carrying limits (p.26). Medium has no size bonus or penalty.
  Several aquatic species also have a swim speed of 4; code therefore
  needs multiple movement modes. No heroic species below Small or above
  Medium appears here, so this range cannot settle autosizing or size
  modifiers beyond Small/Medium.
- Trait mechanism types the data model must support (individual values on
  pp.23–33, deliberately not listed): species bonuses to one or all
  defenses; natural armor (expressly stacks with an armor bonus, p.31);
  unconditional bonus feats; a Human extra trained skill from the class
  list plus an extra feat at 1st level (p.23); **conditional** bonus feats
  that switch on only if a named skill is trained; skill rerolls of two
  distinct kinds — most force acceptance of the second result even if
  worse, at least one (Kel Dor Force sensing, p.28) keeps the better;
  take-10 despite distraction/threat for named skills; senses that ignore
  darkness concealment, with a real distinction between not ignoring
  total concealment and ignoring it but losing colour; breath/water and
  environmental-equipment requirements; healing-rate, regeneration,
  condition-track-costed and daily limited abilities; and weapon
  familiarity that grants proficiency with a named weapon only if a stated
  weapon-proficiency feat is already held.
- Two species have a primitive trait (pp.26): they do **not** receive
  pistol, rifle or heavy-weapon proficiency as 1st-level starting feats
  even if the class grants them. The text does not say whether a later
  multiclass starting-feat choice, bonus feat, or general feat is also
  barred — read literally it only removes the 1st-level starting grant,
  but the book is silent on the multiclass case.
- Conditional bonus feats: the book does not state what happens if the
  triggering skill is trained later (Skill Training, Int increase), if it
  ceases to be trained, or whether the granted Skill Focus can ever be
  duplicated or exchanged. Creation order (skills before feats) settles
  only the 1st-level case.
- Species defense bonuses are real inputs although the headline defense
  formulas on pp.13 and 36 omit a species/miscellaneous term (see below).

### Levels, XP and shared class machinery (pp.35–38)

- Five heroic classes: Jedi, Noble, Scoundrel, Scout, Soldier. A 1st-level
  character **must** choose a heroic class (p.35).
- Class level = level in one class; character level = total levels/XP
  level (pp.36, 54). **Heroic level** = heroic + prestige class levels
  only, excluding nonheroic and beast levels (p.36). Multiclass text on
  pp.54–55 loosely says defenses rise with character level; p.36 is the
  precise definition and the two coincide only for an all-heroic build.
- BAB is read per class level and **summed across classes** (pp.36, 54).
  Jedi and Soldier progress at +1 per class level; Noble, Scoundrel and
  Scout follow `floor(3 × class level / 4)` across their 20-level tables
  (pp.38, 43, 45, 48, 51). At 1st level that is +1 for Jedi/Soldier, +0
  for the other three (p.15). Melee attack adds Str modifier, ranged adds
  Dex modifier, before feat/talent modifiers (p.15).
- Damage bonus: extra melee and ranged damage equal to
  `floor(character level / 2)` (p.36). **Internal inconsistency:** the
  class-table key on p.38 says BAB applies to attack and damage rolls.
  That conflicts with the specific p.36 damage rule and with p.36's own
  examples; flag for errata lane, do not code BAB into damage on p.38
  alone.
- XP thresholds for character levels 1–20 are the p.37 table (not
  reproduced). General feats arrive at character level 1 and at 3, 6, 9,
  12, 15, 18, in addition to class bonus feats and any Human 1st-level
  feat (pp.36–37, 54). Ability increases as above, by character level not
  class level. Nothing in this range defines level 21+, XP loss, or
  retraining.
- Class cadence for all five heroic classes: talent at 1st and every odd
  class level, bonus feat at every even class level (tables pp.38–51).
  A talent must come from the trees of the class whose level granted it
  (Force trees also possible with Force Sensitivity, per p.54 example),
  prerequisites must be met, and no talent may be taken more than once
  unless its own text allows it — several do, sometimes with a cap,
  sometimes parameterised by weapon/group, sometimes stacking uses or
  magnitude. Bonus feats must come from that class's list and meet
  prerequisites; a multiclass character may instead take a starting feat
  of that class as the bonus feat (p.55).
- Trained skills at 1st level = class base + Int modifier, chosen from
  that class's list: Jedi 2, Soldier 3, Scoundrel 4, Scout 5, Noble 6
  (p.38). Knowledge fields are taken individually where a list says all
  Knowledge skills; Soldier's list names one field only (p.51). **No
  minimum is stated** for a negative Int modifier, and no rule here covers
  a count of zero or less, or a count exceeding the available class list.
- After 1st level, p.38 says the only way to gain new trained skills is
  the Skill Training feat — but pp.19/37 also grant one on a permanent Int
  modifier increase. Both are in the book; p.38's absolute wording is not
  literally true. Which class list an Int-increase skill comes from for a
  multiclass hero is not stated (Skill Training expressly allows any
  class held, p.54; the Int text just says class skills).

### Hit points, defenses, threshold (pp.13–14, 36–37, 54–55)

- Starting HP, first heroic class only: Noble/Scoundrel `18 + Con
  modifier`, Scout `24 + Con modifier`, Jedi/Soldier `30 + Con modifier`
  (pp.13, 37). P.55 explains this as maximum, tripled first die; note the
  Con modifier is added **once**, not tripled, in every printed formula.
- Each later level: class die + Con modifier — d6 Noble/Scoundrel, d8
  Scout, d10 Jedi/Soldier — with a floor of **at least 1 HP per new
  level** regardless of roll and Con (pp.18, 37). No equivalent floor is
  stated for the starting total itself.
- A typo on p.49 calls the Scout's later-level gain a Scoundrel gain; die
  and context are Scout. The Noble table on p.43 has a typesetting fault
  in the mid-teens BAB rows (digits split into the features column); the
  intended progression matches Scoundrel/Scout.
- Defenses (pp.13, 36), before species and other specific modifiers:
  - Reflex = `10 + heroic level or armor bonus + Dex modifier + class
    bonus + natural armor + size modifier`
  - Fortitude = `10 + heroic level + Con modifier + class bonus +
    equipment bonus`
  - Will = `10 + heroic level + Wis modifier + class bonus`
- Wearing armor: the armor bonus **must be substituted** for heroic level
  in Reflex (p.14) — the base rule is substitution, not "whichever is
  higher." Some armor also gives an equipment bonus to Fortitude. Soldier
  armor talents (p.52) are the exceptions that restore a choice or add
  half the armor bonus, and they require proficiency with the armor worn.
  This range states no Dex cap, armor check penalty, speed reduction, or
  nonproficiency penalty; those must come from Equipment/Combat.
- Dex and Reflex: p.18 conditions Dex on being able to react; talent text
  speaks of being denied a Dex **bonus** and of flat-footed/hidden
  attackers, with an Uncanny Dodge exception that still fails if
  immobilized (pp.46, 49). Whether a negative Dex modifier is also
  removed when flat-footed is **not stated in this range** — "bonus"
  wording suggests not, but Combat must settle it.
- Class defense bonuses are gained on taking the first level of a heroic
  class and **do not stack**: apply only the best class bonus per defense
  across all classes held (p.36, repeated p.54). Values (p.36 and each
  class section): Jedi +1 to all three; Noble +1 Reflex/+2 Will;
  Scoundrel +2 Reflex/+1 Will; Scout +2 Reflex/+1 Fortitude; Soldier
  +1 Reflex/+2 Fortitude. Prestige-class bonuses are outside this lane.
- Damage threshold: for a Small or Medium character it equals Fortitude
  Defense (p.14). No size adjustment for other sizes, and no general
  condition-track consequence, appears in this range (deferred to p.148).
  Talent text on pp.43–44 triggers on damage **equal to or greater than**
  the threshold, which supports `>=` for threshold comparisons, but the
  general rule itself must be confirmed in Combat. A Soldier talent
  (p.53) can treat a target's threshold as 5 lower for a chosen proficient
  weapon/group, and a related talent treats damage reduction as 5 lower;
  no floor at zero is stated for either, and DR stacking is not discussed
  here. One species bonus feat (p.26) also bears on threshold via the
  feat chapter.

### The five heroic classes, functional skeleton (pp.38–53)

Shared: HP/BAB/defenses/trained counts above; talent-odd/bonus-feat-even;
Force Points on gaining a level = `5 + floor(character level / 2)`, with
unspent points from previous levels lost (stated in each class section);
class skill and bonus-feat lists on the cited pages, not copied.
Starting credits are a 1st-level-only roll (see multiclass).

- **Jedi (pp.38–41):** starting feats Force Sensitivity and proficiency
  with lightsabers and simple weapons; begins with a lightsaber supplied
  by a master; four talent trees (consular, guardian, sentinel, lightsaber
  combat); credits `3d4 × 100`. Building a lightsaber is gated at seven
  heroic levels plus Force Sensitivity and lightsaber proficiency, with
  component cost, uninterrupted time, a Use the Force check that cannot
  take 20, rebuild time on failure, and a Force Point attunement giving
  the builder alone +1 to attacks with it; a double-bladed version costs
  more (sidebar p.40; exact costs/time/DC there). Note the class table
  puts the feature at Jedi 7th while the sidebar says seven **heroic**
  levels — a multiclass discrepancy the book does not resolve here.
- **Noble (pp.42–44):** starting feats Linguist (only if its Int 13
  prerequisite is met) and proficiency with pistols and simple weapons;
  four talent trees (influence, inspiration, leadership, lineage), two of
  them wholly mind-affecting and unusable on oneself; credits `3d4 × 400`.
  Talent mechanics include bonus HP that absorb damage first and vanish at
  encounter end, morale/insight bonuses with line-of-sight and
  consciousness conditions, action granting, untrained-skill exceptions,
  and per-level credits from a lineage talent (values pp.43–44).
- **Scoundrel (pp.45–47):** starting feats Point Blank Shot and proficiency
  with pistols and simple weapons; four talent trees (fortune, misfortune,
  slicer, spacer); credits `3d4 × 250`. Includes daily rerolls that keep
  the better result, condition-track and extra-damage riders against
  targets denied Dex to Reflex (extra damage repeatable with a stated
  cap), skill substitution, and starship-conditional bonuses. The
  gambling sidebar (p.47) is a self-contained subsystem: Wisdom check
  against the house, opposed Wisdom with margin bands against characters
  (ties split), and a flat d20 for pure chance; outcome tables are on that
  page and not reproduced.
- **Scout (pp.48–50):** starting feats Shake It Off (only if Con 13 and
  trained Endurance prerequisites are met) and proficiency with pistols,
  rifles and simple weapons; four talent trees (awareness, camouflage,
  fringer, survivor); credits `3d4 × 250`. Includes rerolls that must be
  accepted, concealment upgrades, speed increases conditional on armor
  weight, and area-attack damage reduction.
- **Soldier (pp.50–53):** starting feats light and medium armor proficiency
  and proficiency with pistols, rifles and simple weapons; four talent
  trees (armor specialist, brawler, commando, weapon specialist); credits
  `3d4 × 250`. Armor talents require proficiency with the armor worn;
  weapon-specialist talents are parameterised by one proficient exotic
  weapon or weapon group per selection and may be repeated for different
  choices. An improvised-weapon attack penalty of −5 is stated in passing
  on p.52 — the only nonproficiency-like penalty in this lane.
- Prerequisite-gated starting feats (Noble, Scout): if the prerequisite is
  not met at 1st level the feat is simply not gained. The book does not
  say it is gained later when the prerequisite becomes true, nor what a
  multiclass character choosing that feat as the one starting feat must
  satisfy, though prerequisite logic elsewhere implies they must meet it.
- Force Point refresh wording is per class section ("at 1st level and
  every time they gain a new level in this class"). Read with multiclassing,
  every level gain is a level in some class, so a reset to
  `5 + floor(character level / 2)` on each level-up is the consistent
  reading; the book never states the multiclass case expressly, and
  temporary Force Points from talents (pp.47, 50) expire at encounter end
  on their own terms.

### Multiclassing (pp.54–55)

- On gaining a level, increase an existing class by one or take a new
  class at 1st level; in general as many classes as exist, prestige
  classes later. The GM may impose training/teacher/declaration
  requirements — narrative gating, not a numeric prerequisite. No ability,
  species, feat or alignment prerequisite for a second heroic class is
  stated.
- New class grants: that class level's BAB contribution, class defense
  bonuses (still best-only, non-stacking), expanded class-skill list,
  HP by rolling the new class's die + Con modifier, the talent for that
  class level, and **one** chosen feat from its starting-feat list.
- New class expressly does **not** grant: the rest of the starting feats,
  the maximum-tripled starting HP, starting credits, or any new trained
  skills (pp.54–55). Class equipment such as a Jedi's lightsaber is not
  mentioned either way.
- Character-level benefits (general feats, ability increases) ignore class
  split. Talents and bonus feats are sourced from the class whose level
  granted them. Defenses rise by the heroic-level increase plus any better
  class bonus. The worked example (p.55) confirms die-not-tripled HP,
  summed BAB, and +1 to all defenses per heroic level, but it does not
  mention the one starting feat the rules text grants — example omission,
  not a counter-rule.
- **Silent, exactly:** current HP when levelling while damaged (the text
  only adds HP to the total; whether current HP rises by the same amount
  is unstated); removing, reordering, or interleaving already-taken
  levels; which class counts as "first" if the original first level is
  deleted; retraining of skills/feats/talents; negative or zero HP totals;
  and any classless, nonheroic-first, or beast-first hero construction.
  Order of acquisition therefore matters to HP, starting feats, trained
  skills and credits, and the book provides no reconstruction rule — code
  needs an explicit first-class/level-history record and a Matt decision
  for edits, not a derived guess.

### Inserted web enhancement (PDF 49–55) — separate layer

A dated web article on a tech-specialist archetype: a new Scoundrel talent
tree, a modification feat with a trait table, design commentary, and two
sample characters. It interrupts the scan between printed pp.47 and 48 and
is **not** Core text; nothing from it is merged into the authority above.
Detail belongs to the errata/enhancement lane.

## Gated items in range (from TEST60 assessment)

- **Classless HP:** no answer. A hero must choose a heroic class at 1st
  level (p.35) and every HP formula is class-derived; a classless actor is
  outside the book's model in this range.
- **First-level ordering:** answered as a sequence (pp.13–15) — species and
  class before assignment, species adjustments after assignment, skills
  before feats before talent, gear last — with the conditional-feat,
  prerequisite-gated starting-feat, and later-training silences noted
  above.
- **Damaged multiclass interleaving:** silent on damaged levelling and on
  any reordering/deletion; acquisition order is mechanically load-bearing
  (pp.54–55).
- **Nonproficiency:** no general weapon/armor nonproficiency penalty in
  this range. Seen only: primitive species lose certain 1st-level
  proficiencies (p.26), improvised weapons −5 (p.52), armor talents and
  weapon-specialist talents require proficiency (pp.52–53), weapon
  familiarity is conditional on a proficiency feat.
- **SPECIES prerequisite recording:** no species prerequisite exists for
  heroic classes/talents here; species instead contributes adjustments,
  size/speed, languages, conditional feats and traits. Era availability
  (p.23) is the only species gate, and it is narrative.
- **Threshold equality:** talent triggers use equal-or-greater (pp.43–44);
  general condition rule is p.148, outside this lane.
- **DR stacking / Greater Penetrating:** not in range; only a talent that
  treats DR as 5 lower, no floor stated (p.53).
- **Flat-Footed override:** Dex-bonus denial and an Uncanny Dodge exception
  are referenced (pp.18, 46, 49); negative Dex and the full flat-footed
  definition are not settled here.
- **Autosize below Medium:** only Small is defined for heroes (+1 Reflex,
  +5 Stealth, 3/4 carrying, p.26); nothing smaller or larger in range.
- **Shields/armor stacking, load equality, ion/stun, vehicle items,
  Gargantuan/Colossal unarmed, OUT-condition skill penalty, range
  geometry, crew and macro items:** not addressed in PDF 1–64, except that
  natural armor stacks with an armor bonus (p.31) and armor substitutes
  for heroic level in Reflex (p.14).

## Gaps and caveats

- Skills proper begin after the p.56 opener; this lane has only the p.15
  modifier preview and class trained-skill counts/lists by reference.
- Full tables/lists deliberately not copied: species ability adjustments
  (p.22), languages (p.22), XP thresholds (p.37), point-buy costs (p.18),
  class skill and bonus-feat lists (pp.38–53), gambling outcomes (p.47),
  species traits (pp.23–33), talent text (pp.39–53). Code values must be
  checked against those pages or entered from Matt's copy directly.
- Known internal faults in range: p.38 BAB-into-damage sentence vs p.36;
  p.38 "only way" to gain trained skills vs pp.19/37; Jedi lightsaber
  gate Jedi-7 (table) vs seven heroic levels (p.40 sidebar); p.43 Noble
  table typesetting; p.49 Scout/Scoundrel typo; p.55 example omits the
  multiclass starting feat; defense formulas omit species/miscellaneous
  terms; pp.54–55 say character level where p.36 defines heroic level.
- Errata/clarifications appended later in the PDF were not consulted for
  this lane; every conflict above should be checked by the errata lane
  before coding.
