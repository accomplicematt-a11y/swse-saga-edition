# SWSE Core deep scan — lane 2 (PDF 65–123)

Source: Matt's owned `SW_Saga_Edition_Core_Rulebook_pdf.pdf`, rendered at 140 dpi and viewed page by page. This is a paraphrased functional audit in my own words: no reproduced prose, tables, stat blocks, or complete feat/power/talent lists or texts. Brief values are included only where needed to audit code. “Silent” below means silent **in PDF 65–123**, not necessarily in the whole book or errata.

## Coverage log

Offset verified from folios throughout: **PDF = printed + 8**. Chapter openers are unfoliated but fall exactly in sequence.

| PDF | Printed | Content viewed |
|---:|---:|---|
| 65 | 57 | Skills summary; trained/untrained; check formula |
| 66 | 58 | Making/advancing checks; opposed/DC; untrained; retry |
| 67 | 59 | DC and circumstance guidance |
| 68 | 60 | Time, concentration/AoO; take 10/20 |
| 69 | 61 | Cooperation; ability checks; skill-entry format, armor penalty |
| 70 | 62 | Skill matrix (not reproduced); Acrobatics begins |
| 71 | 63 | Acrobatics; Climb begins |
| 72 | 64 | Climb; Deception begins |
| 73 | 65 | Deception difficulty and combined uses |
| 74 | 66 | Deception ends; Endurance |
| 75 | 67 | Gather Information |
| 76 | 68 | Gather Information ends; Initiative, Jump, Knowledge, Mechanics begins |
| 77 | 69 | Mechanics: devices/explosives |
| 78 | 70 | Mechanics ends; Perception |
| 79 | 71 | Perception ends; Persuasion; Pilot begins |
| 80 | 72 | Pilot ends; Ride; Stealth begins |
| 81 | 73 | Stealth ends; Survival begins |
| 82 | 74 | Survival, Swim, Treat Injury begins |
| 83 | 75 | Treat Injury ends; Use Computer begins |
| 84 | 76 | Use Computer |
| 85 | 77 | Use Computer ends; Use the Force |
| 86 | 78 | Chapter V opener, unfoliated |
| 87 | 79 | Acquiring feats; prerequisites; entry format |
| 88–89 | 80–81 | Feat summary matrix (not reproduced) |
| 90–97 | 82–89 | Individual feat descriptions, alphabetical, every page viewed |
| 98 | 90 | Chapter VI opener, unfoliated |
| 99 | 91 | Force background/eras |
| 100 | 92 | Eras; Force Points begin |
| 101 | 93 | Force Point gain/spending; Dark Side score begins |
| 102 | 94 | Transgressions; tracker; atoning begins |
| 103 | 95 | Atoning/heroism; learning and using powers; suite |
| 104 | 96 | Regaining powers; descriptors; power format/descriptions begin |
| 105–108 | 97–100 | Individual power descriptions; Force talents begin p.100 |
| 109 | 101 | Force talent trees; techniques begin |
| 110 | 102 | Techniques |
| 111 | 103 | Techniques end; secrets; traditions begin |
| 112–113 | 104–105 | Jedi tradition/background; Sith begins |
| 114 | 106 | Sith ends; other traditions |
| 115 | 107 | Two tradition talent trees/memberships |
| 116 | 108 | Chapter VII opener, unfoliated |
| 117 | 109 | Character details, name, age |
| 118 | 110 | Age categories and aging effects (tables not reproduced) |
| 119 | 111 | Appearance, height/weight, personality |
| 120 | 112 | Background, goals, Destiny and Destiny Points begin |
| 121 | 113 | Spending/transferring Destiny Points; sample-destiny format |
| 122 | 114 | Sample destinies |
| 123 | 115 | Sample destiny ends; death and Destiny |

No pages were illegible or skipped. Art/quote/background pages contain no additional code rules beyond the membership/era points noted below.

## Skills system

### Formula and advancement (printed pp.57–58)
- Check = **1d20 + floor(character level/2) + key ability modifier + miscellaneous modifiers**, plus **+5 if trained**. Level 1 therefore adds +0 for level.
- Miscellaneous modifiers are expressly illustrated by armor check penalties and bonuses from talents, feats, or equipment (p.58). **The condition track is not named in the skill formula on pp.57–58**; see gated flags.
- Starting trained count comes from starting heroic class plus Intelligence modifier, minimum 1 trained skill; initial choices are class skills (pp.57–58). Later training is via the training feat (p.88), which selects one untrained **class** skill and may be repeated for different class skills.
- Skill Focus (p.88): **+5 competence** to one trained skill; repeatable only for a different trained skill, effects do not stack on the same skill. It has no separately printed prerequisite line, but its benefit itself requires the chosen skill to be trained.
- DC checks succeed on equal-or-exceed. Opposed checks: higher result wins; tie goes to higher skill modifier; if modifiers also tie, roll again (p.58). Code should not silently award opposed ties to attacker/defender where this general rule applies, though individual entries sometimes phrase success as equal-or-exceed a defense/result and should follow their specific text.

### Trained-only, and an internal Use the Force conflict
- A wholly trained-only skill cannot be checked untrained (pp.58, 61). The matrix/entry format also allows a generally usable skill to have trained-only applications (pp.61–62). Mechanics is the clear wholly trained-only core skill in this chapter (pp.62, 68).
- **Conflict:** pp.57–58 use Use the Force as an example that cannot be used untrained, but the p.62 matrix marks it usable untrained with some trained-only uses, and p.77 requires Force Sensitivity while marking only some applications trained-only (e.g. activating powers, trance, moving a light object, sensing the Force); other applications on p.77 are not so marked. Exact audit position: do not implement a blanket untrained ban from pp.57–58 without a ruling/errata; the specific entry supports Force-Sensitive untrained use for unmarked applications, and no checks at all without Force Sensitivity.
- Knowledge is parameterized by field each time it is taken as trained; expert use is trained-only, common use is not (p.68). Code needs subskill identity, not one trained flag.
- Force Sensitivity makes Use the Force a class skill (pp.62, 77, 85).

### Take 10 / take 20, time, cooperation, retry
- Take 10 (p.60): only when not rushed, threatened, or distracted; **not untrained**, subject to GM exceptions for truly routine activity. Specific “can take 10” lines do not expressly repeal the untrained restriction.
- Take 20 (p.60): only with ample time and no penalty for failure; takes twenty times the normal time. It is not merely a player-selected natural 20 for triggers: this range is **silent** on whether take-20 counts as a “natural 20” for suite/talent triggers, and Use the Force in any case forbids take 20 (p.77).
- Concentration skills generally provoke an attack of opportunity if attempted in a threatened area (p.60); action/time is application-specific.
- Cooperation (p.61): one leader; each helper checks DC 10, cannot take 10 on the aid check, and each success gives the leader +2 circumstance. GM limits useful helpers; helpers need not always use the same skill.
- Ability checks (p.61): 1d20 + ability modifier only — no half level or trained bonus is stated.
- Retry default (pp.58, 61): generally allowed, potentially indefinitely, with time and failure consequences; if an entry omits Retry, no inherent penalty beyond time. Important specific limits include: Knowledge cannot be rerolled for the same failed question (p.68); failed Persuasion bars further Persuasion against that creature for 24 hours (p.71); Deception generally cannot be retried in the same circumstances after suspicion, but feinting can (p.66); Swim allows a new check the round after failure (p.74); Mechanics usually retries unless the failure consequence prevents it (p.70).
- Take-10/20 exceptions, code-relevant summary (not a DC table): Acrobatics neither (p.63); Climb, Deception (except feint), Gather Information, Initiative, Knowledge, Persuasion, Pilot (except increasing speed), Ride, Stealth, Swim, Treat Injury, and Use the Force allow 10 but not 20 (pp.64–77); Jump and Survival allow 20 only absent danger/failure penalty (pp.68, 74); Mechanics allows both except no 20 for jury-rigging (p.70); Perception allows both (p.71); Use Computer allows both except no 20 to improve access (p.77). Endurance (p.66) has no Special take-10/20 line in its entry, so the general conditions are all this range states.

### Armor check penalty
- Only skills flagged for it, and only when wearing armor the character is **not proficient** with: light −2, medium −5, heavy −10 (p.61). The flagged set is the physical/initiative group shown pp.62/82; do not apply it to every Dex/Str skill by inference (notably Pilot is not flagged, p.71).
- Armor proficiency entries (p.82) also remove the same nonproficiency penalty from **attack rolls** and allow the armor's special equipment bonuses; nonproficient wearers get none of those special bonuses. Typo flag: the light-armor “Normal” paragraph says “heavy armor” while giving the −2 value; p.61 and context make the intended tier clear, but the scan text is internally misworded.
- Silent in this range: stacking multiple worn armors, shields as armor for this penalty, and droid-armor treatment.

### Application mechanics worth modelling (pp.62–77)
- Many applications are defense-targeting rather than DC-only (social, feint/diversion, computer access, Force uses), opposed (stealth/perception, deception/perception), tiered by margin, or gated by tools, attitude, size, speed, cover, distance, language, or target Intelligence. A generic DC field alone is insufficient.
- Condition interaction is mostly **movement on the track**, especially persistent Endurance steps with application-specific recovery (p.66), jury-rig/repair and vehicle power/shields (p.70), and Pilot speed failure (p.72). Persistent steps need a typed recovery condition; this range does not define the numeric penalty per step.
- Initiative is a skill and takes armor penalty; a pilot applies vehicle size modifier, and trained Pilot can substitute Pilot for Initiative in vehicle combat (pp.68, 71–72).
- Perception distance/cover penalties and Stealth size/speed modifiers exist (pp.70, 72); exact tables should be entered from the book, not inferred from token geometry.
- Treat Injury: first aid/surgery/long-term care have different training, kit, time, self-treatment, repeat-benefit, and failure rules (pp.74–75); surgery failure can damage the patient. Do not collapse to one heal action.
- Use Computer has a computer-attitude state gating applications, equipment bonus from a friendly/helpful computer, and hostile trace/lockout consequences (pp.75–77).
- Use the Force (p.77): Charisma-based; Force Sensitivity required; power activation itself requires no extra action beyond the power; trance, light-object movement, intuition, sensing, surroundings, and telepathy have distinct actions/gates. Take 10 yes, take 20 no.

## Feats system and prerequisites

- General feats are not class-restricted if prerequisites are met. One at creation/1st, then at character levels 3, 6, 9, 12, 15, 18; multiclass uses total character level. Class bonus feats use class lists; Humans get an extra 1st-level feat they qualify for (p.79).
- Prerequisites may be ability score, feat, trained skill, BAB, special skill requirement, and/or minimum class level (p.79). Individual entries also use size, species trait, non-droid status, and weapon proficiency/choice (pp.82–89), so the p.79 type list is not exhaustive in practice.
- Numeric prerequisites are minima. A feat may be gained at the same level its prerequisite is gained. **If a prerequisite is lost, the feat cannot be used until it is regained** (p.79) — validation must be live, not only at acquisition, and should disable rather than delete.
- Repeatability/parameterization exists only where the entry says so; chosen weapon/group, skill, language set, exotic weapon, etc. are part of feat identity. Some repeats stack (e.g. threshold), others expressly do not stack and must choose a different target (pp.86–89).
- Weapon nonproficiency: −5 to attack rolls (pp.84, 89). Exotic proficiency is per specific exotic weapon, not a group (pp.84, 89). Vehicular Combat additionally makes the pilot proficient with pilot-operated vehicle weapons while piloting (p.89) — relevant to vehicle-weapon proficiency code.
- Extra-damage non-stacking is explicit among the aimed/burst/rapid ranged options and between the two melee extra-die options (pp.82–88); code needs exclusion groups, not additive dice.
- Attack multiplicity: normal full attack making more than one attack is −10 to all attack rolls for the round in the dual-weapon entries; the dual-weapon chain reduces its case to −5/−2/none, only with a proficient weapon (p.84). Double Attack adds one attack at −5 to all until next turn for the chosen weapon/group; Triple Attack adds another −5 and expressly stacks with Double Attack (pp.84, 89). **Silent/ambiguous in this range:** exact combined arithmetic when dual-weapon, Double/Triple, and other full-attack sources are mixed, and whether “for the round” vs “until start of next turn” differ intentionally.
- Dodge bonuses stack with each other and are lost when Dexterity bonus to Reflex is lost (pp.84, 86). Combat Reflexes permits attacks of opportunity while flat-footed and adds Dexterity-modifier extra AoOs, still one per opponent (p.83). This range does not define a general Flat-Footed override hierarchy.
- Internal discrepancy: the summary matrix and full entry disagree on the improved rage bonus value (pp.80 vs 84). Audit against errata/ruling; do not silently pick the matrix.
- Unarmed size progression: p.86 states base unarmed dice only for Small, Medium, and Large, with die-step increases from the martial-arts chain. **Gargantuan/Colossal (and smaller-than-Small) unarmed progression is silent in this range.**
- Improved Damage Threshold: +5, repeatable and stacking; normal threshold is described as Fortitude Defense plus a size modifier for Large and above (p.86). Threshold **equality** (damage equal vs exceeding) is not defined in this range.

## The Force

### Force Points (pp.92–93, 85, 88)
- Everyone can use Force Points; Force Sensitivity is not required. Start with 5 at 1st level. On gaining a level, unspent points from the previous level are lost and the new pool is **5 + floor(new character level/2)**, unless a prestige class grants more.
- Force Boon (p.85) gives three additional Force Points at each level. Silent here on retroactivity if taken late and on interaction wording with prestige-class pools beyond “additional.”
- Roll boost: on your turn, free action, once per round, add the best of 1d6 (levels 1–7), 2d6 (8–14), or 3d6 (15+) to a single attack roll, skill check, or ability check. Strong in the Force changes those dice to d8s (p.88) and has no printed prerequisite.
- Other spends: activate talents/techniques/secrets/powers as stated; regain one spent power; reaction to avoid death at 0 hp and fall unconscious instead; swift action to lower Dark Side Score by 1 (p.93, subject to atoning limits p.95). Unless noted otherwise, **only one Force Point per round**.
- **Action conflict:** p.93 says regaining one spent power with a Force Point is a swift action; p.96 says reaction. Exact book conflict — needs errata/Matt ruling.
- Ambiguity: the roll-boost text says “on your turn,” while death avoidance is a reaction and many power/talent spends are reactive; the one-per-round cap is general “unless noted otherwise,” but this range does not define round boundaries for off-turn spends.

### Dark Side (pp.93–95)
- Score starts 0, increases by 1 per evil act as adjudicated, maximum equals Wisdom score. Equal to Wisdom = fully dark; hero normally becomes GM-controlled unless the GM allows an anti-hero.
- Major/moderate/minor transgressions are GM guidelines, not a deterministic code table. Using a dark-side-descriptor power is expressly major/+1 (pp.94, 96).
- Wisdom increase adds tracker capacity. Silent: what happens mechanically if Wisdom later drops below the current score.
- Tainted (not fully dark) characters can reduce score by 1 by sacrificing a Force Point in atonement, or by dramatic heroism without calling on the dark side. A fully dark character cannot atone that way; accepted dramatic heroism drops the score to 1 and drains all current Force Points (p.95).

### Suite, refresh, powers mechanics (pp.85, 95–100)
- Force Training requires Force Sensitivity and trained Use the Force. Benefit: add **1 + Wisdom modifier (minimum 1)** powers; duplicates allowed as extra uses. Repeatable. If Wisdom modifier permanently increases, gain one power per Force Training feat taken (pp.85, 95).
- Wording flag: p.85's repeat sentence, read literally in the scan, appears to omit the “1 +”/minimum when describing later selections, while p.95 and its example support each selection granting at least one and permanent Wisdom-modifier increases granting one per instance. Do not code repeats as Wisdom-modifier-only without a ruling.
- Powers cannot be changed once selected without GM approval (p.95). Suite entries are copies/uses, not merely known flags.
- Activation: Use the Force check; result may be all-or-nothing, tiered, defense-targeting, or opposed. For tiered powers the check sets the maximum tier, and a lesser effect may always be chosen. Below baseline, nothing happens and the action is wasted. **The power is spent whether the check succeeds or fails** (p.95).
- Refresh: all powers after combat plus 1 minute's rest; all spent powers at end of your turn on a natural 20 on a Use the Force check; one power for a Force Point (action conflict above); plus specific talents (p.96). Silent: whether the natural-20 refresh includes the power just spent if it was spent that turn — “all spent … at the end of your turn” suggests yes, but no explicit example.
- Descriptors (p.96): dark-side use raises Dark Side Score by 1 and a Force Point cannot modify its activation check; if Dark Side Score is 1+, a Force Point cannot modify a light-side activation check; mind-affecting has no effect on mindless or immune creatures. Ambiguity: “modify the check” does not expressly forbid a power's separate Force-Point enhancement, but the one-point-per-round cap still applies unless noted.
- Power entries (pp.96–100) vary by action (including reactions), target/area/line of sight, defense, margin tiers, condition movement, concentration/maintenance with a new check, opposed checks, and optional Force/Destiny Point enhancements. Area powers can have half effect on a miss where stated; do not generalize. Exact per-power values must be data-entered from the book; none are reproduced here.
- Typo flag: one light-side power's highest tier on p.100 refers to itself rather than the previous tier; intent is contextual, not clean code authority.

### Talents, techniques, secrets, traditions (pp.85, 100–107)
- Talent source, book answer in range: a Force-Sensitive character may, **whenever they would gain a new talent**, select a Force talent instead if prerequisites are met (p.85); p.100 repeats this for normal talent gains (example: odd heroic class level) and allows the four general Force trees, or a tradition tree if a member. This supports source-agnostic substitution at talent-gain time; it does **not** state that any talent item can later be retrained/swapped, nor define a UI prompt contract.
- Dark Side tree requires score 1+ to select, and access to all its talents is lost if score falls to 0 until it rises again (p.101) — live gating again.
- Talent prerequisites in range include prior talents, ability score, and knowing a named power. Some talents are repeatable for extra uses; some substitute Use the Force for another skill and treat the character as trained for that talent's purposes, carrying reroll entitlements across (pp.100–101).
- Techniques are generally from certain Force-using prestige classes; once selected, cannot be changed (pp.101–103). Secrets are usually from powerful Force prestige classes, cost a Force or Destiny Point as stated, normal per-round spending limits apply, and once selected cannot be changed (p.103).
- Secret mechanics modify damage dice, range, target count, action type, or cone shape (p.103); range extension does not remove line-of-sight requirements. Percentage dice increases need a rounding ruling — silent here.
- Traditions: membership conditions are per tradition; multiple memberships are possible but uncommon (p.104). Tradition talents require Force Sensitivity **and** membership (pp.106–107). Era/native/mentor conditions are narrative gates, not purely numeric prerequisites.

## Heroic traits and Destiny

- Age (p.110): generated scores are adult scores; age-category adjustments are cumulative; no ability can be reduced below 1 by aging. Child/young-adult penalties unwind as the character ages into later categories. Species age bands and exact adjustments are tables on p.110, not reproduced. Code should store base scores plus age category, not bake aging in irreversibly.
- Appearance/height/weight/personality/background/goals (pp.109–112) are descriptive; average height/weight by species is a table, with explicit freedom to vary.
- Destiny is **optional**, decided before the campaign; only heroic characters receive Destiny Points/in-game benefits, and only a character with a destiny can gain or spend them. A destiny need not be chosen at start, or ever; player-chosen or GM-secret (p.112).
- Points: 1 at 1st level and another at each level, accumulating up to character level if unspent (pp.112–113; the 5th-level example caps the illustration at 5, so do not double-count 1st).
- Spending takes no action and buys one listed category of benefit: automatic critical, automatic miss against you even after resolution, act out of turn, take damage meant for a reachable ally, enhance certain powers, use certain secret applications, or gain 3 Force Points (p.113).
- On fulfillment, remaining points may be kept (unspendable until a new destiny is chosen) or given away, maximum 1 to any single ally; no other transfers (p.113).
- Sample destinies each define GM-determined short-term bonus/penalty triggers and permanent fulfillment benefits (pp.113–115); bonuses are typed “destiny” where stated. Death while fulfilling/pursuing can produce a GM-controlled Force spirit, ally bonuses for noble sacrifice, or an optional vengeance bonus that raises a Force-user's Dark Side Score by 1 (p.115).
- Silent/ambiguous: Destiny Point per-round limit is not stated on pp.112–113 (p.103 refers to “normal limits” on spending Force and Destiny Points during a round, but this range only quantifies the Force Point limit); stacking of multiple destiny bonuses; whether a character who adopts a destiny late retroactively receives points for prior levels.

## Gated items from TEST60 assessment — book answer or silence in this range

- **OUT-condition skill penalty:** **silent in PDF 65–123.** The skill formula (pp.57–58) does not name condition, and the condition track's numeric penalties/OUT state are not defined here (entries cross-refer to pp.148–149). No authority in this lane for applying, or not applying, a skill penalty at OUT.
- **Greater Penetrating:** not present in the Core feat chapter viewed (pp.79–89). Silence; not Core-lane-2 authority.
- **Accurate / Short label:** “Accurate” as a weapon property/label was not seen in this range. “Short” is a ranged-weapon range category in Far Shot (p.85): normal penalties are short −2, medium −5, long −10. Equipment/combat lanes must settle Accurate.
- **canReduceRange / Far Shot (p.85):** real Core mechanic, but narrower than a generic flag. With a ranged weapon against targets at short, medium, or long range, the range category is considered one less, explained as penalties 0 / −2 / −5 respectively. **Ambiguous:** whether short-treated-as-point-blank also grants point-blank-only benefits (the explanatory sentence only fixes the penalty), and it does not state any ability to attack beyond long range. Do not code it as extending maximum range.
- **Talent-source:** answered for Force talents (pp.85, 100, above): substitution whenever a talent would be gained, prerequisites/membership permitting. No dialog/prompt contract, retraining, or non-Force cross-class talent source rule in this range.
- **Nonproficiency:** weapon −5 (pp.84, 89); armor −2/−5/−10 to attacks and flagged skills, plus loss of special equipment bonuses (pp.61, 82); pilot-operated vehicle weapons covered by Vehicular Combat while piloting (p.89).
- **Flat-Footed override:** only specific interactions (Combat Reflexes AoOs while flat-footed, p.83; balancing/feint/pin Dexterity loss, pp.62, 66, 87; dodge loss with Dexterity loss, pp.84, 86). No general override hierarchy.
- **Threshold equality / DR stacking:** threshold composition and +5 feat on p.86, but equality silent; a damage-reduction talent exists on p.101 with no stacking rule in range.
- **SPECIES prerequisite recording:** individual feats use species trait, non-droid, and size gates (pp.82–89), and traditions use native/era membership (pp.104–107), but p.79's prerequisite type list does not name species as a general type. Record the specific gate, not an invented uniform species prerequisite.
- **Gargantuan/Colossal unarmed:** silent beyond Large (p.86).
- **Attack multiplicity collapse:** values above; mixed-source arithmetic ambiguous.
- **First-level ordering:** same-level prerequisite gain is allowed for feats (p.79); initial trained skills are class + Intelligence (pp.57–58). No complete creation-order algorithm in this range.
- **Ion/stun, vehicle Fort/armor/threshold/DR/initiative, shields stacking, load equality, classless HP, crew/gunners, cargo, upgrade points, macros, token geometry/autosize, Enter-to-attack:** no governing rule in this range beyond the skill/feat touchpoints noted (Pilot/Mechanics/Vehicular Combat). Silence here is not a ruling.

## Gaps

- Errata/clarifications were not in this lane and may resolve the conflicts flagged: Use the Force untrained, Force-Point power-regain action, Force Training repeat wording, rage matrix vs entry, light-armor typo, p.100 tier typo.
- Condition-track penalties, combat actions, range bands, armor/equipment properties, prestige-class Force Point/technique/secret grants, and class talent/bonus-feat lists live outside PDF 65–123 and were not imported.
- Per-skill DCs, per-feat/power/talent/destiny texts, and species age/height tables were viewed but deliberately not reproduced; data entry must read the cited printed pages directly.
