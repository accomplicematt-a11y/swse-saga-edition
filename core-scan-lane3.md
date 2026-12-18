# SWSE Core deep scan — Lane 3: Equipment + Combat

Source: Matt's owned `SW_Saga_Edition_Core_Rulebook_pdf.pdf`, PDF pp.124–171.
Method: every page rendered at 140 dpi to `.books/core-ocr/lane3/` and viewed
visually. Folio check: PDF 125 = printed 117, 126 = 118, etc.; PDF = printed+8
throughout the numbered pages checked in this lane. PDF 124 is the unnumbered
Chapter VIII opener (printed 116 by sequence). Refs below are printed pp.,
with PDF in parentheses where useful.

Copyright/scope guard: original paraphrase only. No prose, equipment lists,
stat blocks, or reproduced tables. Only terse functional formulas/values needed
to audit code (e.g. range-band boundaries, condition penalties). Item-by-item
prices/damage/weights/ammo and descriptive text are deliberately not transcribed;
code data for a named item must be checked against its cited book page.
Strictly this book/range: `silent` = not answered in PDF 124–171; no errata,
web enhancement, supplement, or memory imported.

## Coverage log

- PDF 124 (printed 116, no folio): Chapter VIII opener, art only.
- PDF 125–127 (117–119): money, selling, restrictions/licensing/black market,
  weapon groups begin.
- PDF 128–133 (120–125): weapon sizes/qualities, melee descriptions/tables,
  ranged weapons/ranges begin, retractable stocks.
- PDF 134–139 (126–131): ranged tables/descriptions, weapon ranges (129),
  explosives, armor qualities.
- PDF 140–144 (132–136): armor table/check penalty/descriptions, general
  equipment, communications/computers/detection.
- PDF 145–149 (137–141): life support, medical, survival, tools, accessories,
  services, encumbrance and carrying capacity.
- PDF 150 (142, no folio): Chapter IX opener, art only.
- PDF 151–156 (143–148): combat sequence, actions, attacks/damage/defenses,
  hit points/threshold/death/healing, conditions.
- PDF 157–162 (149–154): condition track graphic, initiative/surprise,
  standard/move/swift/full-round actions, grapple, full attack.
- PDF 163–168 (155–160): area attacks, opportunity attacks, autofire,
  concealment/cover, DR, terrain/space/flanking/helpless, ion, line of sight.
- PDF 169–171 (161–163): occupied squares, prone, reach, shield rating,
  delay/ready, squeezing, stunning, unarmed attacks, cover diagram.
- Total: 48 of 48 PDF pages rendered and viewed; folios 117–141 and 143–163
  all confirm PDF = printed+8; the two chapter openers are unnumbered.

## Equipment / weapons / armor — functional authority

### Money and legality (printed 117–119)
- Used gear generally resells for half list price; commodities are the stated
  exception in kind (118).
- Four restriction grades exist, with a table (119) for licence-fee percentage,
  black-market multiplier, skill DC and time; values not transcribed here as a
  table. Licence: pay fee, then Knowledge (bureaucracy) vs table DC, no take
  10/20; success after table time, failure spends that time and loses fee;
  retries allowed with time/credits; request is recorded either way (118).
- Illicit licence routes substitute Persuasion (bribe) or Deception (false/stolen
  identity); failing by 5 or more alerts local authorities (119).
- Black market: Gather Information vs same table DC (GM circumstance modifier);
  failure may be retried later, failure by 5 or more draws dangerous attention;
  price and wait come from the table (119).

### Weapon groups, proficiency, size (119–120)
- A Weapon Proficiency feat covers a whole group; exotic weapons are the
  exception — proficiency is bought per exotic weapon (119).
- Lacking the appropriate proficiency: -5 on attack rolls with that weapon
  (120). This range states no additional nonproficiency damage/defense penalty.
- Lightsabers ignore damage reduction unless a specific rule says otherwise;
  shield rating still reduces their damage normally (119).
- Rifle used one-handed: -5 attack, regardless of relative weapon size (120).
- Relative size: weapon smaller than wielder = light (usable in a grapple;
  light melee eligible for Weapon Finesse); same size = one-handed; one step
  larger = two-handed (sometimes needs a mount); two or more steps larger =
  too large, except vehicle/starship-mounted weapons (120).
- Melee: Strength modifier applies to attack and damage (120). Damage wording
  adds Strength `bonus`, twice that bonus two-handed (120) — see Ambiguous:
  negative modifier / two-handed negative is not spelled out in this range.
- Double weapons carry separate damage (and sometimes type) per end (120).
  Examples in descriptions: using both ends is a full-round action at -10 to
  both attacks before feat/talent reduction (123–124).
- Ranged stun setting: maximum range 6 squares unless the item notes otherwise
  (120). Rate of fire single/autofire; a weapon with both switches as a swift
  action; only multi-shot ranged weapons can have autofire (120).
- Damage type `and` = both types at once; `or` = wielder picks one immediately
  before the attack roll (120). Ion cross-refers to 159; stun to 162.
- Rare items bought openly away from origin/manufacturer usually cost double
  list (120).
- Unarmed base damage stated in the melee table only for Small (1d3) and
  Medium (1d4), bludgeoning; combat gloves +1 unarmed damage, sized two steps
  below wearer, cannot be disarmed/dropped (121, 123). No other unarmed size
  row appears on 121–123 — see Gated.
- Item descriptions 121–125 contain item-specific exceptions (reach, poison/
  persistent condition steps, mounted bayonets threatening/AoO, energy cells,
  area weapon splash, crew/mount needs). They are item data, not general rules,
  and are not listed here; audit a coded item against its own description.

### Ranged basics and explosives (124-131)
- Ranged attack uses Dexterity modifier; point-blank no range penalty, farther
  bands penalized per the range table (124; boundaries below when reached).
- Improvised thrown weapon: almost any weapon of your size or smaller, -5
  attack, and treated as inaccurate unless it is light (124). Note: 124 says
  inaccurate is defined `above`, but no definition appears on 119–124 — flagged.
- Retractable stock (rifles/pistols and rifle-/pistol-like exotics only):
  fold/extend is a move action. Folded = pistol for proficiency and range,
  cannot brace in autofire even if autofire-only. Extended = rifle for
  proficiency and range, -5 if used one-handed regardless of relative size (125).
- Range bands, terse audit values only (129, squares; penalties point-blank 0 /
  short -2 / medium -5 / long -10): Heavy 0-50/51-100/101-250/251-500;
  Pistols 0-20/21-40/41-60/61-80; Rifles 0-30/31-60/61-150/151-300;
  Simple 0-20/21-40/41-60/61-80; Thrown 0-6/7-8/9-10/11-12.
  Beyond long is not given a band/penalty on 129. There is no Exotic row and no
  accurate/inaccurate row or definition on 129. Footnote numbers are internally
  off by one (rows marked 1/2, notes printed 2/3): by content, Simple includes
  bows/slings and atlatl/cesta energy balls, Thrown includes grenades and thrown
  melee weapons. Earlier footnote (127) says an energy ball uses Thrown by hand,
  Simple from an atlatl, `accurate simple` from a cesta — `accurate` itself is
  not defined on 119-129.
- Bow: Strength modifier to damage, one arrow loaded, reload free action (128).
  Other 126-129 description mechanics are item-specific (area cones/bursts,
  evasion interaction, mounts/reloads/ammo) and not transcribed as a list.
  General area-attack rule is cross-referred to 155, ion 159, stun 162.
- Sling also adds Strength modifier to damage (130); a net can start a grab/
  grapple at range, with fixed escape/break checks in its item text (130).
- Placed explosives are not ranged weapons/grenades: Mechanics to place,
  standard timer up to 1 hour; on a successful check they ignore DR of an
  object they are attached to, and each doubling of the number rigged together
  adds 2 damage dice (130). Skill DC/degree detail is cross-referred outside
  this lane (68).

### Armor (131-133)
- Worn armor's Reflex value is an armor bonus added *instead of* heroic level
  in Reflex (131); 131 does not phrase it as choose-the-higher. Its Fortitude
  value, when the suit has one, is an equipment bonus to Fortitude (131).
- Maximum Dexterity bonus caps only the Dexterity bonus counted in Reflex
  (131). Negative Dexterity is not discussed there.
- Medium/heavy armor: speed three-quarters normal, rounded down. Heavy also
  caps running at x3 speed rather than x4 (131). Light armor has no speed
  reduction stated on 131.
- Small-fitted armor half cost and weight; Large-fitted double cost and weight
  (131). No other size scaling on 131. Rare armor openly bought elsewhere
  usually double, sometimes much more.
- Armor check penalty applies only when wearing armor you are not proficient
  with: light -2, medium -5, heavy -10, to attack rolls and Acrobatics, Climb,
  Endurance, Initiative, Jump, Stealth, Swim (132). Nonproficiency also denies
  the armor's equipment bonuses (example includes a Perception equipment bonus
  and the Fortitude equipment bonus). The Reflex *armor* bonus is not denied by
  that sentence, and max-Dex/speed are not exempted on 131-132.
- Speed examples agree with floor(3/4): base 6 -> 4, base 4 -> 3 for medium
  and heavy (132). Named suits/values are item data, not transcribed.
- Sidebar (133) confirms armor bonus replaces heroic level in Reflex, but
  loosely says the wearer takes a skill penalty; the rule on 132 limits ACP to
  nonproficiency. Treat 132 as the operative statement, sidebar as loose.
- Suit descriptions carry proficiency-gated equipment bonuses/environmental
  immunities as item data (132-133), not listed.

### General equipment (133-140)
- Communications devices share basic frequencies; two in range sharing a data
  type can communicate (133). Ranges/options are item data.
- Computer: Will Defense = 15 + Intelligence modifier; improving access needs
  Use Computer equal to or above that. A friendly/helpful computer grants an
  equipment bonus equal to its Intelligence bonus, if any, on Use Computer
  checks made using it (134). Storage-device item stats not transcribed.
- Medical gear alone restores no hit points; it works through Treat Injury
  (137, skill outside lane). Cybernetic prosthesis: functions as original,
  wearer takes full ion damage, -1 Use the Force per prosthetic replacement to
  a maximum -5 (137). Life-support/detection/medical specifics are item data.
- Medpac is expended even on a failed Treat Injury check; a creature can
  benefit from a medpac only once per 24 hours (138).
- Tool-kit tools used as makeshift weapons count as simple weapons at -5 attack;
  droids using them on tool mounts do not take that penalty (139). Power
  recharger: 4 hours, one pack/cell at a time (139).
- Targeting scope: after aiming, treats range as one category closer; benefit
  lost on changing target or losing line of sight. Enhanced low-light version
  also ignores darkness concealment (not total) for that aimed target (140).

### Encumbrance / carrying (140-141)
- Two parts: armor, and total weight (140). Armor sets max Dex, ACP (nonprof
  only per 132), speed and run rate. Weight is checked to see if gear slows the
  character more than armor already does — wording points to comparing effects,
  but 140-141 gives no explicit `apply only the worse / never stack` sentence.
- Heavy load: total carried armor+weapons+gear **equals or exceeds**
  (Strength/2)^2 kg. Equality is heavy (`>=`), confirmed by the example (140-141).
  Effect: -10 Acrobatics, Climb, Endurance, Initiative, Jump, Stealth, Swim
  (no attack penalty stated); speed three-quarters normal rounded down; run x3
  instead of x4.
- Lift capacity = Strength^2 x 0.5 kg. Strain lift = Strength^2 kg; while so
  overloaded, lose Dexterity bonus to Reflex and move only 1 square per round
  as a full-round action (141). No separate speed-0/maximum tier is stated.
- Dragging effective weight: normal ground 1/2, smooth/wheels 1/5,
  frictionless 1/10; rough ground no easier than lifting (141).
- Size carrying multipliers: Large x2, Huge x5, Gargantuan x10, Colossal x20;
  Small x0.75, Tiny x0.5, Diminutive x0.25, Fine x0.01 (141). They are stated
  under Carrying Capacity; 140-141 does not explicitly say whether the heavy-load
  threshold is also size-multiplied.
- Services/expenses are guideline prices only (140-141), not transcribed.

## Combat — functional authority

### Sequence, surprise, flat-footed (143)
- Rounds; one turn per character per round. GM determines awareness first.
  A surprise round occurs before regular rounds only if at least some are
  unaware. If there is a surprise round, every combatant starts flat-footed;
  flat-footed = no Dexterity bonus to Reflex; acting ends that flat-footed state.
- Surprise: aware combatants roll Initiative and, highest first, take a single
  action (standard, move, or swift; no full-round). Unaware do not act.
- Then those without an Initiative check make one; regular rounds in initiative
  order. If all were aware, no surprise round and nobody starts flat-footed.

### Round and actions (144)
- Round = 6 seconds; same initiative order each round; effects lasting a number
  of rounds end just before the same initiative count they began on.
- Turn = standard + move + swift, any order. Downgrade only: move/swift in place
  of standard, swift in place of move, never upward; all three may be sacrificed
  for one full-round action. Full-round cannot span rounds.
- Free actions may be taken out of turn, GM limits reasonableness, but not while
  flat-footed. A reaction is an instantaneous response, usable out of turn; 144
  states no per-round reaction cap.

### Attacks, criticals, damage (144-145)
- Attacking is a standard action (full attack is the later exception). Hit if
  attack result >= target Reflex.
- Melee/unarmed: 1d20 + BAB + Strength modifier. Ranged: 1d20 + BAB + Dexterity
  modifier + range penalty (0/-2/-5/-10 by band), plus appropriate modifiers.
- Natural 20: automatic hit and critical, double damage, all targets including
  inanimate objects. Natural 1: automatic miss (145). 145 does not define
  `double damage` as roll-twice vs multiply-total, nor what bonuses double.
- Melee or thrown melee damage = weapon + floor(heroic level/2) + Strength
  modifier. Ranged = weapon + floor(heroic level/2) (item exceptions such as
  bow/sling above). A hit deals at least 1 damage.
- Two-handed melee adds double Strength *bonus (if any)*; that increase does not
  apply to light weapons wielded two-handed (145). Negative-modifier two-handed
  handling is not explicitly stated.

### Defenses (145-146)
- Reflex = 10 + (heroic level OR armor bonus) + Dexterity modifier + class bonus
  + natural armor bonus + size modifier. Fortitude = 10 + heroic + Constitution
  modifier + class + equipment. Will = 10 + heroic + Wisdom modifier + class.
  Species/talent/feat/action bonuses can add.
- Heroic level excludes nonheroic and beast levels. Wearing armor: armor bonus
  instead of heroic level in Reflex, again not choose-higher (145).
- Flat-footed or unaware of an attack: lose Dexterity bonus to Reflex, keep a
  Dexterity penalty. Helpless: Reflex as if Dexterity 0 (-5 modifier).
- Reflex size modifier only: Colossal -10, Gargantuan -5, Huge -2, Large -1,
  Medium 0, Small +1, Tiny +2, Diminutive +5, Fine +10.
- Nonliving target with no Constitution uses Strength modifier in Fortitude
  (146). Unconscious: effective Wisdom 0 (-5) for Will.
- Speed reductions affect all movement modes unless noted; 1 square = 1.5 m;
  a flyer cannot fly while carrying a heavy load (146).

### Hit points, threshold, death, healing (146-148)
- At 1+ hp a character acts normally. Second wind: heroic only, swift action at
  half maximum hp or less, heals max(floor(max hp/4), Constitution score), once
  per day; feat/talent exceptions never more than once per encounter. Nonheroic
  exception is the named Extra Second Wind feat, once per day (146).
- Damage threshold = Fortitude Defense + size bonus for larger than Medium:
  Large +5, Huge +10, Gargantuan +20, Colossal +50; no smaller-size modifier.
- **Threshold equality is `>=`:** a single attack dealing damage equal to or
  above threshold but not dropping the target to 0 hp moves it -1 condition step.
  Damage equal to or above threshold that reduces a creature to 0 kills it; a
  droid/object/vehicle is destroyed and cannot be repaired (146).
- Creature at 0 hp otherwise: -5 condition steps and unconscious. Droid/object/
  vehicle at 0 otherwise: -5 steps, disabled but repairable.
- Immediate Force Point spend can avoid that death even if one was spent earlier
  in the round; character stays at 0, -5 steps, unconscious. A droid may spend
  one to be disabled instead of destroyed (146-147).
- Unconscious (bottom of track or 0 hp): prone, no actions. After 1 minute,
  DC 10 Constitution (no take 10): success = +1 step, conscious, hp equal to
  level, acts normally next turn but starts prone; failure = unconscious another
  hour and hourly checks; failure by 5+ or natural 1 = dead. A failed check makes
  the condition persistent: no natural healing/recover until surgery or 8 hours
  uninterrupted rest (147-148).
- Coup de grace, or an attack at/above threshold, on an unconscious character/
  creature kills immediately. Any healing while unconscious revives it prone,
  hp equal to amount healed, +1 condition step (148).
- Disabled droid: -5, prone, no actions until repaired; repair reactivates it
  prone, hp equal to amount repaired, +1 step. Objects/devices/vehicles likewise
  for repair amount and +1 step (148).
- Natural healing: 8 consecutive uninterrupted hours rest regains hp equal to
  level, once per 24 hours, none if any persistent condition (148).

### Condition track (148-149)
- Steps in order: normal; -1; -2; -5; half speed and -10; helpless
  (unconscious/disabled). Numeric penalties apply to all defenses and to attack,
  ability and skill checks. **The helpless/last step has no numeric penalty in
  the book** — it is a state (unconscious/disabled, no actions), not a -N.
- Last step: creature unconscious; droid/object/vehicle disabled until Mechanics
  repair. A device's penalty applies to skill checks using it. Vehicle occupants
  suffer the vehicle's penalties until it is disabled, cumulative with personal
  condition penalties (148).
- Recover: 3 swift actions for +1 step, all in one round or spread across
  consecutive rounds. Eight hours uninterrupted rest usually removes all
  conditions/returns normal (148).
- Persistent condition: no recover action up the track and no natural hp until
  its removal requirement is met; it does not block moving up by means other than
  recover or 8-hour rest. Multiple persistent conditions: text says all removal
  requirements must be satisfied before moving up — see Ambiguous (149).

### Initiative and surprise detail (149-150)
- Initiative is an Initiative skill check, usable untrained, highest first, fixed
  unless an action changes order. Tie: higher Initiative modifier first, then roll
  a die. GM may roll one check for all opponents using the lowest modifier, or by
  group/individual. Late joiners roll on entry and act when their count comes up
  in the existing order (149).
- GM determines awareness, may call Perception. Surprise round if some but not all
  are aware (150); aware take one standard/move/swift, unaware do not act and are
  flat-footed. Compare 143 (`at least some unaware`) for the all-unaware edge.
- Flat-footed duration wording conflicts: 143 says once combatants act they are no
  longer flat-footed; 149 says in a surprise-start battle you remain flat-footed
  until your first *regular* turn. Both agree: no Dexterity bonus to Reflex.

### Standard actions — attacks (150)
- Melee: strike an enemy in a threatened square. Small/Medium threaten adjacent
  squares; bigger by reach (161). Smaller than Small not stated on 150.
- Improvised weapons and improvised thrown objects: user treated as nonproficient,
  -5 attack; GM sets size/damage (150). Cf. throwing a real weapon not meant to be
  thrown, 124.
- Ranged: target within line of sight (no obstructions, including other
  characters, between) and weapon maximum range; band penalties as above (150).

### Special standard actions (151-153)
- Aid another (standard): same skill/ability check, result 10+ gives ally +2,
  no take 10 to aid; or attack vs Reflex 10 to give one ally +2 on next attack
  vs that opponent, or suppress that opponent -2 on its next attack (151).
- Objects: unattended immobile Reflex 5+size, unattended moving 10+size; DR
  reduces damage, lightsabers ignore object DR; 0 hp disabled, damage >=
  threshold to 0 destroyed; single attack >= threshold -1 condition step.
  Held/carried/worn Reflex is printed as 10 + object size + holder Reflex
  (excluding armor/natural armor) (151). Object/substance stats not transcribed.
- Object supporting more than its heavy load: -1 condition immediately and each
  round on same initiative; more than twice heavy load, immediately disabled.
  Break by sudden force: Strength check, usually DC 15+object Strength modifier,
  standard action, object condition penalty applies to break DC (152).
- Charge (standard): move speed, minimum 2 squares, straight unobstructed, melee
  attack at end; +2 attack, -2 Reflex until start of next turn; not through low
  objects, difficult terrain or enemy squares, allies do not hinder (152).
- Disarm (standard): normal melee vs opponent Reflex+10; -5 if item held in more
  than one hand. Success drops it in opponent's space (unarmed attacker may take
  it); failure gives opponent an immediate free attack. Feat/talent exceptions
  summarised on 152.
- Fight defensively: -5 attacks for +2 dodge to Reflex until next turn, or no
  attacks at all (even opportunity) for +5; trained Acrobatics instead +5/+10 (152).
- Grab (standard): unarmed attack, no damage, -5; target at most one size larger,
  one opponent at a time. Grabbed: -2 attacks unless natural/light weapon, cannot
  move until it breaks the grab. Breaking is a standard action and automatically
  clears one grabber per character level, grabber choice if any remain (152-153).
- Grapple (standard, Pin and/or Trip feat required): at most one size larger, one
  opponent; unarmed attack, no damage. On a hit, opposed grapple checks
  1d20+BAB+higher of Strength/Dexterity modifier+size; attacker >= target grapples.
  Effects come from the feat(s); alternatively a light-weapon user who wins may
  deal that weapon's damage, no further attack roll. Grapple size: Fine -20,
  Diminutive -15, Tiny -10, Small -5, Medium 0, Large +5, Huge +10,
  Gargantuan +15, Colossal +20 (153).

### Move / swift / full-round actions (153-155)
- Move up to speed is a move action, even 1 square (no free step stated).
  Draw/holster move (Quick Draw swift); manipulate item move; retrieve from closed
  container two move actions (holster/utility belt/bandolier are not closed);
  stand up move (trained Acrobatics DC 15, swift) (153).
- Withdraw (move): first square must leave the threatened area by shortest route;
  if escaping needs more than 1 square you cannot withdraw. Total movement half
  speed; multiple opponents only if first square clears all their threatened
  areas; first square protected from opportunity attacks, later movement may
  provoke (153).
- Swift: activate item; drop item; fall prone (trained Acrobatics DC 15, free);
  switch weapon mode (including lethal/stun and single/autofire); second wind (153-154).
- Aim: 2 consecutive swift actions in same round; next ranged attack ignores all
  cover bonuses to Reflex, line of sight still required; lost if line of sight is
  lost or any other action is taken before the attack (154).
- Coup de grace (full-round): melee vs helpless creature/droid, or ranged if
  adjacent; automatic critical/double damage; reduced to 0 dies/droid destroyed
  instantly; unconscious/disabled target hit dies/is destroyed instantly. Not
  against vehicle/object (154).
- Full attack (full-round): more than one attack only with two weapons, a double
  weapon, or a special ability granting extras. Resolve in any order, declare each
  target immediately before its roll. Extra attacks from different sources are
  cumulative; penalties for gaining an extra attack apply to all attacks until
  start of next turn (154).
- Two weapons: once with each, -10 all attacks for the round, additional -5 on a
  weapon you are not proficient with. Three or more weapons still only one extra
  attack, choose its weapon each round. Double weapon: once with each end, -10,
  additional -5 if nonproficient; one end alone is a standard action. All three
  Dual Weapon Mastery feats negate the -10 (154-155).
- Double Attack feat: one extra attack in a full attack, -5 all attacks until next
  turn. Triple Attack: one further extra, additional -5 (total -10) all attacks
  until next turn; with multiple weapons choose weapon(s) for each extra (155).
- Run (full-round): up to x4 speed straight line, x3 in heavy armor or heavy load (155).

### Area, opportunity, autofire, concealment (155-156)
- Area attack: one attack roll vs Reflex of every target in area; hit full damage,
  miss half. Burst centre chosen before roll, always on a square corner. Splash:
  primary full on hit/half on miss; each adjacent target half if the roll hits it,
  none if it misses. Evasion: half on a successful area attack, none on a miss.
  Natural 20/1 in area attacks is not separately addressed (155).
- Attack of opportunity: single immediate attack when an enemy moves out of a
  threatened square or does a distracting action in one, even if you already acted.
  Only melee/natural weapons, pistols, carbines, folded-stock weapons; unarmed only
  with Martial Arts I. You threaten only if so armed; most threaten adjacent,
  larger by reach. One opportunity attack per round, optional, full attack bonus
  minus situational penalties, none while flat-footed. Combat Reflexes allows more
  and while flat-footed, still one per provoking action; moving any number of
  squares is one provoking action (155-156).
- Distracting actions listed: unarmed attack without Martial Arts I, aiming,
  loading, picking up, retrieving stored item, moving into an enemy's square,
  distracting skill use (GM). Withdraw and successful tumble are movement
  exceptions (156).
- Autofire: set as swift; area attack on a 2x2-square area, one roll at -5 vs every
  creature's Reflex, hit full/miss half; consumes 10 shots/slugs and requires 10
  present. Autofire-only weapon may be braced with 2 swift actions in same round
  immediately before attacking, penalty only -2; only heavy weapons, rifles and
  extended-stock pistols can be braced. Burst Fire feat: single creature, -5,
  +2 damage dice, 5 shots, not area, Evasion does not reduce (156).
- Concealment: -2 attack; multiple sources do not add. -5 Perception to notice a
  concealed target. Ranged test is corner-to-corner lines through a concealment
  square/border; melee vs adjacent only if target space entirely in the effect.
  Low-light ignores darkness concealment but not total; darkvision ignores all
  darkness concealment including total (156).

### Cover, DR, terrain, space, ion (157-160)
- Total concealment: line of effect but no line of sight; you may attack a square
  you think the target occupies at -5, no opportunity attack even if you know the
  square, -10 Perception to notice (157).
- Cover: +5 cover bonus to Reflex regardless of how many creatures/features are
  between. Corner-to-corner line through a barrier or creature-occupied square
  gives cover; a line along/touching an edge does not. An adjacent enemy never has
  cover. Fighting space larger than 1 square: that creature chooses any occupied
  square for its melee cover test, and an attacker against it picks any occupied
  square. No opportunity attack against an opponent with cover relative to you.
  Attacker ignores low objects in its own and adjacent squares (157-158).
- Improved cover: +10 Reflex instead of +5, no damage from area attacks that fail
  to hit Reflex, +5 Stealth. Total cover (no line of effect): cannot be attacked (158).
- Damage reduction: ignores the stated amount from every attack; types after the
  slash bypass it. **Multiple DR values do not add:** use whichever DR most benefits
  the character for that damage type. Lightsabers ignore DR unless noted (158).
- Diagonal movement/counting: each diagonal square counts as 2; diagonal through
  low objects/difficult terrain counts as 4. No diagonal past a wall corner/end at
  a grid corner (158).
- Difficult terrain: double cost to enter; Large or bigger pays if any part of its
  fighting space enters it; does not block sight or give cover (159).
- Encumbrance and speed restated with `or`: medium/heavy armor or heavy load gives
  three-quarters speed; heavy armor/load run x3; no flying with heavy load (159).
- Fighting space: Small and Medium 1 square; Large 2 squares a side; Huge 3 a side;
  Gargantuan/Colossal only `much larger`, no number. Tiny and smaller space is not
  stated (159).
- Flanking: melee only, ally on the other side with opponent directly between, +2
  melee attack. Helpless: melee attacks +5, ranged no special bonus, Dexterity
  treated as 0 (-5 to Reflex) (159).
- Ion (159-160): on a successful attack, first subtract half the ion damage from
  hit points. Creatures without cybernetic prosthetics suffer no other effects.
  For droids, vehicles, electronic devices and cybernetically enhanced creatures:
  if reduced to 0 hp, -5 condition steps and unconscious/disabled; if ion damage
  before halving >= damage threshold, -2 condition steps. Rounding of the half,
  and order versus SR/DR, are not stated. See conflict note below.
- Line of sight: any point in attacker's fighting space to any point in target's,
  without touching a total-cover or total-concealment square; nicking a corner or
  running along a wall does not give sight. Other characters/creatures, low objects,
  difficult terrain and pits do not block sight. Line of effect ignores total
  concealment (160). Cf. looser ranged wording on 150.

### Movement, reach, shields, initiative actions, stun, unarmed (161-163)
- Occupied squares: may move through non-enemy, dead/unconscious/disabled enemy, or
  an enemy three or more size categories larger/smaller; tumbling is the trained
  Acrobatics route (161).
- Prone: -5 melee attack rolls; melee attacks against prone +5, ranged against
  prone -5; prone may upgrade cover to total at GM discretion (161).
- Reach: Small/Medium 1 square (adjacent only); larger creatures tend to have more,
  no reach-by-size table in this range; greater reach still attacks adjacent.
  Fine/Diminutive/Tiny must be in your space to attack you, and moving in provokes;
  you may melee, not ranged-attack, into your own space (161).
- Shield rating: some droids, devices and vehicles have SR. Damage from an attack
  is reduced by SR first; remaining damage goes to hit points, subtracting DR
  normally. If attack damage **exceeds** SR (strictly greater as printed), SR drops
  by 5, cumulative to zero. Recharge a device/vehicle: 3 swift actions same or
  consecutive rounds, DC 20 Mechanics, success +5 SR to normal maximum. A droid
  recharging its own: same actions, DC 20 Endurance, +5 to maximum (161).
  No personal energy shield, shield charges, once-per-encounter activation, or
  multiple-SR stacking rule appears in PDF 124-171.
- Shooting/throwing at an opponent adjacent to an ally: -5 attack, negated by
  Precise Shot (161).
- Delay: act at a later count, voluntarily reducing initiative for the rest of the
  encounter; among delayers wanting the same count, highest Initiative modifier
  goes first (161).
- Ready: one standard or move action with stated circumstances, taken before your
  next turn if triggered; the count you act on becomes your new initiative. If not
  triggered by your next action it is lost. If taken next round before your regular
  action, initiative rises to that point and you get no regular action that round (162).
- Squeezing: Large or bigger creatures through openings at least half their fighting
  space, ending where they can normally occupy; big droids/vehicles cannot unless
  compressible; Large or bigger cannot squeeze past enemies. No speed cost or
  penalty stated (162).
- Stunning (162-163): switch to/from stun is swift; blaster stun maximum 6 squares
  with no range penalties unless noted. Only creatures can be stunned; droids,
  vehicles and objects are immune. Successful stun attack subtracts half the stun
  damage from hit points; if that reduces the target to 0, -5 steps and unconscious;
  if stun damage before halving >= damage threshold, -2 steps. A creature knocked
  unconscious by stun does not die on a natural 1 or failure by 5+ on the regain-
  consciousness check, it simply remains unconscious. Rounding and SR/DR order silent.
- Unarmed attacks: normal bludgeoning, essentially melee; Medium 1d4 + Strength
  modifier, Small 1d3 + Strength modifier; talents/feats/abilities may increase it
  (163). No other size, and no unarmed die progression, in this range.

## Gated items in this range — explicit resolutions

1. **Ion/stun:** resolved above (159-160, 162-163): half to hp, pre-halving
   threshold test at `>=` for -2 steps, 0 hp = -5/unconscious or disabled, stun
   immunity and 6-square blaster cap, ion no-other-effect for non-cybernetic
   creatures. Not resolved: rounding, SR/DR order, whether the -2 replaces or adds
   to the ordinary -1 threshold step, area miss-half interaction.
2. **Load equality:** `>=` is heavy (140-141). Active-skills `>` would be wrong
   against this book; -10 is to the listed skills only, no attack penalty.
3. **Shields stacking / droid armor / inert speed / charges:** core range gives SR
   only for droids/devices/vehicles, SR before DR, -5 SR when damage exceeds SR,
   3-swift recharge checks (161). Personal shields, charges, activation limits,
   multiple shields, inert-shield ACP/max-Dex/speed, and droid armor are **silent**
   here (droids chapter is outside this lane).
4. **Nonproficiency:** weapon -5 attack (120), improvised treated nonproficient
   -5 (150), two-weapon/double nonproficiency is an additional -5 on that weapon
   (154). Armor nonproficiency: ACP -2/-5/-10 to attacks and listed skills and loss
   of equipment bonuses; Reflex armor bonus, max Dex and speed are not removed (132).
5. **Threshold equality:** `>=` everywhere it is tested — condition step, death/
   destruction at 0, objects, unconscious target, ion, stun (146, 148, 151,
   159-160, 162-163).
6. **DR stacking:** do not add multiple DR values; apply the single most beneficial
   for the damage type (158). SR is separate and applies before DR (161).
7. **Greater Penetrating:** silent in PDF 124-171.
8. **Tall/large token and range geometry:** book counts squares, diagonals count 2
   each (158), cover/sight use corners and any-point-in-fighting-space (157-160),
   burst centres are square corners (155). It gives **no** centre-to-centre,
   centre-to-corner or nearest-square distance algorithm, no height/tall-token rule,
   and no distance origin for multi-square attackers/targets. Matt/code decision,
   but diagonal-as-2 is the book counting rule to check code against.
9. **upgradePoints / stripping / canReduceRange:** no upgrade slots, stripping or
   Reduce Range in this range. Canonical range categories are only Heavy, Pistols,
   Rifles, Simple, Thrown (129); no Exotic, `Ranged Weapons` or melee range grid.
   The only category reduction here is an aimed targeting scope (140, 154).
10. **Accurate/Short label:** `accurate` and `inaccurate` are used (124, 127) but
    never defined in PDF 124-171, and 124's cross-reference to a definition `above`
    points at pages that do not contain one. No core-range authority for penalty,
    label, or Long-range exclusion.
11. **Flat-Footed override:** book value is derived — lose Dexterity bonus, keep
    Dexterity penalty (145, 149); no override concept. Duration wording conflicts
    (143 vs 149, above).
12. **Attack multiplicity collapse:** book requires the clones to exist — extra
    attacks from different sources are cumulative, targets declared per roll,
    two-weapon/double/Double/Triple penalties as above; three or more weapons alone
    still grant only one two-weapon extra (154-155).
13. **Autosize below Medium:** Small = 1 square, same as Medium (159). Tiny,
    Diminutive and Fine fighting space silent (they must enter a target's space to
    attack, 161); Gargantuan/Colossal space also unnumbered (159).
14. **OUT-condition skill penalty:** last step is helpless with no numeric penalty
    (149); unconscious/disabled cannot act (147-148). Any numeric OUT penalty in
    code is invented, not core.
15. **Gargantuan/Colossal unarmed progression:** silent. Core range states only
    Small 1d3 and Medium 1d4 (123, 163); no Large/Huge/Gargantuan/Colossal die and
    no bonus-die-size progression.
16. **Vehicle Fort/armor/threshold/DR/initiative, in part only:** nonliving Fortitude
    uses Strength (146), threshold size bonuses and SR/DR/condition rules apply to
    vehicles (146, 148, 158, 161). Vehicle armor, crew and initiative are in the
    vehicles chapter, outside this lane.
17. **Full Attack Enter/default and context-menu opener:** UI questions; book only
    fixes action cost, sources, order and penalties (154-155).

## Silent / ambiguous / internal conflicts (exact)

- Accurate/inaccurate undefined; exotic-weapon range category absent; range beyond
  long has no band (124, 127, 129). Range-table footnote numbers off by one (129).
- Critical `double damage`: roll-twice vs multiply, which bonuses double, and area/
  autofire natural 20/1 handling are not stated (145, 155-156).
- Two-handed negative Strength: `double Strength bonus (if any)` (145, 150) does not
  explicitly say a penalty stays single, doubles, or vanishes.
- Unarmed and half heroic level: melee damage formula includes floor(heroic/2)
  (145); unarmed is `essentially` melee but printed as die + Strength only (163).
- Armor vs heavy-load speed: `or` wording (140, 159) supports one three-quarters
  reduction, but no explicit non-stacking sentence. Size multiplier for the heavy-
  load threshold itself is not explicit (141). No speed-0 capacity tier.
- Ion conflict: general rule subtracts half ion damage from hp for everyone
  (159-160), while ion item text and cybernetics say droids/vehicles/devices/
  cybernetic creatures take full ion damage (129-130, 137). Both are in this book;
  this lane does not choose between them.
- Ion/stun: half rounding, SR/DR order, -2 vs ordinary -1, and whether stun/ion at
  0 can ever kill/destroy via the ordinary threshold-at-0 rule are not spelled out;
  stun text instead gives unconscious and no death on the regain check (162-163).
- Flat-footed end: acting at all (143) vs first regular turn (149). All-unaware
  surprise edge: `at least some unaware` (143) vs `some but not all aware` (150).
- Reaction cap per round not stated (144); opportunity attacks are capped separately.
- Fight defensively is introduced as a standard action yet modifies attack rolls
  that turn (152); exact action accounting with a full attack is not stated.
- Grab break clears one grabber per character level as printed (153); `character
  level` vs heroic level is not defined there. Grapple light-weapon damage after an
  initial hit says no attack roll necessary (153).
- Held-object Reflex formula as printed adds 10 plus the holder's full Reflex
  (minus armor/natural), which double-counts a base 10 on its face (151).
- Persistent conditions: other-means movement is allowed, yet multiple persistent
  conditions must all be removed before moving up (149) — scope of the second
  sentence is ambiguous.
- Second wind for a heroic droid (no Constitution score) and `level` in natural
  healing / unconscious recovery for nonheroic or beast levels are not defined here.
- Ranged line of sight: 150 says no obstructions including other characters; 160
  says other characters do not block sight (they can give cover, 157).
- Reach by size beyond Small/Medium, Gargantuan/Colossal fighting space, Tiny and
  smaller space, squeezing cost/penalties, and height/3D geometry: silent.
- `Table 9-1: Actions in Combat` is promised on 150; the table actually printed as
  9-1 is object statistics (151). No action-summary table in this range.
- Damage threshold test versus SR/DR: SR then DR for hp damage is stated (161), but
  whether threshold compares raw or post-reduction damage is not.
- Shield rating drop uses `exceeds` (161), unlike threshold `equals or exceeds`;
  whether that is deliberate is not commented on. Multiple SR sources silent.

## Gaps

- Item-level data deliberately not transcribed (prices, damage, weights, ammo,
  named suits/objects/services); check coded items against printed 122-123,
  126-127, 131-132, 135, 141, 151-152 and their descriptions.
- Cross-references outside lane: skills (Acrobatics, Mechanics, Treat Injury,
  Survival), feats/talents, vehicles, droids, hazards. No values imported from them.
- Scan quality: all 48 pages legible at 140 dpi; diagrams on 155, 157, 159, 160,
  162, 163 viewed, captions consistent with the rules above. No page missing.
