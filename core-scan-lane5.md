# SWSE Core scan — lane 5 coverage and pointers

Scope inspected locally: PDF pages 234-295 of Matt's copy at
`~/workspace/swse-project/.books/SW_Saga_Edition_Core_Rulebook_pdf.pdf`,
rendered to `~/workspace/swse-project/.books/core-ocr/lane5/` and viewed
page by page. Prior context read: `BOOKS-INVENTORY.md`, the Core section of
`BOOKS-DIGEST.md`, and `TEST60-ASSESSMENT-2026-12-16.md`.

This file is deliberately limited to coverage, structure, gaps, and page
pointers. It does not contain the book's rule values, formulas, procedures,
tables, stat blocks, character/planet lists, or lore retelling, and is not a
substitute for consulting the owned book. Anyone implementing a topic below
should open the cited PDF page in Matt's copy and enter/check the detail
there directly.

## Pagination verification

- In this lane the offset PDF = printed + 8 holds for the foliated pages
  checked, from PDF 235 = printed 227 through PDF 294 = printed 286.
- Chapter openers are unfoliated but sit at the expected positions:
  PDF 234, PDF 246, PDF 266, and PDF 280.
- Gap: PDF 295 is the back cover, not a character sheet. No printed
  p.287 character sheet was found in PDF 234-295, despite the prior digest
  expecting the printed book to run to p.287. Treat sheet layout as
  unverified from this file/lane.
- PDF 296 onward was outside this lane and was not used here.

## Coverage log

- PDF 234-245 (printed 226-237): Chapter XIII, Galactic Gazetteer.
  Opener, a short general setting introduction, then planet gazetteer
  entries through PDF 244. PDF 245 is travel/astrogation, including a
  modifier table — the only clearly automation-relevant rules page in
  this chapter in this lane.
- PDF 246-265 (printed 238-257): Chapter XIV, Gamemastering.
  - PDF 246: opener.
  - PDF 247-254: gamemaster role, teaching, play style, adjudication,
    balance, running sessions, working with players, pacing and related
    advice. PDF 249 also contains a stacking-bonuses sidebar, which is
    automation-relevant as a pointer.
  - PDF 255: building an encounter and challenge levels, including
    encounter-difficulty discussion.
  - PDF 256: awarding experience points, other rewards/credits, and an
    experience-award table.
  - PDF 257-260: equipment rewards, building an adventure, building a
    campaign, GM characters, and campaign events; hazards begin on
    PDF 260.
  - PDF 260-264: hazards and environment topics, in order broadly:
    acid; atmospheric hazards; blindness, crushing hazards, disease,
    extreme temperatures and falling objects; falling damage, fire,
    poison and radiation; smoke and traps/security systems. Several
    tables/sidebars are present on these pages.
  - PDF 264-265: gravity, covering the named gravity environments.
  - PDF 265: visibility, darkvision, low-light vision, and a light-sources
    table.
- PDF 266-279 (printed 258-271): Chapter XV, Eras of Play.
  - PDF 266: opener.
  - PDF 267-269: era background, brief coverage only here.
  - PDF 269-279: named main and supporting character material with
    ready-to-play statistics. No names list or statistics are reproduced
    here.
- PDF 280-293 (printed 272-285): Chapter XVI, Allies and Opponents.
  - PDF 280: opener.
  - PDF 281-283: beasts as a class/topic, including class information,
    features, natural weapons/armor, species-trait headings,
    multiclassing and size-modifier pointers, plus tables.
  - PDF 283-285: sample beast descriptions with statistics.
  - PDF 285-286: nonheroic characters as a class/topic, including class
    information, starting-feat and multiclassing pointers, plus a table.
  - PDF 286-292: character archetypes, including a non-human conversion
    pointer on PDF 286, followed by sample archetype statistics.
  - PDF 292-293: other species material.
- PDF 294 (printed 286): one-page index. Useful as a locator only; its
  entries are not transcribed here.
- PDF 295: back cover.

## Automation-relevant pointers

- Astrogation: PDF 245.
- Stacking bonuses: sidebar on PDF 249.
- Encounters and challenge level: PDF 255.
- Experience and other rewards: PDF 256, with equipment rewards continuing
  on PDF 257.
- Hazards/environment: PDF 260-264.
- Gravity: PDF 264-265.
- Visibility and senses: PDF 265.
- Beast building: PDF 281-283.
- Nonheroic building: PDF 285-286.
- Archetype/non-human pointer: PDF 286.
- Other species: PDF 292-293.

## Gaps and cautions

- Classless HP: no passage directly addressing hit points for an actor with
  no class was identified in PDF 234-295. The hit-point topics in this lane
  sit inside the beast and nonheroic class sections (PDF 281-286), so this
  lane does not close the classless-HP question carried in
  `TEST60-ASSESSMENT-2026-12-16.md`. It remains a decision or a check in
  another lane/source.
- Character sheet: absent from this lane as noted above; do not infer sheet
  fields from the index or back cover.
- Errata/appended material: not in this lane, so nothing here should be
  treated as errata-checked.
- Scan quality is generally legible at the rendered size, with the usual
  scanned-book curvature/shadow at some edges; exact detail should still be
  checked on the page image/PDF before any implementation.
