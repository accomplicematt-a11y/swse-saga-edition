# Star Wars Saga Edition books digest — for SWSE v14

Created 2026-12-14 EST from Matt's Google Drive copies. See BOOKS-INVENTORY.md for dedupe and coverage.

**Honest coverage:** 14 official books mapped and paraphrased at contents/chapter/system level, with systematic skims where text exists and visual contents/representative pages where scanned. This is not a line-by-line OCR/transcription, and it deliberately contains no copied prose, rule tables, or stat blocks. Exact values must be checked on the cited PDF page before coding or data entry. SagaBorn is a separate fantasy system and is excluded.

**Key v14 takeaways:** shared actor model for heroes/NPCs/droids/beasts/vehicles/starships/units/hazards/organizations; class-level advancement history; species/near-human builder; skills/feats/talents/Force as linked items; condition track, Force/Destiny/Dark Side resources; crew-linked vehicles with declared fields for type, captain, crew, cargo, cost and challenge level; modification slots across gear/droids/ships; organizations, skill challenges, mass combat and hazards as first-class tools; era/source-page tagging.

# SWSE books — Section A digest

**Method and limits.** This is an original, high-level structural digest for system design, based on each book's table of contents and selected representative pages rendered visually with `pdftoppm`. It is **not** a full-text digestion or OCR of the scanned books, and it deliberately contains no copied prose, rule tables, numeric stat blocks, or complete ability text — only brief titles/labels and paraphrase. No `tesseract` was available. Exact mechanics and content entries must be checked page-by-page in Matt's PDFs (or entered by the user) before implementation. Printed page numbers below are the books' own folio/contents numbers, not PDF page numbers.

Common design lesson across all five: build one extensible core (actors, classes, talent trees, feats, skills, Force powers, gear, vehicles) and treat era books as **tagged content packs and optional subsystems**, not as separate character models. Every content record should carry `source {book, printedPage}`, `era[]`, `tags[]`, and prerequisites as structured data plus a free-text note for the inevitable exceptions.

---

## 1. Core Rulebook — `SW_Saga_Edition_Core_Rulebook_pdf.pdf`

- **Exact PDF:** 334 PDF pages. Printed book runs to p.287 (character sheet), followed in this file by back cover and appended material.
- **Text/OCR limits:** overwhelmingly scanned images. Measured extractable text (>20 characters) on 46 PDF pages: PDF 49–55 and 296–334. (The brief said 44 text pages; the difference is counting method — two of these are near-empty title/cover pages for the appended documents.) Those text pages are **not the core chapters**: PDF 49–55 is an inserted web-enhancement about a tech-specialist archetype and equipment modification, interrupting the scan (PDF 56 resumes at printed p.48, so offset shifts from PDF = printed+1 to PDF = printed+8); PDF 296–334 appends a species web-enhancement, a second copy/variant of the tech-specialist material including a labelled house rule, errata and official clarifications, stat-block errata, and a conversion guide from the earlier edition. Treat appended/house-rule material as a separate, clearly flagged source layer — never silently merged into core.
- **Printed page–topic map (major topics only):**
  - Foreword 5; Introduction 6 (play basics, eras, character creation 13)
  - Ch.1 Abilities 16; Ch.2 Species 20; Ch.3 Heroic Classes 34 (Jedi, Noble, Scoundrel, Scout, Soldier; multiclassing 54)
  - Ch.4 Skills 56; Ch.5 Feats 78; Ch.6 The Force 90 (Force Points, Dark Side, powers, talents, techniques, secrets, traditions)
  - Ch.7 Heroic Traits 108 (details, Destiny); Ch.8 Equipment 116 (money, restricted items, weapons, explosives, armor, gear, services, encumbrance)
  - Ch.9 Combat 142; Ch.10 Vehicles 164 (scale, types, combat, descriptions); Ch.11 Droids 184 (droid heroes, traits, systems, modification, samples)
  - Ch.12 Prestige Classes 204 (Ace Pilot, Bounty Hunter, Crime Lord, Elite Trooper, Force Adept, Force Disciple, Gunslinger, Jedi Knight, Jedi Master, Officer, Sith Apprentice, Sith Lord)
  - Ch.13 Galactic Gazetteer 226; Ch.14 Gamemastering 238 (encounters, XP, adventures/campaigns, hazards, gravity, visibility)
  - Ch.15 Eras of Play 258; Ch.16 Allies and Opponents 272 (beasts, nonheroic characters, archetypes, other species); Index 286; Character Sheet 287

### System content, paraphrased

A d20-derived, level-and-class game streamlined toward a small set of broad skills, three defenses, and customization through feats and talent trees rather than long fixed class-feature lists. Character creation flows: generate six abilities, pick species, pick a heroic class, assign/adjust abilities, then derive hit points, defenses, damage threshold, attack bonuses, speed, Force Points, skills, feats, talents, and gear. Species supply ability adjustments, size/speed, languages, and special traits, sometimes conditional on training. Heroic classes define starting durability, defense bonuses, proficiencies, class skills and number trained, base attack progression, and an alternating cadence of talent and bonus-feat choices; multiclassing and prestige classes mean a character is a **stack of class levels**, not one class string. Skills are trained/untrained with focus and circumstance modifiers rather than point ranks, and some skills subsume many applications (notably the Force, computers, mechanics, piloting, perception, persuasion). Feats have prerequisites and may be repeatable or parameterized (e.g. tied to a chosen skill or weapon group). Force use is skill-check driven, with a suite of known powers that are expended and refreshed, Force Points as a spendable pool, a Dark Side score with consequences, and higher-order customization via talents, techniques, secrets, and traditions. Destiny is an optional long-arc layer with its own points and benefits.

Combat needs initiative, surprise, action types (standard/move/swift/full-round/reactions), condition track, damage threshold, criticals, area/autofire, cover/concealment, grappling and other special cases. Equipment is more than a price list: legality/restriction, weapon groups, damage types, stun settings, range bands, ammunition/power, armor interacting with defenses and Dexterity limits, upgrades/accessories, encumbrance, credits and services. Vehicles/starships reuse the combat engine at different scales, with their own size categories (including subdivided very large ships), defenses, hull/shield values, crew and passenger roles, weapons and firing arcs, speed in character and starship scale, hyperdrive, cargo and consumables; occupant skill and the craft's computer both feed rolls. Droids are simultaneously characters, equipment, and modular builds: degree/type, locomotion, appendages, systems, reprogramming, memory, and modification. NPCs span beasts, nonheroic classes, archetypes, and named heroes, so the actor model must tolerate sparse stat blocks as well as full PCs. Gamemastering adds encounter building, XP/rewards, hazards and environments — useful as journal/tooling, not actor fields.

### Foundry v14 implications

- **Actor types:** `hero` (PC/full NPC), `nonheroic`/archetype (or hero with a flag and nonheroic class), `beast`, `droid` (could be hero + droid chassis item — preferable for droid PCs), `vehicle` (ground/airspeeder/starship/capital/station via subtype + scale). Keep a shared template: abilities, HP, defenses, threshold, condition, speed, size, senses, languages.
- **Derived, not stored:** ability modifiers, heroic level, defenses, threshold, BAB, skill totals, grapple, encumbrance. Use Foundry v14 `TypeDataModel` schemas and `prepareDerivedData`, with explicit `misc`/override fields and Active Effects for gear/talent/condition modifiers. Show a breakdown tooltip for every derived number — SWSE players will audit stacking.
- **Class as Item with levels:** each class item stores levels taken, hit die/HP per level (record actual HP gained per level for reversibility), BAB progression key, defense bonuses, proficiencies, class skills, talent-tree access, bonus-feat list. A level-up wizard should record choices per level (talent/feat/ability increases/skills) in an advancement log, because prerequisites and retraining need history.
- **Items:** species, class, prestige class, feat, talent (with `tree`, prerequisites, repeatable), Force power (suite copies, expended state, descriptors, action, target, check-vs-defense), Force technique/secret, tradition, destiny, weapon, armor, gear, explosive, droid system, vehicle weapon/system, language, condition/hazard. Parameterized feats/talents need a `choice` field (skill, weapon group, ally, etc.).
- **Skills:** fixed skill dictionary in system config, with ability, trained-only applications, armor check penalty flag; actor stores trained/focus/misc per skill. Knowledge and similar sub-skills need subkeys. Roll dialog: circumstance, condition track, Force Point spend, rerolls, take-10/20 where allowed.
- **Force UI:** separate tab — Use the Force total, Force Points, Dark Side score vs. Wisdom, power suite with expended/refresh (encounter rest, natural-20 style triggers as manual buttons), regimens/techniques/secrets. Dark Side and Destiny need GM-visible trackers and optional-rule world settings.
- **Combat:** condition track as a first-class status with automatic penalties; damage application that checks threshold and prompts condition movement; action economy tracker optional; token bars for HP and condition (vehicles: HP/shields). Range bands differ by scale — measurement helpers should be scale-aware.
- **Vehicles:** linked crew actors by role (pilot, gunner, engineer, commander, systems), weapons as items with arc/crew requirement, shields with current/max and recharge state, scale field driving grid distance and damage conventions. Capital ships need battery/grouped weapons and carried craft.
- **Compendia:** ship the system with empty/schema-only packs plus user-imported content; keep errata as an overlay flag (`errataApplied`) and web enhancements/house rules in separate packs.

---

## 2. Jedi Academy Training Manual — `Jedi_Academy_Training_Manual_pdf.pdf`

- **Exact PDF:** 162 PDF pages; printed content to about p.159.
- **Text/OCR limits:** scanned image PDF; the only extractable text found is a non-book notice on PDF 161. No OCR performed; digest from contents plus sampled pages (skills/regimens, lightsaber construction).
- **Printed page–topic map:**
  - Introduction 4 (courses of study 6)
  - Ch.I Power of the Force 8 (new skill applications 10, Force regimens 10, Jedi talents 14, Force talents 14, prestige-class talents 17, feats 23, Force powers 24, lightsaber form powers 29, Force techniques 36, Force secrets 37)
  - Ch.II Philosophy 38 (nature/aspects of the Force, Padawans and apprentices 43, applications, Dark Side influence 47)
  - Ch.III Equipment & Artifacts 48 (melee weapons 50, advanced lightsaber construction 54, lightsaber accessories/modifications 60, ranged weapons 61, armor 61, other equipment 63, holocrons 64, Sith artifacts 68)
  - Ch.IV Affiliated Programs 70 (Force traditions: Aing-Tii Monks, Baran Do Sages, Fallanassi, Iron Knights, Matukai, Seyugi Dervishes, Shapers of Kro Var, Tyia, Wardens of the Sky, Zeison Sha)
  - Ch.V Instructors & Alumni 92 (named Force-users); Ch.VI Dangers of Study 112 (Dark Siders, spirits/entities, beasts 131)
  - Ch.VII Studying Abroad 148 (light/dark places, academies, notable locations and inhabitants)

### System content, paraphrased

The Force-expansion book. It deepens the single Force skill with new trained applications, and adds **Force regimens**: downtime training exercises learned through a feat, performed over time (sometimes needing a partner, place, or props), resolved with a check whose degree of success sets a temporary benefit, with limits on how many regimen benefits can run at once and a lockout after failure. It expands talent trees for Jedi, generic Force-users, and Force prestige classes; adds feats; a large set of new Force powers including **lightsaber form powers** tied to fighting styles; and more techniques and secrets, many of which modify specific named powers. Philosophy material is mostly roleplay and campaign framing, but master/apprentice relationships and Dark Side influence suggest relationship and temptation tracking. Equipment centers on personalized lightsabers: many hilt types, crystals with different benefits for the attuned builder versus any wielder, accessories and modifications, and a construction process gated by level and a check whose difficulty depends on hilt and components. Holocrons and Sith artifacts are unique items that teach, tempt, or grant abilities. Tradition chapters bundle lore with tradition-specific talents and gear. The back half is named NPCs, Dark Side threats, Force-sensitive beasts, and locations.

### Foundry v14 implications

- **New item types/subtypes:** `forceRegimen` (time, requirements, check, tiered outcomes as text, duration, active/failed-until state), `lightsaber` as a weapon with component slots (hilt type, crystal item, accessories[]), `crystal`, `artifact`/holocron (granted powers/talents, Dark Side risk), `tradition` linking allowed talent trees.
- **Attunement:** items need `builderUuid`/`attunedUuid`; derived bonuses must check whether the current wielder is the attuned builder, and some crystal effects apply to anyone — model effects with an `appliesTo: attuned|any` flag rather than hard-coding.
- **Force powers:** add `form` tag for lightsaber form powers, `descriptors[]`, and `modifiesPower` references for techniques/secrets so the sheet can annotate a power when its technique is owned. Suite UI should group by descriptor/form and warn about tradition or alignment restrictions without hard-blocking.
- **Downtime UI:** a regimen/training panel with elapsed time, check result entry, active benefit with expiry, and failure lockout; integrate with a simple campaign clock if present, but keep it manual-first.
- **Relationships:** master/apprentice as linked actor references with notes; locations and academies as journal entries with light/dark tags, not actors.
- **Beasts/NPCs:** confirm the core beast and hero models handle Force-using creatures, spirits, and entities with missing conventional fields (nullable abilities/defenses, special qualities list).

---

## 3. Knights of the Old Republic Campaign Guide — `Knights_of_the_Old_Republic_Campaign_Guide_Medium_Quality_pdf.pdf`

- **Exact PDF:** 226 PDF pages; printed content to about p.223.
- **Text/OCR limits:** scanned image PDF, zero extractable text pages. No OCR; contents plus sampled page (gear templates).
- **Printed page–topic map:**
  - Introduction 3; Ch.I Species 6 (Arkanian, Cathar, Draethos, Feeorin, Khil, Kissai and Massassi, Miraluka, Rakata, Selkath, Snivvian)
  - Ch.II Heroic Traits 20 (heroic classes in the era 24, skills 30, feats 31); Ch.III Prestige Classes 36 (new talents 38; Corporate Agent, Gladiator, Melee Duelist)
  - Ch.IV The Force 48 (powers 50, talents 52, techniques 53, Jedi organizations 54, other traditions 57)
  - Ch.V Equipment and Droids 62 (weapons, armor, gear, gear templates 76, droids 80); Ch.VI Vehicles and Starships 90
  - Ch.VII Campaign Guidelines 102 (themes, timeline 112); Ch.VIII Galactic Gazetteer 114
  - Ch.IX The Jedi 128; Ch.X The Sith 144; Ch.XI The Republic 166; Ch.XII Mandalorians 186; Ch.XIII Allies and Opponents 208 (personalities, starships, droids, beasts)

### System content, paraphrased

An Old Republic era pack: new species (including Sith subspecies and a blind, Force-sensing species that stresses senses/Perception handling), era guidance for each heroic class, new skill uses, feats, prestige talents and three prestige classes, more Force powers/talents/techniques, and Jedi sub-organizations and rival traditions. Its signature equipment system is **gear templates**: a manufacturing or cultural template applied to a normal weapon or suit of armor, changing its properties, damage type, cost and availability, usually pairing a benefit with a drawback and carrying restrictions on what it can be applied to; the book frames templated items as rare finds and rewards rather than shop stock. Droids, vehicles and starships are era catalogs. Roughly half the book is campaign material: themes (abundant Force-users, war on several fronts), timeline, planets, and faction chapters for Jedi, Sith, Republic and Mandalorians, each mixing organization lore, generic personnel, named personalities, and faction gear/ships/droids, plus a general allies/opponents chapter.

### Foundry v14 implications

- **Templates as modifiers:** a `gearTemplate` item (or embedded modifier record) attachable to a weapon/armor, with `appliesTo` restrictions, cost adjustment (percent and/or flat minimum), availability change, and Active-Effect-style property changes plus free-text special rules. The item sheet must show base item + template clearly and allow removing the template without destroying the base item. This same modifier machinery should serve tech-specialist modifications, lightsaber accessories, and heirloom benefits — build it once.
- **Species edge cases:** senses as structured data (normal, low-light, darkvision, Force sight, blind), conditional traits, and subspecies as variants of a parent species rather than duplicates.
- **Organizations:** a lightweight `organization` record (journal-like, or actor type if membership mechanics are wanted) with faction, ranks/roles, allowed talent trees, and member links; Jedi sub-orders and Mandalorian clans both fit. Actor gets `affiliations[]` with role/rank and standing.
- **Era gating:** world setting for era that filters compendium browsers and character options by `era[]` tag, with an override — KOTOR gear and species should not clutter a Rebellion game by default.
- **NPC libraries:** generic personnel stat blocks per faction argue for fast NPC import/clone, token variants, and folder-by-faction compendium organization; capital ships in faction chapters reuse the vehicle model.

---

## 4. Rebellion Era Campaign Guide — `Rebellion_Era_Campaign_Guide_Medium_Quality_pdf.pdf`

- **Exact PDF:** 161 PDF pages; printed content to p.158 (index).
- **Text/OCR limits:** scanned image PDF, zero extractable text pages. No OCR; contents plus sampled page (backgrounds).
- **Printed page–topic map:**
  - Introduction 4; Ch.I Heroic Traits 8 (party concept: Alliance cell 12, backgrounds 16, class material 22–27, skills 28, feats 28, species feats 31, Force tradition: Kilian Rangers 37)
  - Ch.II Prestige Classes 38 (new talents 40; Improviser, Pathfinder)
  - Ch.III Equipment and Droids 46 (Imperial contraband 47, weapons, armor, gear, droids); Ch.IV Vehicles and Starships 58
  - Ch.V Rebellion Era Campaign 70 (shared hero backgrounds 72, common campaign elements, themes, adventures, news of the worlds 80)
  - Ch.VI The Rebel Alliance 82; Ch.VII The Empire 116; Ch.VIII Fringe Factions 140 (bounty hunters, Black Sun, Cloud City, Hutt organization, Zann Consortium, Corporate Sector, beasts); Index 158

### System content, paraphrased

A low-Force, insurgency-focused era pack. Two signature subsystems: an **Alliance cell** party framework, where the group has roles/specialist functions and shared resources and exposure; and **backgrounds** as an alternative to Destiny — each hero picks one background from event, occupation, or planet-of-origin categories, gaining a modest permanent benefit such as access to an extra class skill, languages, gear, or a small enhancement, with guidance that backgrounds and Destiny normally should not both be used. It adds class options, skill uses, feats including species-specific feats, a minor Force tradition, two prestige classes, contraband/legality flavor for gear, and era vehicles and starships. Campaign chapters cover shared backgrounds, recurring elements and themes, adventure seeds, and in-world news, then faction chapters for the Alliance, Empire, and fringe groups with organization, personnel, personalities, equipment, droids, and ships.

### Foundry v14 implications

- **Background item:** `background` with `category: event|occupation|planet`, granted class-skill choice, languages/gear/trait effects; world setting `advancementLayer: destiny|background|both|none` controlling which tab/section the sheet shows.
- **Party/cell actor:** a `group` actor type (cell/party/organization) holding members with roles, shared credits/gear/vehicles, safehouses, contacts, and heat/exposure or reputation trackers. This also serves KOTOR factions and Legacy crews — one group model, different labels.
- **Species feats:** feats need `speciesPrerequisite` support in the prerequisite schema (and the browser should filter by the actor's species).
- **Legality:** equipment `availability` and `restriction` fields (licensed, restricted, military, illegal/contraband) with license cost/notes; useful in every era, essential here.
- **Contacts and news:** contacts as simple linked records on actor/group; "news of the worlds" is journal/handout material — no schema needed beyond journals.

---

## 5. Legacy Era Campaign Guide — `Star_Wars_Saga_Edition_Legacy_Era_Campaign_Guide_pdf.pdf`

- **Exact PDF:** 225 PDF pages; printed content to p.222 (appendix).
- **Text/OCR limits:** scanned image PDF, zero extractable text pages. No OCR; contents plus sampled pages (legacies, heirloom items).
- **Printed page–topic map:**
  - Introduction 4; Ch.I Species 6 (Chagrian, Chiss, Codru-Ji, Klatooinian, Nagai, Weequay, Yuuzhan Vong, Zeltron)
  - Ch.II Heroic Traits 18 (legacies 19, destinies 21, new class talents 26–30, skills 31, feats 34)
  - Ch.III Prestige Classes 38 (new talents 40–43; Imperial Knight, Shaper); Ch.IV The Force 48 (Force-users of the era, powers 53, talents 55, techniques 55, other traditions 57)
  - Ch.V Equipment and Droids 60 (biotech 61, weapons, gear, droids); Ch.VI Vehicles and Starships 78
  - Ch.VII Legacy Era Campaigns 92 (advancing existing heroes 94, heroic legacies 96, heirloom items 97, campaign assumptions)
  - Ch.VIII Galactic Gazetteer 104; Ch.IX The Galactic Alliance 118; Ch.X The Galactic Empire 154; Ch.XI The Fringe 192; Appendix 222

### System content, paraphrased

A far-future era pack built around inheritance. New species include the Yuuzhan Vong, whose relationship to the Force and living technology stress-test core assumptions, plus **biotech** equipment. **Legacies** tie a hero to a famous family line or an invented one, interacting with Destiny: a legacy shapes reputation, obligations, enemies and allies, and can be embraced or rejected; new destinies accompany it. Campaign rules cover advancing or converting existing heroes, heroic legacies across generations, and **heirloom items** — ordinary gear that becomes unique when present at a destiny fulfilled (or a death in pursuit of one), gaining a chosen persistent benefit, with special handling for heirloom lightsabers and attunement by a later owner. Otherwise the pattern matches the other era books: class and prestige talents, two prestige classes (Imperial Knight, Shaper), Force material and traditions, gear/droids/ships, gazetteer, and faction chapters for the Alliance, the Empire (including Sith and Imperial Knights), and the fringe.

### Foundry v14 implications

- **Legacy/destiny records:** `legacy` item (family line, ancestor references, embraced/rejected state, linked destiny) and destiny state machine (active, fulfilled, failed, died-pursuing) because heirloom creation keys off those events. Cross-generational play wants ancestor actor links, not copied text.
- **Heirloom as item modifier:** reuse the gear-template modifier machinery — `heirloom {benefit, originEvent, originalOwnerUuid}`, unique flag, and attunement transfer for lightsabers. Benefits that trigger once per encounter need a generic `uses {per: encounter|day|destiny, current, max}` on items and talents generally.
- **Force exceptions:** actor/species flags such as `forceImmune`/`outsideForce` and sense restrictions must be data, with roll dialogs warning rather than silently mis-applying Force effects. Biotech gear needs `living` tags and possibly its own HP/condition for organic equipment and ships.
- **Conversion support:** advancing existing heroes argues for character import/export (JSON), level-history preservation, and era re-tagging rather than rebuilding actors by hand.
- **Appendix/faction catalogs:** same NPC, vehicle, and organization models as above; no new actor types required.

---

## Cross-cutting schema summary for Foundry v14

1. **Actors:** hero, beast, vehicle, group (cell/party/organization); droid and nonheroic as hero variants. Shared combat template; scale and size as data.
2. **Items:** species, class (with levels + advancement log), prestige class, talent, feat, Force power/technique/secret/regimen, tradition, destiny, background, legacy, weapon, armor, gear, explosive, crystal, artifact, droid system, vehicle weapon/system, language. One **modifier** mechanism for templates, tech modifications, accessories, crystals, and heirloom benefits.
3. **Prerequisites:** structured (ability, BAB, trained skill, feat, talent, species, class level, Force sensitivity, Dark Side range, tradition) plus free text; validation warns, never hard-blocks, with GM override.
4. **Effects and uses:** Active Effects for numeric modifiers with stacking types (armor, class, equipment, Force, destiny, circumstance, species…); per-encounter/day use tracking and refresh buttons; condition track integrated with statuses.
5. **Optional rules as world settings:** Destiny vs. backgrounds, legacies/heirlooms, gear templates, regimens, errata overlay, web enhancements/house rules, era filter.
6. **Content pipeline:** these five PDFs are effectively image-only for rules text. Any compendium content requires OCR or manual entry with page-level verification, kept in user-owned packs separate from the system code; do not assume the appended core text (errata/conversion/web enhancements) describes the scanned chapters.
# SWSE Books — Section B Digest

Scope: *Galaxy at War*, *Galaxy of Intrigue*, *Scavenger's Guide to Droids*, *Scum and Villainy*, and *Starships of the Galaxy* in `~/workspace/swse-project/.books/`.

Method and limits: page counts are from `meta.json`; printed-page maps come from each book's contents page, checked against systematic samples/headings in the extracted text. This is an original, paraphrased systems digest for design planning. It deliberately contains no book prose, rules tables, DC/cost tables, or stat blocks — only brief chapter/topic labels and high-level mechanical shape. Exact values must be re-read in the PDF (visually) before any data entry.

OCR caveats (all five): the extracts are two-column OCR with columns interleaved line-by-line, decorative/display fonts badly mangled (chapter titles, sidebars), dropped blank/art pages, and frequent letter substitutions in names and numbers. Numbers in the .txt are not trustworthy for data entry. *Scum and Villainy* is far worse: despite `meta.json` counting many "text pages," its .txt is essentially unreadable symbol noise, so its map below was verified by rendering the PDF contents and sample pages as images. Treat its text extract as unusable; re-OCR or visual reading would be needed for detail.

---

## 1. Galaxy at War

- File: `Galaxy_at_War_Medium_Quality_pdf.pdf` — 225 PDF pages, 206 text pages.
- OCR: readable body text, interleaved columns; contents/display type partly mangled in .txt, verified visually.

### Printed page-topic map
- 4 Introduction
- 8 Ch. I Military Heroes: new species (10–17), heroic-class options (18), feats (22) including martial-arts (26) and team feats (28), prestige-class talents (30), a martial-arts prestige class (32)
- 34 Ch. II Hardware: melee/ranged weapons and explosives (36–43), armor (44), equipment (45), advanced cybernetics (48), military droids (50–57), beasts of war (57), vehicles and starships (62–66), vehicle/starship weapons and fire effects (67), gear requisitioning (69), rank and privilege (73), noncommissioned officers (76)
- 78 Ch. III Military Campaigns: service life and campaign framing (79), military adventures (87), Imperial campaign material (91–96), battlefield encounter toolkit (97), random mission generator (102)
- 104 Ch. IV Military Units: a series of named elite units (106–135), each a ready-made organization-style entry
- 136 Ch. V Bases and Battlestations: toolkit and design (137–141), battlestation challenge level (142), interior locations (144–152), internal defenses and restricted access (153–158), computer systems (159–162), station hazards (162–164), prisons/cell blocks (165)
- 166 Ch. VI Military Encounters: seven mini-adventures with set-piece encounters (168–195)
- 196 Ch. VII Operation: First Breach: three-part adventure (198–221)
- 222 Index

### System summary (paraphrased)
The military layer sits on top of normal heroes rather than replacing them. Three subsystems matter most. First, **team feats**: a feat whose payoff grows when allies who also took it are present, rewarding a squad that builds together. Second, **requisitioning**: instead of shopping with personal credits, serving heroes draw mission gear — up to vehicles/starships — from an allotment tied to their standing; issued kit remains the service's property and is expected back, which separates "issued" inventory from owned inventory. Third, **rank and privilege**: a scored standing within a military organization (built to be compatible with the general organization-score idea used elsewhere in the line) that converts into title, authority, and access, with special handling for noncommissioned ranks. Cybernetics expand prostheses into enhancements with a condition-track cost for over-installation. The battlestation chapter is a construction kit: a base is assembled from functional locations, defenses, computer control points, and hazards, then given an overall challenge rating — i.e., a location is a composable object, not just a map. Vehicle fire effects and vehicle/starship weapons bridge personal-scale and vehicle-scale combat.

### Foundry v14 implications
- Organization membership as data, not notes: a membership record (organization UUID, score inputs, derived rank/title) on the character, shared with Intrigue factions (below). Derive title/privileges; never store them as free text only.
- Inventory needs an ownership state (owned / issued / mission-assigned) plus a requisition allotment pool and return tracking; issued starships link a character/unit to a vehicle Actor temporarily.
- Team feats need party-aware evaluation — an effect whose magnitude depends on other owned Actors in the scene/party with the same item. Plan a derived-data pass or a combat-time check, not a static ActiveEffect.
- Battlestation/base as its own Actor or structured Journal/Item container: child location/defense/hazard/computer items, derived challenge level, and links to Scene regions/walls/lights for doors, force fields, and alarms. Computer control points suggest interactable tokens/regions with Use Computer checks.
- Cybernetics: installed-item slots with a persistent condition-track interaction.

---

## 2. Galaxy of Intrigue

- File: `Galaxy_of_Intrigue_pdf.pdf` — 226 PDF pages, 204 text pages.
- OCR: readable body text, interleaved columns; display type mangled.

### Printed page-topic map
- 4 Introduction (using this book, 6)
- 8 Ch. I Heroes of Intrigue: species (10), new talents for heroic classes (19), prestige-class talents (24), feats (25) — including talent/feat support that plugs directly into skill challenges
- 30 Ch. II Skill Challenges: running them (32), worked example (36), designing them (40), challenge effects (43–47), success/failure and tips (48–50), sample challenges (51–61: infiltration, chases, interrogation, investigation, negotiation, slicing, smuggling, sabotage, etc.)
- 62 Ch. III Equipment: weapons/equipment (64–67), vehicles (68), droids (72)
- 76 Ch. IV Campaigns: gathering heroes (78), campaign elements (80), building an intrigue campaign and arcs (83–86), villains of intrigue (87), designing adventures and indirection (90–95)
- 96 Ch. V Factions and Organizations: named factions (98–123) spanning nobles, intelligence services, resistances, corporations, and Force/cult groups
- 124 Ch. VI Nyriaan, World of Intrigue: planet gazetteer — environment, settlements, transport, ecology, government and factions (126–153)
- 154 Ch. VII Intrigue Encounters: eight mini-adventures (155–187), built to use skill challenges
- 188 Ch. VIII The Perfect Storm: full adventure on Nyriaan (189–221)
- 222 Index

### System summary (paraphrased)
The book's lasting contribution is the **skill challenge**: a structured non-combat (or combat-adjacent) encounter in which the group must accumulate enough successes on skill checks before accumulating a fixed, smaller number of failures. A challenge has a challenge level (setting check difficulty and XP value) and a complexity (setting how many successes are required and scaling the reward). Design guidance covers which skills are primary/secondary, what each success or failure changes in the fiction, and a menu of **challenge effects** — modular twists such as an antagonist working against the group, time pressure, changing objectives, restricted skills, opposed checks, degrees of success/failure, recovery, and individual-effort requirements. Character options in Ch. I hook into this loop (rerolls, bonuses after a failure, helping the next ally), so challenges are a first-class encounter type, not GM improvisation. Factions in Ch. V follow a consistent entry shape — goals, methods, notable people, and use as ally or antagonist — and are meant to pair with organization standing. The campaign chapter is advice (secrets, indirection, layered villains), useful as Journal templates rather than mechanics.

### Foundry v14 implications
- Build a real **Skill Challenge document/app** (ApplicationV2): CL, complexity, successes/failures tracker, allowed/primary skills, per-skill notes, active challenge effects, initiative/turn order option, and a log. Rolls should come from character sheets (skill check → post to challenge), with GM adjudication before a success/failure is committed. Effects like timed, antagonist, or restricted skills should be flags the app enforces or at least surfaces.
- Talents/feats that trigger "when you fail/earn a success in a skill challenge" need challenge-state hooks — design the challenge API with events from the start.
- XP: challenge XP derives from CL × complexity; feed the same encounter/XP ledger as combat.
- Organizations: one shared Organization Actor/Item type (goals, methods, personnel links, score criteria) reused by War units, Intrigue factions, Droids organizations, and Scum syndicates. Nyriaan-style gazetteers are Journal content with linked Actors/Scenes, not system data.

---

## 3. Scavenger's Guide to Droids

- File: `Scavenger_s_Guide_to_Droids_pdf.pdf` — 162 PDF pages, 148 text pages.
- OCR: readable body text, interleaved columns; model names/numbers in the codex need visual checking.

### Printed page-topic map
- 4 Introduction (using this book, 6)
- 8 Ch. I Droid Heroes: creating droid heroes three ways (10 — custom build, standard model, stock chassis), droid chassis by function (10–13: astromech, battle, labor, mechanic, medical, probe, protocol, service), manufacturers (14–17), droid quirks (18), feats (22), droid talents (26), prestige-class talents (28), adjudicating droids (29)
- 32 Ch. II Droid Allies: alternative pricing (34), droids as equipment (35), the protocol format (35), droid allies/enemies (42), public opinion, property status and controversies (43–45), droid organizations (46), legends (47), droids without bodies / brains / personal droids (49)
- 50 Ch. III Droid Equipment: locomotion (52), appendages (52), processors (53), accessories (54), droid stations (63), adjudicating modifications (65)
- 66 Ch. IV Droid Codex: named droid models A–Y (68–159), each with a "playing one" note tying it back to a stock chassis

### System summary (paraphrased)
Droids exist at three levels of fidelity, and the system must support all three. (1) **Droid heroes**: a chassis replaces species — it fixes degree, size, speed/locomotion, built-in systems, hardwired training, and the absence of a Constitution score — then normal classes, feats, and talents apply, plus droid-only options and quirks (personality/hardware/software flaws that can bite mechanically). (2) **Droids as equipment/allies**: purchased units with pricing alternatives, ownership, memory wipes, reprogramming, and social/legal status. The **protocol format** is the key simplification: a nonheroic droid is expressed as a short list of pre-programmed routines ("protocols") — each an action type plus a fixed check/attack outcome — instead of a full character sheet, so a GM can run a droid from a card. (3) **Modular construction**: locomotion, appendages, processors (basic/heuristic/remote, which govern independence and who controls the droid), and accessories are swappable systems with installation and adjudication guidance; droid stations are fixed installations a droid plugs into. Damage/repair differs from organics: ion damage, persistent condition-track steps until repaired, shutdown rather than death, and repair via Mechanics rather than Treat Injury.

### Foundry v14 implications
- Do not make "droid" a species string. Character data needs a chassis Item (degree, systems, hardwired skills) and a constitution-absent mode that every derived calculation (HP, Fortitude, damage threshold, condition track) tolerates.
- Two Actor shapes: full droid hero/NPC, and a lightweight **protocol droid** Actor (or Item that can spawn a token) whose sheet is just defenses/HP plus clickable protocol actions. This is also the right model for War/Scum incidental droids.
- Droid systems as Items with slot/category (locomotion, appendage, processor, accessory), installed state, and derived speed/senses/attacks; processor type should drive control/ownership UI (remote units tied to a controller).
- Condition track needs persistent-step support with a "cleared by" tag (repair, rest, treatment); ion damage as a damage type with different effects on droids/vehicles/cyborgs.
- Ownership links (owner Actor UUID), memory-wipe/reprogramming as logged state changes, quirks as Items with trigger notes.

---

## 4. Scum and Villainy

- File: `Scum_and_Villainy_pdf.pdf` — 225 PDF pages, 203 "text pages" in `meta.json`, but the .txt is unreadable OCR noise. Map verified from rendered PDF pages; detail below is contents-level plus sample pages only.

### Printed page-topic map
- 4 Ch. I Character Options: species characteristics (5; species 7–13), heroic classes (13), skills (19), feats (21), prestige-class talents (25) and fringe prestige classes (28–36)
- 37 Ch. II Outlaw Tech: equipment upgrades (37 — universal 40, weapon 42, armor 44, other 48), armor (48), ranged weapons (49), other equipment (52), outlaw starships (53), starship codex (61–66, including "uglies")
- 68 Ch. III Fringe Campaigns: gathering anti-heroes (69), common origins (71), campaign elements (73), allies and contacts (75), risky business (77), job generator (78), XP rewards (79), job types (79–84: abduction through smuggling), the black market (85), bounty hunting (85), con games (88), loan sharks (89), piracy (89), smuggling (91), spaceports and shadowports (94), space hazards (100), law (100)
- 104 Ch. IV Fringe Elements: eras of play (105), named underworld figures (105–115), archetypes (116), organizations (123), locales (127–131)
- 132 Ch. V Point Nadir: shadowport gazetteer — history, docking, government, geography, services, species, droids (133–157)
- 158 Ch. VI Mini-Adventures (159–191)
- 192 Ch. VII The Fell Star: full adventure (193–221)
- 222 Index

### System summary (paraphrased)
Two mechanical cores. First, **equipment upgrades**: every item has a small number of upgrade slots (more on heavier armor), most modifications consume a slot, and extra slots can be bought only by stripping an existing feature or enlarging the item — a clean, bounded customization economy that parallels starship emplacement points at personal scale. Second, the **fringe campaign economy**: jobs are generated and typed (smuggling, bounty hunting, cons, piracy, salvage, and so on) with XP guidance, and money-making subsystems — black-market buying/selling, bounties, loans and debt, cargo and shadowports — turn credits, contacts, and legal exposure into the campaign loop. Allies/contacts and underworld organizations extend the same standing idea as War/Intrigue, from the criminal side. Because the extract is noise, exact shapes of the job/black-market/smuggling procedures were not verified beyond contents and samples; re-read visually before implementing.

### Foundry v14 implications
- Items need upgrade slots: base slots, slot-consuming upgrade Items (nested/attached, not loose inventory), stripped-feature and size-change records, and derived stats that roll upgrades into the parent weapon/armor. Design this once and reuse for droid systems and starship modifications.
- A campaign-economy layer is optional but should be anticipated: contacts (Actor links with disposition), debts/loans, cargo lots on a starship, bounty/job Journal or Item records with payout and XP. Keep it as structured Journals/Items first; automate later.
- Legal status (licensed, restricted, illegal) on items and cargo, since black-market and customs play depend on it.
- "Uglies" and outlaw ships reinforce that starships must be buildable from parts, not only picked from a codex.

---

## 5. Starships of the Galaxy

- File: `Starships_of_the_Galaxy_Bookmarked_pdf.pdf` — 162 PDF pages, 149 text pages.
- OCR: readable body text, interleaved columns; ship names/numbers need visual checking.

### Printed page-topic map
- 4 Introduction (involving the whole party, specialists, updated statistics, 5–7)
- 8 Ch. I Starship Adventures: basics and acquiring a ship (9), permits and licenses (10), realspace travel (11), hyperspace travel (12), communications (13), docking/fuel/maintenance (14), starship talents and how personal talents affect ships (15–18), starship skills (18), starship feats (19–21)
- 22 Ch. II Starship Combat: starship maneuvers (23 — learning, using, descriptors, descriptions 24–29), making encounters interesting (30), large battles (31), non-pilots in combat (32), encounter design and objectives (32–34), challenge-level adjustments for ship disparities (35)
- 36 Ch. III Starship Modifications: cost modifiers (38), emplacement points (38–39), nonstandard modifications (39), installation — workforce, time, checks (39–40), systems: movement (40), defense (43), weapons (44), accessories (48), stock ships (53)
- 54 Ch. IV Starship Codex: tactical/focused fire (55), then named ships and templates A–Z (56–160), from starfighters to Super Star Destroyers, including advanced/archaic/junker/prototype templates

### System summary (paraphrased)
A starship is a vehicle-scale Actor crewed by characters: its defenses, HP, shields, damage reduction, threshold, and condition track interact with crew skills — the pilot's Pilot check, gunners' attacks, and other crew stations (commander, engineer, systems operator) each contributing actions, which is how non-pilots stay involved. **Starship maneuvers** mirror Force powers: a feat grants a suite of maneuver "cards," each use is spent until recovered, resolution is a Pilot check against tiered outcomes, and descriptors say whether a maneuver needs the pilot or can be used by a gunner. **Modification** runs on emplacement points: hull size gives a budget, systems cost points and credits (scaled by ship size), points can be freed by removing systems, and installation takes workforce, time, and Mechanics checks — the same slot economy as Scum upgrades and droid systems, at ship scale. Travel is procedural: astrogation, hyperspace time, fuel, docking fees, maintenance, permits. Capital ships add batteries/tactical and focused fire (many guns resolved as fewer, bigger attacks), hangars and carried craft, and challenge-level adjustment when ship classes are badly mismatched. Templates (advanced, archaic, junker, prototype) modify a base hull rather than being separate ships.

### Foundry v14 implications
- Vehicle/starship Actor type with: scale/size, crew stations as assignable slots linked to character Actor UUIDs, weapons as Items (arc, battery grouping, pilot- vs gunner-controlled), shields/DR/threshold/condition track, cargo/passengers, carried craft, and derived stats that pull in the assigned crew's skills. Sheet rolls must be initiatable from either the ship or the crew member.
- Maneuver suite = the Force-power suite machinery reused (known/available/spent, recovery, tiered check result). Build one "suite" component for Force powers, starship maneuvers, and similar.
- Emplacement-point accounting with validation on the ship sheet; systems as Items with size-scaled cost; installation as a downtime record (time, workforce, check) rather than instant equip.
- Scene scale: starship combat needs its own grid scale, token sizes spanning orders of magnitude, and probably separate personal/vehicle/starship scene presets; do not try to run capital ships on a personal-scale grid.
- Combat tracker: ships and crew act in one initiative economy — decide early whether crew are combatants or act through the ship, and support batteries as grouped attacks.
- Templates as applied Items that modify a hull; codex ships are compendium data to be entered from the PDF visually, never scraped from this OCR.

---

## Cross-book design conclusions

1. **One slot/modification economy, three scales**: personal upgrade slots (Scum), droid systems (Droids), emplacement points (Starships) — plus cybernetics (War). Same data pattern: host, slots/budget, attached Items, derived stats, installation record.
2. **One organization model**: military units and rank (War), factions (Intrigue), droid organizations, syndicates and contacts (Scum). Membership + score + derived standing/title on the character; organization as its own document.
3. **Skill challenges are a core encounter type** (Intrigue), and War/Scum jobs, chases, slicing, and battlestation infiltration all want to run on it. Build the tracker/app early, with hooks for talents/feats.
4. **Vehicles/starships/battlestations are Actors with crew/occupant links**, condition tracks, thresholds, and child systems — not equipment lines. Droids need both full-hero and protocol-card shapes.
5. **Condition track is everywhere** (cybernetics, ion damage, persistent droid damage, ship damage): implement it once, with persistent steps and typed recovery, in the base Actor data model.
6. **Data-entry warning**: none of these .txt extracts is safe for scraping stats, costs, or names; *Scum and Villainy* needs re-OCR or visual reading entirely. Compendium data should be entered/checked against rendered PDF pages.
# SWSE books digest — Section C

Original, paraphrased structural digest for system design. Brief topic/name labels and printed-page references only: no reproduced prose, rules tables, or stat blocks. Page numbers below are **printed** pages from each contents page, checked against chapter/section headings in the extracted text where text exists. “Text pages” is `meta.json`'s count of extracted page chunks with more than 200 non-whitespace characters; covers, art spreads and many chapter openers extract as blank/short.

## 1. The Clone Wars Campaign Guide

- **File / extent:** `The_Clone_Wars_Campaign_Guide_Low_Quality_pdf` — 225 PDF pages; 196 text pages; about 1.12 million extracted characters. Contents on PDF page 4. Printed material runs to an appendix/index beginning p.222.
- **Quality note:** the noisiest OCR of this section (the file is explicitly the low-quality scan). Two-column layout is frequently interleaved and display headings are badly garbled, so names/values must be verified against page images before any data entry.

### Printed page–topic map

| Printed pp. | Topic |
|---|---|
| 4–7 | Introduction: era overview, choosing allegiance, war timeline |
| 8–17 | Ch. I, species: characteristics/aging tables p.9; Dug, Gen'Dai, Iktotchi, Kaleesh, Kaminoan, Kerkoiden, Nautolan, Nelvaanian (OCR “Neivaanians”; verify), Vurk |
| 18–37 | Ch. II, heroic traits: era heroes p.19; Jedi/Noble/Scoundrel/Scout/Soldier options pp.21–26; skills p.27; feats p.28; followers pp.32–37 |
| 38–47 | Ch. III, prestige classes: new talents p.39; Droid Commander p.42, Military Engineer p.44, Vanguard p.46 |
| 48–57 | Ch. IV, the Force: wartime Force use p.49; powers p.50; talents p.53; techniques p.54; secrets and traditions p.55 (Bando Gora, Believers, Korunnai) |
| 58–73 | Ch. V, equipment and droids: melee p.59, ranged p.60, armor p.64, gear p.65, droids p.66 |
| 74–85 | Ch. VI, starships: space transports p.75; starfighters p.81 |
| 86–103 | Ch. VII, Clone Wars campaigns: decline/corruption/villains/militarisation pp.87–91; large-scale conflict p.92; squads p.93; mass combat p.95; starting mass battles p.101 |
| 104–119 | Ch. VIII, galactic gazetteer: war worlds pp.106–114; planetary updates p.115 |
| 120–139 | Ch. IX, the Jedi: Order p.121; influential figures p.126; Jedi vehicles/starships p.137 |
| 140–173 | Ch. X, the Republic: organisation p.142; high command p.145; personnel p.147; figures p.155; droids p.160; vehicles p.162; starships p.170 |
| 174–211 | Ch. XI, the Confederacy: organisation p.176; droid army p.178; personnel p.181; figures p.183; droids p.188; vehicles p.198; starships p.203 |
| 212–221 | Ch. XII, independent factions: mercenaries p.213; figures p.214; vehicles/starships p.219; beasts p.221 |
| 222– | Appendix (challenge-level/page index material) |

### Summary

An era toolkit rather than an adventure. The front half is player-facing: additional playable species, era-flavoured uses of the five heroic classes, feats, three military prestige classes, and a Force chapter that extends the core suite model with new powers plus talent/technique/secret layers and non-Jedi traditions. Its two distinctive mechanics sit either side of the equipment chapters. First, **followers** (pp.32–37): simplified companion characters, including Human and droid variants and templates, with explicit treatment of follower actions, shared actions, followers in vehicles, opportunity attacks, equipment, death, and Dark Side consequences. Second, **large-scale conflict** (pp.92–103): background troopers and squads for ordinary encounters, then a full mass-combat layer in which a unit is built from a representative combatant and deliberately behaves much like a vehicle, so characters, units and vehicles can share an encounter. Headings show unit scale, mounted and vehicle units, advantaged/disadvantaged units, attacks and damage, speed at character and starship scale, characters occupying roles in units, initiative and the full action economy, special mass-combat rules and weapon emplacements. The back half is GM reference organised by faction — Jedi, Republic, Confederacy, independents — each repeating organisation, personnel, named figures, droids, vehicles and starships, which makes it a natural compendium taxonomy. A clone-trooper species-traits sidebar appears in the campaign chapter (around p.91 in the text), separate from Ch. I.

### Foundry v14 implications

- **Actor types:** character, NPC, droid, beast, vehicle/starship, and a distinct **unit/squad** actor. A unit should reference a representative actor/compendium entry rather than copy it, store scale, strength/condition, advantage state, commander and crew/hero roles, and reuse vehicle combat code paths (stations, actions, damage) instead of a parallel engine.
- **Scale handling:** character vs starship/mass-combat scale needs to be a scene/combat setting plus per-actor conversion fields (footprint, speed, ranges, damage). Do not hard-code conversions from OCR; enter them from verified page images as system data or user-entered settings.
- **Followers:** linked actors with an owner, template item, simplified sheet, shared-action budget tracked in the combat tracker, vehicle-station assignment, and death/Dark Side hooks that prompt the GM rather than auto-applying moral consequences.
- **Force:** items typed power / talent / technique / secret / tradition, with prerequisites, suite uses and refresh, descriptors, and tradition membership as tags — techniques and secrets modify existing powers, so model them as linked modifiers, not duplicate powers.
- **Faction compendia:** tag every NPC, droid, vehicle and ship with era, faction, role, challenge level and source page; the appendix index is a useful checklist for coverage, not a data source to transcribe wholesale.
- **Species:** Ch. I species plus clone traits; store aging/height/weight reference separately from mechanical traits, and flag OCR-uncertain labels for verification.

## 2. The Force Unleashed Campaign Guide

- **File / extent:** `The_Force_Unleashed_Campaign_Guide_pdf` — 226 PDF pages; 176 text pages; about 1.06 million extracted characters. Contents on PDF page 4; printed material to p.224.
- **Major extraction limit:** the `.txt` contains only 200 form-feed page chunks for a 226-page PDF. Text jumps from the start of starfighters (printed p.113) to the adventure encounter at p.140: most of Ch. VII's starfighters/transports/capital ships (pp.114–121) and most of Ch. VIII's campaign guidelines (pp.122–139) are **absent from the extracted text** — those labels occur only in the contents. The map below for that span is contents-only and was not skim-verified. Re-extract or read page images before relying on it.

### Printed page–topic map

| Printed pp. | Topic |
|---|---|
| 4–9 | Introduction: Dark Times premise; what is in the book p.6 |
| 10–19 | Ch. I, species: characteristics p.11; Aleena, Caamasi, Felucian, Gran, Nosaurian, Talz, Togorian, Togruta, Whiphid, Yarkora |
| 20–39 | Ch. II, heroic traits: heroic classes p.23; skills p.29; feats p.31; destinies p.35; Unleashed abilities p.37 |
| 40–57 | Ch. III, prestige classes: new talents p.42; Enforcer p.43, Independent Droid p.46, Infiltrator p.48, Master Privateer p.50, Medic p.52, Saboteur p.54 |
| 58–81 | Ch. IV, organisations: features/creation p.60; Dark Times organisations p.66 (Antarian Rangers, Black Sun, Bothan Spynet, Bounty Hunters Guild, Car'das Smugglers, House Organa, Kota's Militia, Lok Revenants) |
| 82–93 | Ch. V, the Force: Jedi in hiding p.83; reactions to Force-users p.84; Dark Side temptation and powers p.85; talents p.87; techniques p.88; secrets and Force Unleashed abilities p.89; traditions p.91 |
| 94–107 | Ch. VI, equipment and droids: melee p.96, ranged p.98, explosives p.100, gear p.101, droids p.102 (including junk droids) |
| 108–121 | Ch. VII, vehicles and starships: wheeled vehicles/speeders p.110; heavy speeders p.112; starfighters p.113; space transports p.118; capital ships p.120 — **pp.114–121 contents-only, see limit** |
| 122–145 | Ch. VIII, campaign guidelines: gathering heroes p.124; campaign elements p.127; era essay p.135; sample adventure p.139 with encounters pp.140–144 — **pp.122–139 contents-only** |
| 146–165 | Ch. IX, galactic gazetteer: Dark Times planets p.148; planetary updates p.151; shadowports p.163; establishing a base p.165 |
| 166–211 | Ch. X, the Empire: government p.167; agents of rule p.169; Death Star and military p.171; stormtroopers p.175; COMPNOR p.181; secret forces p.182; personalities p.186; droids p.194; weapons p.198; vehicles p.200; starfighters p.204; transports p.205; capital ships p.207 |
| 212–224 | Ch. XI, allies and opponents: important figures p.213; group adversaries pp.221–223; beasts p.224 |

### Summary

A Dark Times (early Empire, pre-Rebellion) era book whose theme is isolation: no organised resistance, hunted Jedi, and an Empire present almost everywhere. Player material adds ten species, class/skill/feat options, new destinies, and six prestige classes notably including a droid-autonomy path and a dedicated medic. Two systems matter most for a VTT. **Unleashed abilities** (general p.37, Force-specific p.89) are Destiny-Point-fuelled, cinematic upgrades tied to existing feats, talents or Force powers — in design terms, conditional enhancements of other items rather than stand-alone powers. **Organisations** (pp.58–81) are a full subsystem: an organisation has type, scale/sphere of influence, allies and enemies; a character has an organisation score moved by positive and negative criteria, and score bands grant titles, benefits and duties. Eight worked organisations repeat that structure. The Force chapter adds social consequences (reactions to revealed Force-users, temptation) around the usual powers/talents/techniques/secrets/traditions stack. The GM half is gazetteer, a very large Imperial chapter (government through capital ships, including Noghri traits in the secret-agents material), named allies/opponents and a short beast section. Shadowports and base-building (pp.163–165) are small but campaign-persistent topics.

### Foundry v14 implications

- **Organisations as first-class documents** (actor type or journal-backed custom document): type, scale, influence, allies/enemies, and per-character membership with score, criteria log, derived rank/title, benefits and duties. Score changes should be an auditable log, not a bare number, since criteria are event-driven.
- **Unleashed abilities:** item subtype linked to a prerequisite feat/talent/power, with a Destiny Point cost and an activation prompt offered at the moment the base ability is used; the sheet needs Destiny Points as a spendable resource with confirm/undo.
- **Destinies:** character-level destiny item with progress/fulfilment state, separate from Destiny Points.
- **Force exposure:** optional GM-facing flag/journal for revealed Force use and Imperial attention; keep it narrative, as the book treats reactions qualitatively.
- **Droids:** Independent Droid prestige class and junk droids argue for droids sharing the character advancement model (classes, talents, feats) with droid-specific traits, not a monster-only sheet.
- **Vehicles/ships:** two separate catalogues (general Ch. VII, Imperial Ch. X) plus the extraction gap — source/page tags are essential to know what has actually been entered and verified.
- **Bases/shadowports:** lightweight location documents with facilities and ownership, reusable by other era books.

## 3. The Unknown Regions

- **File / extent:** `The_Unknown_Regions_pdf` — 226 PDF pages; 206 text pages; about 1.43 million extracted characters, the cleanest extraction of the four. Contents on PDF page 4; printed material to p.222+ (final encounter p.222).

### Printed page–topic map

| Printed pp. | Topic |
|---|---|
| 4–7 | Introduction: the region, origins, travel/navigation difficulties |
| 8–33 | Ch. I, character options: Anzati p.10, Chadra-Fan p.11, Ishi Tib and Krevaaki p.12, Nikto p.13, Shistavanen and Sluissi p.14, Squib p.15, Verpine p.16; **near-Humans p.17** (with regional-languages sidebar); heroic classes p.19; feats p.24; prestige-class talents p.29; Force traditions p.32 (Blazing Chain) |
| 34–65 | Ch. II, explorer's equipment: melee p.36, ranged p.37, gear p.40, droids p.43, vehicles p.47, starships p.51, animal mounts p.59, animal companions p.64 |
| 66–93 | Ch. III, exploration campaigns: two campaign outlines pp.68–72; scouting organisations p.73; exploration in play p.76; creating new worlds/planets p.83; planet generator p.84; creating new creatures p.89 |
| 94–121 | Ch. IV, hazards: basics and design p.96; challenge levels and keywords p.97; triggers p.98; area, attacks and damage p.99; recurrence and skill DCs p.100; stat-block format and samples p.101; by environment — aquatic p.104, arctic p.105, arid/desert p.107, forest/jungle p.110, indoor/urban p.112, space p.114, subterranean p.116, swamp p.119 |
| 122–155 | Ch. V, threats: Chiss p.124, Ebruchi p.127, Killiks p.130, Lugubraa p.134, Mnggal-Mnggal p.137, Rakata p.140, Sorcerers of Rhand p.143, Ssi-Ruuk p.146, Tofs p.149, Vagaari p.152 |
| 156–189 | Ch. VI, planets: 244Core p.158, Altiria/Anarris p.162, Durace p.166, Giaca p.170, Iol p.174 (OCR “101”), O'reen p.178, Veroleem p.182, Volik p.186, Reyko/wind skiffs p.188 |
| 190–223 | Ch. VII, deep space encounters: eight mini-adventures with set-piece encounters, pp.192–222 |

### Summary

The exploration book, and the most systems-dense of the four. Beyond eight playable species, class options, feats (including mounted-combat support) and one Force tradition, it contains four reusable generators/subsystems:

1. **Near-Humans (p.17).** A build-your-own variant of the Human species: start from the core Human, exchange one of the Human bonus choices (bonus trained skill or bonus feat) for a single trait chosen from a trait list (Table 1-4), then add one to three minor, mostly cosmetic physiological variants (Table 1-5), subject to GM approval; variants normally carry no attack/skill penalty. In other words it is a constrained species builder with one mechanical swap plus descriptive dressing — the trait and variant lists themselves are not reproduced here.
2. **Animal mounts and companions (pp.59–65):** mount entries, using mounts in combat, and companion rules including experience/advancement.
3. **World and creature creation (pp.83–93):** a step-by-step planet generator (system, orbit/year, climate, dominant environment, atmosphere, government, features, culture, cities/architecture) and a beast builder keyed by size and beast level, with natural weapons and special qualities.
4. **Hazards (pp.94–121):** a complete hazard design system — challenge level, keywords, trigger, area, attack/damage, recurrence, skill DCs, special effects and a standard stat-block format — followed by sample hazards organised by environment, for hazards alone or inside combat.

Ch. V's threat factions mix lore, species traits (text confirms species-traits blocks through the chapter), adversaries and equipment; Ch. VI gives detailed example worlds; Ch. VII is eight short adventures, each with a mapped set-piece encounter.

### Foundry v14 implications

- **Species builder:** near-Humans need a character-creation flow, not a static species item — base species reference, which bonus was exchanged, one chosen trait item, 1–3 variant tags (descriptive, optional minor effect), custom name/languages, GM-approval flag. The same builder pattern serves clones and other variants. Trait/variant compendium content must be user-entered from the book, not shipped.
- **Hazard actor/document type:** fields mirroring the design schema (CL, keywords, trigger, area/shape, attack, damage, recurrence, skill DCs, special effects, environment). On a scene, pair with Foundry regions/templates so entering or starting a turn in the area can prompt the trigger; recurrence belongs in the combat tracker as a repeating effect. Keywords should be a controlled tag list.
- **Generators as apps:** planet and creature creation are table-driven wizards producing a location document or beast actor. Build the wizard and output schema; leave table contents to user-entered/roll-table data. Beast actors need size, beast level, natural-weapon items and special qualities as structured fields.
- **Mounts/companions:** linked beast actors with rider/owner, shared movement and combat-tracker handling, companion XP/advancement separate from the owner.
- **Exploration/travel:** navigation difficulty, travel time and language fields suggest a journey/astrogation helper and language items with scope (local vs trade language).
- **Adventures:** Ch. VII is scene/journal content for the user's own import; the system only needs encounter, hazard and adversary linking.

## 4. Threats of the Galaxy

- **File / extent:** `Threats_of_the_Galaxy_pdf` — 163 PDF pages; 152 text pages; about 0.85 million extracted characters. Contents on PDF page 4; printed material to about p.161.

### Printed page–topic map

| Printed pp. | Topic |
|---|---|
| 4–7 | Introduction: using the book p.5; building encounters p.6 (environment); adversaries and common abilities p.7 |
| 8–103 | Ch. I, characters: alphabetical adversary roles from Force adept p.10 through elite warrior p.102 — e.g. assassin, bodyguard, bounty hunter, commando, crime lord, dark Jedi, diplomat, doctor, infiltrator, Jedi variants (knight, refugee, duelist, master types, padawan), mercenary variants, officer, pilot variants, pirate, security, ship crew, Sith apprentice/lord, slicer, smuggler, soldier variants, spy, technician, trader; many entries add a named example; new species (Chistori) p.34 |
| 104–131 | Ch. II, creatures: alphabetical beasts pp.106–131 (banshee bird, sand panther, dragonsnake, gundark, katarn, kintan strider, knobby white spider, kouhun, krayt dragons, savrip, massiff, mynock, narglatch, nashtah, rancors, tra'cor, ronto, sarlacc, varactyl incl. training/handler, vornskr, womp rat and pack, ysalamiri) |
| 132–161 | Ch. III, droids: by function pp.134–160 (artillery, assassin, astromech series, battle, buzz, construction, demolitions, espionage, interrogation, medical, power, probe, protocol, replica, sabotage, security, seeker, sentry, war, worker), with named examples |

### Summary

A ready-to-run adversary bestiary with almost no new player mechanics. The short introduction covers encounter construction — environment, adversary selection and common abilities shared across stat blocks — and the rest is three alphabetical catalogues: character roles, creatures, and droids by function. Character entries typically give a generic role at a stated challenge level, often a variant or a named canonical example, plus notes on use; creature entries add ecology/handling material (varactyl training, packs and swarms around the womp rat, the ysalamiri's Force-related effect); droid entries group series under a function. One new playable species (Chistori, p.34) is tucked into Ch. I. Its value to a system project is as the schema test: nearly every actor shape the game needs appears here in a consistent stat-block format.

### Foundry v14 implications

- **Actor schema validation:** NPC, beast and droid sheets must cover challenge level, size, class/level or beast/droid level composition, defenses, hit points and damage threshold, condition track, speed/movement modes, senses, attacks, special qualities, Force powers/talents/feats/skills, possessions and languages — design fields from the format, enter values only from the user's own copy.
- **Compendium organisation:** role/function taxonomy with generic entry, variants and named examples as related entries; tags for CL, era, faction, environment and source page; encounter builder that totals CL against party level.
- **Packs/swarms:** a group-actor option (shared hit points/footprint) that should share code with Clone Wars squads/units.
- **Special qualities as effects:** auras and immunities (e.g. Force-suppressing creatures), poison, pack tactics and droid systems argue for structured special-quality items with Active Effects and region/aura support, not free text alone.
- **Droids by function:** degree/function, series, locomotion and appendages/systems as fields, consistent with playable droids elsewhere.

## Cross-book design notes

- One actor model with types character / NPC / droid / beast / vehicle-starship / unit-squad-pack / hazard / organisation / location covers all four books; vehicles, units and mounts all need occupants/stations and shared actions.
- Items: species (plus builder variants), class, talent, feat, Force power/technique/secret, destiny, Unleashed ability, weapon, armor, gear, droid system, natural weapon, special quality, language, organisation membership.
- Resources and tracks: hit points, damage threshold, condition track, Force Points, Destiny Points, Dark Side score, organisation score, follower/companion advancement.
- Content policy for the build: ship schemas, wizards and empty compendium structure with source-page references; book text, tables and stat blocks are user-entered from Matt's own copies.

## Limits

- Digest is from contents pages plus systematic heading/section skims of extracted text, not a line-by-line read; fine rules detail was deliberately not transcribed.
- OCR is imperfect throughout and worst in The Clone Wars (low-quality scan): garbled headings, interleaved columns, blank art/chapter-opener pages. A few labels are flagged “verify” above; all names and numbers need page-image verification before data entry.
- The Force Unleashed extraction is missing roughly printed pp.114–139 (see §2); that span is contents-only.
- Printed chapter start pages for unnumbered art openers are inferred from the first numbered section; sub-section pages are as printed in the contents.
- No Drive, Forge or code work was done for this digest.
