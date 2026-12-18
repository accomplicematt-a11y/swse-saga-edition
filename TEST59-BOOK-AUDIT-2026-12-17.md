# SWSE test59 book audit — 2026-12-17

Audit of `test59-code-inventory.md` (163 entries A-K, 18 missing L, 32 gated T)
against Matt's core (see `CORE-RULES-DEEP-SCAN-2026-12-17.md`) plus official
E08/C08 errata. No code build, no Forge, Mos Eisley untouched. Terse functional
checks only; no tables/stat blocks reproduced (page-checked items say so).

## Counts and caveats

**163 code entries: 30 conforms, 57 deviates, 16 missing, 60 book-silent.**
Book-silent includes engine/UX/dead code and non-core supplement/homebrew
mechanisms — not a pass. Conforms = code mechanism matches core+errata;
**pack-data caveat: class/feat/talent/item progressions live in packs not
decoded, so data values supplied to conforming mechanisms are unverified**
(inventory L16). Deviates spot-verified in `staging-v14test59/swse/` for the
load-bearing set: damage threshold/ion/stun/DR (`module/actor/actor.mjs:1425-1534`),
targeted range penalty commented out (`module/actor/attack/attack.mjs:1428-1470,1505-1550`),
skill heavy-load/OUT (`module/actor/data/templates/skills.mjs:200,333-346`),
vehicle armor pilot count (`module/actor/data/templates/defenses.mjs:68-103`),
crewman recursion (`module/actor/crewDelegate.mjs:184-238`), flat-footed dodge
retained (`defenses.mjs:561-583`), SPECIES no failure (`module/prerequisite.mjs:190-196`),
autosize (`module/actor/size.mjs:81-94`), attack collapse
(`module/actor/attack/attackDelegate.mjs:547-565`). Other file:line from inventory.
Bare `:line` in section C = `module/actor/data/templates/defenses.mjs`.
Lane5 values used only by re-viewing PDF249 (stacking) and PDF264-265 (gravity);
table pages pp.18,37,174,190 checked yes/no without transcription.

Biggest live defects: targeted range penalty never added (G6); threshold equality
fails everywhere (H8); stun not halved (H7); DR stacks and typed test inverted
(H4); vehicles have no derived threshold/initiative and wrong Fort/pilot term
(I1-I4); full-attack clones collapse (G21); OUT skills string-concatenate (D6);
cover modelled as Dex score bonus (B2/E13).

## Entry-by-entry (163)

| ID | Verdict | Book | Reason | File:line |
|---|---|---|---|---|
| A1 | deviates | p241 | no typed-bonus stacking gate in collection | `module/attribute-helper.mjs:406-462,358-374,444-459` |
| A2 | book-silent | - | engine inclusion; data unverified | `module/common/util.mjs:1201-1245` |
| A3 | book-silent | - | empty weapon inclusion route | `module/attribute-helper.mjs:183-191`; `module/common/constants.mjs:608` |
| A4 | book-silent | - | change precedence | `module/attribute-helper.mjs:193-230` |
| A5 | book-silent | - | effect activation | `module/attribute-helper.mjs:232-293`; `module/common/constants.mjs:1078`; `module/actor/actor.mjs:421-423` |
| A6 | book-silent | - | expression engine | `module/common/util.mjs:24-299` |
| A7 | book-silent | pp148-149 | string pass-through enables D6 | `module/common/util.mjs:482-508` |
| A8 | book-silent | - | change modes | `module/common/util.mjs:693-975` |
| A9 | book-silent | p241 | reducers do not enforce bonus types | `module/common/util.mjs:977-1108` |
| A10 | book-silent | - | modifier parsing | `module/common/util.mjs:1116-1142,1463-1570` |
| B1 | conforms | pp17,168,185 | six abilities; droid no Con; vehicle limits | `module/actor/data/templates/abilities.mjs:25-102`; `module/actor/actor.mjs:3129-3142` |
| B2 | deviates | pp22,157-158 | Manual ignores ability bonuses; cover via Dex score | `module/actor/data/templates/abilities.mjs:105-124`; `module/common/config.mjs:212-226` |
| B3 | deviates | pp18,148-149 | modifier ok; OUT has no numeric penalty | `module/actor/data/templates/abilities.mjs:126-152` |
| B4 | conforms | pp17-18 | checked page: budget/costs/package match (not reproduced) | `module/common/config.mjs:86-104`; `module/actor/actor-sheet.mjs:863-895`; `module/settings/homebrew.mjs:82-97` |
| B5 | deviates | p17 | no reroll gate or confirm enforcement | `module/actor/actor-sheet.mjs:1506-1595,1705-1765` |
| B6 | deviates | pp19,36-37 | Manual gets none; duplicate accounting | `module/actor/actor.mjs:1842-1851`; `module/actor/data/characterdata.mjs:156-159,215-217`; `module/actor/actor-sheet.mjs:1155-1163,1638-1703` |
| B7 | deviates | pp93-95 | max Wis named but final unclamped | `module/actor/data/templates/abilities.mjs:163-173`; `module/actor/darkside-delegate.js:8-23` |
| B8 | conforms | pp36,54 | character/heroic level expansion | `module/actor/actor.mjs:630-638,925-954,1668-1712` |
| B9 | book-silent | pp54-55 | book silent reconstruction; cross-class order lost | `module/common/levels-taken.mjs:15-39` |
| B10 | book-silent | pp54-55 | order/deletion silent; placeholder HP see B11 | `module/actor/actor.mjs:1114-1122,2367-2385`; `module/actor/actor-item-validation.js:277-339` |
| B11 | deviates | p37 | no at-least-1 per level floor | `module/item/item.mjs:457-521` |
| B12 | deviates | pp13,37 | floor missing; classless 0 is book-silent case | `module/actor/data/templates/health.mjs:40-71` |
| B13 | missing | p146 | count only; amount/limits not computed | `module/actor/data/templates/health.mjs:94-106`; `module/actor/actor.mjs:665-680` |
| B14 | deviates | pp36,153 | BAB sum ok; grapple size below Medium missing | `module/actor/actor.mjs:585-625,2283-2303` |
| B15 | conforms | p37 | checked page: thresholds match; warning only | `module/common/constants.mjs:584-607`; `module/actor/warnings.mjs:46-50` |
| B16 | book-silent | - | follower/beast import, no core authority | `module/item/item.mjs:261-281`; `module/compendium/generation.mjs:56-63` |
| C1 | deviates | pp145,168 | character ok; wrong terms when reused for vehicles | `:117-182`; `module/common/config.mjs:119-124` |
| C2 | conforms | pp61,132,241 | proficient equipment Fort, best only | `:508-519`; `module/item/item.mjs:542-553` |
| C3 | conforms | p145 | Will shape; implant term non-core | `:184-281` |
| C4 | book-silent | - | implant interference non-core | `:283-300` |
| C5 | deviates | pp141,145 | strain cancels Dex penalty too | `:302-393` |
| C6 | conforms | pp131,193-196 | max armor, non-stacking | `:106-115`; `module/item/item.mjs:559-569` |
| C7 | conforms | pp14,52,131 | substitution, talent exceptions, proficiency | `:521-559` |
| C8 | deviates | p131 | armor without max-Dex change caps Dex 0 | `:488-506`; `module/item/item.mjs:579-590` |
| C9 | deviates | pp84,86,145 | retains dodge; Dex penalty correctly kept | `:561-583` |
| C10 | conforms | pp14,146 | Fort+size+bonus; condition-in-Fort literal | `:585-626`; `module/actor/actor.mjs:1933-1944` |
| C11 | deviates | p158 | DR display SUM | `:431-435,628-660` |
| C12 | conforms | pp132,193-196 | nonproficiency warns not blocks | `module/actor/actor.mjs:2890-2925`; `module/item/item.mjs:571-577` |
| C13 | deviates | pp61,132 | armor tiers ok; personal-shield ACP non-core/no prof | `module/actor/armor-check-penalty.mjs:9-88` |
| C14 | conforms | p120; C08 p120 | -5; unarmed proficient | `module/actor/attack-handler.mjs:32-62,179-191` |
| C15 | deviates | pp131,193-196 | built-in droid armor should have no speed penalty | `module/actor/actor.mjs:1204-1241` |
| C16 | conforms | pp140-141 | load warnings >= | `module/actor/warnings.mjs:26-35,85-97` |
| D1 | missing | pp61-62 | trained-only flags unenforced | `module/actor/data/templates/skills.mjs:36-97`; `module/common/constants.mjs:614-620,652-829` |
| D2 | conforms | pp38,57-58 | first class +Int, min1; classless silent | `module/actor/data/templates/skills.mjs:101-133` |
| D3 | deviates | pp57-58 | warning count differs, min0 | `module/actor/skill-handler.mjs:388-417`; `module/actor/warnings.mjs:6-19,51-61` |
| D4 | conforms | pp57-62 | class skills default; homebrew optional | `module/actor/data/templates/skills.mjs:160-210`; `module/settings/homebrew.mjs:45-79` |
| D5 | conforms | pp57-58,148 | formula shape except OUT | `module/actor/data/templates/skills.mjs:190-426` |
| D6 | deviates | pp148-149 | OUT string-concatenates | `module/actor/data/templates/skills.mjs:333-334`; `module/common/util.mjs:482-508`; `module/actor/skill-handler.mjs:112-119` |
| D7 | deviates | pp140-141 | strict > ; book >= | `module/actor/data/templates/skills.mjs:190-426`; `module/actor/warnings.mjs:86-88`; `module/module-support/drag-ruler.mjs:19` |
| D8 | conforms | p88 | default focus; settings homebrew | `module/actor/data/templates/skills.mjs:190-426,506-527`; `module/actor/skill-handler.mjs:419-432`; `module/settings/homebrew.mjs:3-31` |
| D9 | conforms | pp62,77 | Force Sensitive class skill | `module/actor/data/templates/skills.mjs:276-279,574-578`; `module/actor/actor.mjs:1945-1962` |
| D10 | book-silent | - | notes, no reroll automation | `module/actor/data/templates/skills.mjs:284-464,591-602` |
| D11 | book-silent | - | sheet accounting | `module/actor/data/templates/skills.mjs:604-612` |
| D12 | book-silent | - | non-core exceptional skill | `module/actor/actor-sheet.mjs:1285-1318` |
| D13 | deviates | pp169-170 | vehicle initiative unprepared/0 | `module/swse.mjs:55-60,799-805`; `module/actor/actor.mjs:296-299`; `module/actor/data/vehicledata.mjs:172-186`; `module/actor/actor-sheet.mjs:1293-1301` |
| D14 | missing | pp169-170 | crew skills legacy only | `module/actor/skill-handler.mjs:124-260,434-479`; `module/common/constants.mjs:618` |
| E1 | book-silent | - | size resolution | `module/common/constants.mjs:5`; `module/attribute-helper.mjs:89-178` |
| E2 | deviates | pp145-146,153 | grapple below Medium absent; Colossal grades invented | `module/common/constants.mjs:6-110,115-582` |
| E3 | book-silent | - | scalable exact match | `module/attribute-helper.mjs:296-315` |
| E4 | book-silent | pp86,123,163 | beyond Large core-silent extension | `module/common/constants.mjs:115-582`; `module/actor/unarmed-attack.mjs:19-45` |
| E5 | deviates | p86 | off-table die + bonus becomes 0 | `module/actor/attack/attack.mjs:1624-1645`; `module/common/util.mjs:427-448` |
| E6 | deviates | p190 | checked page: Medium-row shape, size not in cleanup | `module/item/item.mjs:124-163` |
| E7 | deviates | p159 | Small is 1 square; code undefined | `module/actor/actor.mjs:160-173,226-243`; `module/actor/size.mjs:81-94` |
| E8 | book-silent | - | aura UX | `module/actor/actor.mjs:175-222` |
| E9 | deviates | pp140-141; E08 p186 | lift/strain naming; cost-factor weight | `module/actor/weightDelegate.mjs:10-55`; `module/common/constants.mjs:970-992` |
| E10 | book-silent | - | units | `module/common/util.mjs:1247-1261` |
| E11 | deviates | pp140-141,148,159 | speed-0 tier; armor+load may stack; vehicle condition | `module/actor/actor.mjs:1158-1284` |
| E12 | conforms | pp131,140-141,155 | run multipliers | `module/module-support/drag-ruler.mjs:1-35` |
| E13 | deviates | pp145,157-158,256-257 | cover as Dex; helpless unconsumed; gravity exemptions missing | `module/common/config.mjs:126,136-232` |
| F1 | conforms | pp36-37,79 | general feat cadence; pools data-driven | `module/actor/actor.mjs:2013-2145`; `module/actor/data/characterdata.mjs:148-360` |
| F2 | book-silent | - | pool accounting | `module/actor/actor.mjs:2013-2145`; `module/actor/data/characterdata.mjs:194-213,237-276` |
| F3 | book-silent | - | feat source inference | `module/actor/feat-source.mjs:26-127` |
| F4 | conforms | pp54-55 | first all, multiclass one starting feat | `module/actor/actor.mjs:2529-2600,2647-2668` |
| F5 | book-silent | - | validator order | `module/actor/actor-item-validation.js:9-86,442-453` |
| F6 | deviates | pp36,79 | no-max repeat always passes | `module/actor/actor-item-validation.js:88-117` |
| F7 | book-silent | pp85,100 | source answered; dialog contract UX | `module/actor/actor-item-validation.js:120-245` |
| F8 | book-silent | pp112-113 | background/destiny item model | `module/actor/actor-item-validation.js:248-382` |
| F9 | conforms | p79 | prerequisite gate with override UX | `module/actor/actor-item-validation.js:384-431`; `module/actor/actor.mjs:2839-2886` |
| F10 | deviates | p79 | unknown type records no failure | `module/prerequisite.mjs:612-615,647-683` |
| F11 | deviates | pp79,93 | Dark Side legacy field | `module/prerequisite.mjs:60-300` |
| F12 | deviates | pp82-89 | species mismatch no failure | `module/prerequisite.mjs:190-196` |
| F13 | deviates | p79 | CHANGE >= unsupported; soft tradition | `module/prerequisite.mjs:71-100,300-615` |
| F14 | deviates | pp62,77 | two Force Sensitivity tests | `module/actor/actor.mjs:1713-1721,2278-2281` |
| F15 | missing | pp92-93 | die shape only; spend/refresh missing | `module/actor/actor.mjs:630-632,682-698` |
| F16 | missing | pp112-113 | destiny field only | `module/actor/data/templates/traits.mjs:48-53`; `module/actor/actor-item-validation.js:364-382` |
| F17 | missing | pp95-96 | power use/recovery missing | `module/item/item.mjs:1445-1479` |
| F18 | missing | pp41,144 | manual counter, no reset; talent text on page | `module/actor/actor-sheet.mjs:322-323,369-402`; `module/item/item.mjs:188-205` |
| F19 | book-silent | - | uncleared choices UX | `module/choice/choice.mjs:8-227`; `module/common/listeners.mjs:353-382` |
| F20 | missing | pp211-212 | Greater Penetrating absent | `module/choice/choice.mjs:228-540` |
| F21 | book-silent | - | add flow | `module/actor/actor.mjs:2350-2504,2778-2829`; `module/settings/core.mjs:12-53` |
| F22 | book-silent | - | supplied deletion UX risk | `module/actor/actor.mjs:1082-1140`; `module/actor/data/characterdata.mjs:362-401` |
| G1 | conforms | p129 | canonical bands/penalties; half-range homebrew | `module/common/config.mjs:5-56`; `module/settings/homebrew.mjs:56-67` |
| G2 | conforms | p129 | grenades thrown; exotic data-dependent | `module/actor/attack/attack.mjs:786-800,880-895` |
| G3 | deviates | E08 pp126-127 | accurate label/category inconsistent | `module/actor/attack/attack.mjs:744-784,906-932`; `module/common/util.mjs:510-529` |
| G4 | deviates | pp85,129,140 | group ladder, not band reduction | `module/item/item.mjs:1334-1347,1414-1423,1853-1860` |
| G5 | deviates | pp158-160 | centre-corner; diagonal not 2 each | `module/actor/attack/attack.mjs:58-89,1324-1384`; `module/common/util.mjs:682-691,1789-1796` |
| G6 | deviates | pp124,129,144 | targeted range penalty not added | `module/actor/attack/attack.mjs:1428-1470,1505-1550` |
| G7 | deviates | pp144,167,171 | shape ok; trained-pilot key suspect | `module/actor/attack/attack.mjs:437-527` |
| G8 | conforms | pp84-89,120 | ability/finesse/focus shape | `module/actor/attack/attack.mjs:529-556`; `module/actor/attack-handler.mjs:18-23,69-125`; `module/common/constants.mjs:875-886` |
| G9 | deviates | pp36,145 | beast extra; at-least-1 missing; level term conflict | `module/actor/attack/attack.mjs:564-650`; `module/actor/attack-handler.mjs:133-154` |
| G10 | deviates | pp120,154-155 | double-weapon later die unused | `module/actor/attack/attack.mjs:573-595,1556-1608` |
| G11 | conforms | p145 | two-handed bonus, negative single | `module/actor/attack/attack.mjs:662-727` |
| G12 | book-silent | - | display getters | `module/item/item.mjs:754-863`; `module/actor/attack/attack.mjs:964-985` |
| G13 | deviates | pp144-145; E08 p155 | extended crit inverted | `module/actor/attack/attack.mjs:954-962,1072-1112,1410-1415` |
| G14 | deviates | E08 pp155,157 | area 10+ ok; conditional Reflex not added | `module/actor/attack/attack.mjs:1795-1827` |
| G15 | book-silent | pp155-156 | template geometry UX | `module/actor/attack/attack.mjs:1181-1239,1859-1902` |
| G16 | book-silent | p145 | crit doubling method silent; settings | `module/actor/attack/attack.mjs:1484-1500,1675-1792`; `module/settings/homebrew.mjs:99-112` |
| G17 | conforms | p156 | ammo shortfall blocks; counts data | `module/actor/attack/attack.mjs:232-279,1400-1404` |
| G18 | book-silent | - | ammo queue | `module/item/ammunition/ammunitionDelegate.mjs:5-357` |
| G19 | deviates | p169 | crewman backup defect | `module/actor/attack/attackDelegate.mjs:44-88` |
| G20 | deviates | pp154-155 | beast array coercion; count shape | `module/actor/attack/attackDelegate.mjs:90-150` |
| G21 | deviates | pp154-155 | clone collapse by UUID | `module/actor/attack/attack.mjs:161-166,1270-1314`; `module/actor/attack/attackDelegate.mjs:547-565` |
| G22 | book-silent | - | Enter/default UX | `module/actor/attack/attackDelegate.mjs:187-240`; `module/common/util.mjs:565-621` |
| G23 | book-silent | - | context menu UX | `module/common/util.mjs:1633-1713`; `module/actor/actor-sheet.mjs:163-166` |
| G24 | book-silent | - | dead helpers | `module/actor/attack/attackDelegate.mjs:255-495` |
| H1 | conforms | pp148-149 | track shape; OUT label | `module/common/config.mjs:126`; `module/actor/actor.mjs:275-284,442-476` |
| H2 | deviates | pp161,197 | SR SUM stacking; advanced non-core | `module/actor/data/templates/shields.mjs:34-87`; `module/actor/health.mjs:8-51`; `module/actor/actor.mjs:1383-1387` |
| H3 | deviates | pp161,197 | non-energy bypass non-core; equality conflict | `module/actor/actor-sheet.mjs:601-642`; `module/actor/actor.mjs:1437-1452`; `module/common/conditionalHelpers.mjs:7-15` |
| H4 | deviates | p158 | DR stacks; typed test inverted | `module/actor/actor.mjs:1454-1472` |
| H5 | book-silent | - | rounding silent | `module/actor/actor.mjs:1425-1534` |
| H6 | deviates | pp159-160 | threshold >; vehicle/full-half wrong | `module/actor/actor.mjs:1473-1534,1755-1773` |
| H7 | deviates | pp162-163 | affected stun not halved; threshold > | `module/actor/actor.mjs:1473-1534,1755-1773` |
| H8 | deviates | p146 | equality does not trigger | `module/actor/actor.mjs:1473-1534` |
| H9 | conforms | pp146-148 | HP floor/heal cap | `module/actor/actor.mjs:1536-1594` |
| H10 | conforms | p148 | 3 recover actions manual | `module/actor/actor.mjs:1596-1602`; `module/actor/actor-sheet.mjs:720-729` |
| H11 | book-silent | - | empty file | `module/chat/attack-card-damage.mjs` (0 bytes) |
| I1 | deviates | pp168-170 | vehicle skills underived | `module/actor/data/vehicledata.mjs:172-186` |
| I2 | deviates | pp168-169 | no derived threshold; DR SUM | `module/actor/data/templates/defenses.mjs:461-486`; `module/actor/actor.mjs:1478-1522` |
| I3 | deviates | p168 | pilot class-item count; Fort extra terms | `module/actor/data/templates/defenses.mjs:68-103` |
| I4 | missing | pp169-170 | vehicle initiative | `module/actor/actor.mjs:296-299`; `module/actor/skill-handler.mjs:434-479` |
| I5 | deviates | p169 | plural gunner slots; singleton counts invented | `module/actor/crewDelegate.mjs:12-19,57-170`; `module/actor/actor.mjs:861-895` |
| I6 | deviates | p174 | checked page: values match, applied to all skills, CL off | `module/actor/crewDelegate.mjs:20-26,266-285` |
| I7 | book-silent | p169 | no backup station in book; recursion defect | `module/actor/crewDelegate.mjs:184-238` |
| I8 | book-silent | - | relationship weapons | `module/actor/actor.mjs:499-520,861-895` |
| I9 | book-silent | pp169,175-183 | Droid Socket non-core | `module/actor/actor-item-validation.js:76`; `module/actor/actor.mjs:863,869,875,890` |
| I10 | deviates | pp174-175 | cargo current wrong; unenforced | `module/actor/actor.mjs:528-572,1877-1879`; `module/actor/data/vehicledata.mjs:62-77,124-131` |
| I11 | missing | PDF245 | astrogation missing | `module/actor/actor.mjs:712-749` |
| I12 | book-silent | - | base type/emplacement non-core | `module/actor/actor.mjs:3064-3127`; `module/actor/data/vehicledata.mjs:136-140` |
| I13 | conforms | pp185-188 | droid consequences shape | `module/actor/actor.mjs:1733-1750` and B1, B12, C1, E5, E9, H6, H7 |
| I14 | missing | pp193-197 | droid armor/inert specifics | `module/actor/actor.mjs:1817-1822`; `module/item/item.mjs:882-897` |
| I15 | book-silent | p134 | dead computer helper | `module/actor/data/computerdata.mjs:7-19`; `module/actor/computers/computerDifficulty.mjs:1-46` |
| I16 | book-silent | - | battle-station non-core | `module/battlestation/battleStationDC.mjs:1-134` |
| J1 | book-silent | - | upgradePoints non-core | `module/item/item.mjs:906-916,1408-1412`; `module/active-effect/active-effect.mjs:236-238` |
| J2 | book-silent | - | stripping non-core | `module/item/item.mjs:940-983,1366-1386` |
| J3 | book-silent | - | stripping size/type | `module/item/item.mjs:631-658,676-693` |
| J4 | missing | pp117-119 | buy/sell/licence costs | `module/item/item.mjs:1845-1850` |
| J5 | book-silent | - | credit ledger | `module/actor/credits.mjs:7-153`; `module/actor/data/characterdata.mjs:93-98` |
| J6 | missing | p22 | language entitlement | `module/actor/language.mjs:1-3`; `module/module-support/polyglot.mjs:60-75` |
| J7 | book-silent | - | item macro broken UX | `module/swse.mjs:627-665,766-775`; `module/actor/actor-sheet.mjs:680-690`; `module/actor/actor.mjs:2165-2185`; `module/item/item.mjs:1441-1443` |
| J8 | book-silent | - | actorId macro UX | `module/swse.mjs:603-626,692-764`; `module/actor/attack/attackDelegate.mjs:576-580` |
| J9 | book-silent | - | variable macro | `module/swse.mjs:761-830` |
| J10 | book-silent | - | token bars | `module/token/token-document.mjs:1-13`; `module/token/token-hud.mjs:1-11` |
| J11 | missing | p144 | duration expiry | `module/active-effect/active-effect.mjs:11-238` |
| J12 | missing | p144 | action economy | `module/action/generate-action.mjs:13-38` |
| J13 | book-silent | p110 | age data-driven | `module/actor/actor-sheet.mjs:738-770` |
| J14 | book-silent | - | settings | `module/settings/core.mjs:98-158`; `module/settings/homebrew.mjs:1-120` |
| K1 | book-silent | - | dead defenses | `module/actor/defense.mjs:6-531`; `module/actor/actor.mjs:19` |
| K2 | book-silent | - | dead skills | `module/actor/skill-handler.mjs:13-479`; `module/actor/warnings.mjs:2` |
| K3 | book-silent | - | dead full attack | `module/actor/attack/attackDelegate.mjs:255-495` |
| K4 | book-silent | - | dead helpers | I15, I16 |
| K5 | book-silent | - | dead/empty | `module/actor/darkside-delegate.js`; `module/actor/language.mjs`; `module/actor/actor-follower.mjs`; `module/chat/attack-card-damage.mjs` |
| K6 | book-silent | - | unused | `module/common/listeners.mjs:304`; `module/actor/crewDelegate.mjs:50-55,172-178,269-273`; `module/item/item-sheet.mjs:277-348` |
| K7 | missing | pp61,145,157-161 | stored unconsumed consumers | H2, E13, D1, `module/actor/data/templates/traits.mjs:145-150`, I5, I12, F16 |
## Missing systems L1-L18

All 18 remain missing in code as inventoried. Core-governed missing: L1 reach/
footprint (pp.159-161), L2 concealment (pp.156-157), L3 defensive/charge/aim
(pp.152-154; E08 pp.152,154), L4 cover defense (pp.157-158), L5 grapple resolution
(p.153), L7 penetrating (pp.52-53,211-212), L8 Force/Destiny/power use
(pp.92-96,112-113), L9 trained-only/take10/20/aid (pp.58-62), L10 astrogation/
collision/dogfight (PDF245; pp.170-174), L11 hazards (PDF260-264, pointers only),
L12 XP awards/CL (PDF255-256; C08 p.247), L13 commerce (pp.117-119), L14 languages
(p.22), L15 action economy/resets (p.144; C08 p.144), L18 droid creation/
reprogramming (pp.185-197). Not core-missing: L6 shield charges/failure (core
silent, pp.161,197), L16 progressions (pack data, unverified), L17 macro rescue (UX).

## TEST60 gated items T1-T32 — every item resolved to a bucket

**Buckets: 12 book/errata-answered, 7 partial/ambiguous, 5 book-silent/non-core,
8 true Matt/UX.** "Answered" means no rules decision is needed to fix the core
case; caveats noted do not block that slice.

### Book/errata-answered (12)
- T4 crewman backup: no backup station exists (p.169); recursion is a code defect,
  fallback choice is implementation, not rules. I7.
- T6 plural Gunners: plural by gunner positions (p.169); slots exist (I5), labels/
  counted batteries must use them.
- T8 vehicle: Fort 10+Str only, Ref armor-or-pilot-heroic, threshold Fort+size,
  DR listed + p.158 mechanics, initiative pilot-based (pp.168-170). Uncrewed
  initiative silent — leave 0/manual, do not invent.
- T11 load equality: >= heavy (pp.140-141). D7 strict > is wrong.
- T13 nonproficiency: weapon -5, armor ACP tiers + lost equipment bonuses
  (pp.61,120,132; C08 pp.119-120).
- T14 threshold equality: >= (p.146 and throughout). H6-H8 > is wrong.
- T15 DR stacking: do not add; most beneficial single (p.158).
- T17 Greater Penetrating: DR 10 lower, replaces Penetrating (pp.211-212); floor silent.
- T23 Accurate/Short: errata-answered — no short penalty, inaccurate no long
  (E08 pp.126-127). Keep Short label; do not grant point-blank benefits.
- T26 multiplicity: extra sources cumulative, per-roll targets (pp.154-155).
- T29 OUT skill penalty: none numeric; helpless state (pp.148-149). Numeric 0 in
  maths plus state gate, never string.
- T30 SPECIES: specific species/trait gates exist (pp.82-89); mismatch must record
  failure. No uniform species prerequisite invented.

### Partial / ambiguous (7)
- T9 ion/stun: stun half HP, pre-halving >= threshold -2, creatures only, 6-square
  cap (pp.162-163; E08 p.120). Ion general half vs item full conflict, rounding,
  SR/DR order, -2 vs -1: ambiguous — Matt ruling needed only for those sub-cases.
- T12 shields/droid armor/inert/charges: droid armor and locomotion speed answered
  (pp.188,193-197); SR singular, equality p.161 vs p.197 conflict; stacking,
  personal shields, charges core-silent.
- T16 first-level ordering: sequence pp.13-15,54-55; conditional feats, gated
  starting feats later, Int-increase class list silent.
- T21 Cargo: capacity amount, craft/payload separate (pp.174-175); pack destination
  and enforcement UX/data.
- T24 Flat-Footed: derived, lose Dex bonus + dodge, keep penalty (pp.84,86,145);
  manual override is UX, duration wording conflicts.
- T28 autosize: Small/Medium 1, Large 2, Huge 3 (p.159); Tiny- and Gargantuan/
  Colossal unnumbered — Matt/UX for those only.
- T32 canReduceRange: core reduction is band category (pp.85,140), not group
  ladder; exotic/beyond-long/point-blank-benefit ambiguous.

### Book-silent / non-core (5)
- T5 Droid Socket pack data (no Core system); T10 classless HP (hero must have
  heroic class p.35; lane5 no passage); T18 damaged multiclass interleaving
  (pp.54-55 silent); T22 upgradePoints/stripping (non-core); T31 Gargantuan/
  Colossal unarmed (silent beyond Large p.86; code zeroing bug E5 is fixable
  defensively without inventing dice).

### True Matt/UX (8)
- T1 Enter-to-attack — **Matt's, unchanged**. T2 token geometry centre/nearest/
  footprint/tall — **Matt's** (book constraints: diagonal 2 each p.158, cover/sight
  pp.157-160; G6 range-penalty bug is separate and book-answered).
- T3 talent Dialog.prompt contract (source itself book-answered pp.85,100);
  T7 uncleared choices; T19 supplied-item deletion cleanup; T20 item-macro purpose;
  T25 old actorId macro rescue; T27 Full Attack context-menu opener.

## Prioritized fix plan — test60+ slices (no build here)

One defect per slice, offline tests first, disposable-world live recipe only,
Mos Eisley untouched, packs unchanged unless a pack-data lane is approved.

1. **test60 threshold equality** (p.146): H6-H8 `>` to `>=`, normal/ion/stun
   threshold test only; equality controls at threshold-1/=/+1.
2. **OUT numeric state** (pp.148-149): skills/ability/grapple treat OUT as 0
   numeric plus helpless flag; no invented penalty. D6,B3,B14.
3. **DR single most beneficial** (p.158): fix typed test, display = application,
   lightsaber exception p.119. H4,C11. Penetrating/Greater as follow-up slice
   (pp.211-212, replaces, floor decision disclosed).
4. **Targeted range penalty + Accurate** (p.129; E08 pp.126-127): add G6 penalty,
   accurate short 0 with Short label, inaccurate long out. Geometry unchanged
   pending Matt T2 — recipe must state centre-corner distances.
5. **Stun half** (pp.162-163): affected half HP, pre-halving threshold; ion held
   for Matt conflict ruling except equality in slice 1.
6. **Vehicle defenses/threshold** (pp.168-169): Fort 10+Str, pilot heroic levels
   not class items, derived threshold; then **vehicle initiative** slice
   (pp.169-170, pilot, size+Dex, uncrewed manual).
7. **Flat-footed dodge + load equality + Small autosize** — three small slices
   (pp.84,86,145; pp.140-141; p.159), not bundled.
8. **Full-attack identity** (pp.154-155): unique clone keys, double-weapon end
   die, beast count; dialog Enter/context unchanged (Matt UX).
9. **Cover as Reflex bonus** (pp.157-158; E08 p.157): replace Dex-score status,
   Manual-safe; concealment missing system later.
10. **Crew**: remove backup recursion, plural gunner labels/positions (p.169),
    crew quality vessel skills only (p.174).
11. **Prerequisites**: SPECIES failure, unknown-type failure, CHANGE >=, Dark Side
    field, repeat-no-max (p.79). Pack-data impact must be sampled first.
12. **HP floor / defenses guards**: at-least-1 level (p.37), max-Dex absent-change,
    strain Dex penalty, droid armor speed (pp.131,141,193-196).
13. **Range category reduction** (pp.85,140): replace group ladder for core paths;
    non-core stripping reduceRange kept separate/labelled.
14. Later systems in dependency order: trained-only, action economy/resets,
    Force Point/power suite, grapple, concealment, droid armor/shields, languages,
    commerce, astrogation/hazards (lane5 pages read at implementation), XP/CL.

Held for Matt: T1, T2, ion full/half + SR equality, crit doubling default,
half character vs heroic damage, classless/interleaving/unarmed extensions,
macro/choice/deletion UX, pack-data lane approval.

## Gaps

Pack progressions unverified; lane5 values pointers only except PDF249,264-265;
p.287 sheet absent; Jedi Counseling not retrieved; named-item/per-power/per-talent
data not audited; supplement mechanisms classified book-silent for core, not
judged against their own books.

## Matt rulings — 2026-12-18 (voice, one at a time)

- **T2 token geometry — DECIDED (Matt, 2026-12-18 ~09:46 EST):** distance is measured from the CENTRE of the token (centre-to-centre, including multi-square tokens measured from their footprint centre). Replaces the build's centre-to-top-left mix. The book's counting constraints still apply on top: every diagonal counts 2 (p.158), replacing the build's alternating 1-2 diagonal formula; cover/sight keep the book's corner/any-point tests (pp.157-160).
- **T9 ion vs items — DECIDED (Matt, 2026-12-18 ~09:47 EST):** specific beats general. An item's or cybernetics' own ion text (pp.129-130, 137, full damage) overrides the general ion halving rule for those specific items only; the general halving rule applies to everything else. Recorded as Matt's standing interpretive principle: specific rules override general rules within their scope.
- **T9 rounding — RESOLVED BY RESEARCH (2026-12-18, per Matt's instruction to check errata/wiki first):** no ion-specific rounding ruling exists in the official errata or on the SWSE wiki (Miraheze/Fandom Ion Damage pages restate the rule with no rounding note). The core system's standing convention settles it: halves in Saga round DOWN (the pervasive half-level rule is expressly "rounded down"). Halved ion/stun damage rounds down. Remaining T9 sub-cases checked the same way: Damage Threshold comparison uses pre-halving damage (book explicit), SR applies before DR (p.161), Ion Shielding's -1 vs normal -2 is answered by the talent text itself.
- **Standing method (Matt, 2026-12-18 ~09:48-09:50 EST, stated twice):** for every ambiguous SWSE item, check the official errata and the SWSE wiki/community FIRST; only bring it to Matt when no ruling exists. Do not present research-settleable items as Matt decisions.
- **T12 shields SR-drop trigger — RESEARCHED (2026-12-18):** no official errata entry. The SWSE wiki (Fandom + Miraheze, citing Core Rulebook) states the general rule flatly: SR drops 5 when damage EXCEEDS SR (p.161). The p.197 droid-chapter "equals or exceeds" wording and the Scum and Villainy armor Shield Generator's "equal to or greater" are specific texts; under Matt's specific-beats-general principle they govern their own scope (droid shields / that generator) while "exceeds" governs everything else. Flagged to Matt for confirmation of that application only.
- **T12 shields — CONFIRMED (Matt, 2026-12-18 ~09:51 EST):** apply specific-beats-general. Droid shields (p.197) and specific texts like the Scum and Villainy armor Shield Generator drop SR 5 on equals-or-exceeds; all other shields use the general rule, exceeds only (p.161). Matt: "specific rules for specific things; everything else falls under the general rule — just common sense."
- **T7 uncleared choices — DECIDED (Matt, 2026-12-18 ~09:54 EST):** warn but let it through. Model it on the v13 system being ported: an orange indicator at the TOP of the character sheet listing each shortfall by kind (which talent, trait, feature is missing on that sheet page) as a coloured highlight notification. The character stays fully playable with shortfalls outstanding; the notice is informational only, never a block.
- **T7 extension — GM overbuilding (Matt, 2026-12-18 ~09:54 EST):** a GM (GM only) may deliberately build over the top — illegal characters with extra feats/talents beyond their allotment — and the system allows it. The sheet flags OVERAGES in a different colour from shortfalls: short = orange/yellow family; over = blue or red (Matt's words; exact over-colour to be confirmed). Both indicators are notices, not blocks.
- **T20 item macros — DECIDED (Matt, 2026-12-18 ~09:55 EST):** REMOVE them. The dragged-item hotbar macros do nothing in the build; Matt: if it's not useful, get rid of them. (The blue-vs-red overage colour pick remains open — Matt moved on without answering; recorded as his stated range, builder to use a clearly distinct colour and flag it.)
- **T25 old actorId macros — DECIDED (Matt, 2026-12-18 ~09:57 EST):** build a MACRO BANK. Macros whose character is deleted or replaced are not lost and not auto-rescued: they are preserved in a recoverable bank so the user can recover them later and do what they want with them (re-point, reuse, delete) at their own discretion.
- **T25 design detail (Matt, 2026-12-18 ~09:58 EST):** the macro bank lives in a JOURNAL, per player. When a macro's link goes dead (its character deleted), the macro appears in that player's journal — a dedicated macro bank section — instead of being deleted. The owning player has access to their own bank and can copy/paste macros back out. Purpose: a player who absentmindedly deletes a character doesn't lose their macro work.
- **T24 flat-footed duration — BOOKS CHECKED AT MATT'S DIRECTION (2026-12-18 ~09:59 EST):** both sentences are in the Core Rulebook itself (reproduced verbatim on the wiki's Combat Sequence page): step 1, "Once combatants act, they are no longer Flat-Footed" (p.143 context), and the Surprise Round section, "You remain Flat-Footed until your first regular turn in the Initiative Order" (p.149 context). No errata or wiki ruling chooses between them. Harmonised reading put to Matt for confirmation: flat-footed ends at the EARLIER of acting (incl. in the surprise round) or the start of your first regular turn. T24's second half (manual GM override) remains unaddressed by any source — a UX call still owed.
- **T24 flat-footed duration — DECIDED (Matt, 2026-12-18 ~10:00 EST):** rules as written, combined reading: flat-footed ends at the earlier of (a) the combatant acting (including in the surprise round) or (b) the start of their first regular turn. Matt: "If that's rules as written, that's the way it needs to be."
- **T24 manual override — DECIDED (Matt, 2026-12-18 ~10:00 EST):** a GM-only toggle button for flat-footed, labelled "GM only" on the button itself so it is announced that only the GM sees/uses it.
- **T12 stacking — BOOKS + WIKI CHECKED (2026-12-18 ~10:02 EST, at Matt's direction):** no stacking rule exists anywhere. Every shield text (core p.161, droid Shield Generator System, KOTOR Energy Shields, S&V armor generator) speaks of a single SR value; published stat blocks carry one SR. Contrast: the DR rule expressly says multiple DRs use whichever most benefits the character — the books write a most-beneficial rule when they intend one, and wrote none for SR. Matt's stated inclination: only one shield at a time. Put to Matt for confirmation as his ruling.
- **T12 shield stacking — DECIDED (Matt, 2026-12-18 ~10:02 EST):** ONLY ONE shield at a time. The books' uniform single-SR presentation across the whole line is the indicator; one shield source active, its SR is the rating that counts. ("Only one Kenobi.")
- **T21 cargo enforcement — DECIDED (Matt, 2026-12-18 ~10:04 EST):** loading past cargo capacity is ALLOWED (no block), but the moment the load crosses capacity the system WARNS immediately and flags the ship: "Ship no longer capable of liftoff — overweight." The overweight ship is treated as incapable of launch while over capacity.
- **T16 conditional bonus feats — DECIDED (Matt, 2026-12-18 ~10:06 EST):** fully AUTOMATIC and bidirectional. When the qualification is met (whenever it happens — creation, Skill Training, Int increase), the conditional bonus feat switches on and appears on its own. When the qualification is removed (e.g. a level is backed back down), the feat is removed automatically too.
- **T16 gated starting feats — DECIDED (Matt, 2026-12-18 ~10:07 EST):** the primitive-species bar names STARTING feats specifically, so it bars only the 1st-level starting grant. Once the feat would arrive as a level-up/multiclass feat, it is no longer a starting feat and the character gets it like anyone else. That closes the T16 sub-cases.
- **T19 supplied-item deletion — DECIDED (Matt, 2026-12-18 ~10:08 EST):** supplied pieces STAY. Deleting a parent item does not cascade-delete what it supplied (delete the blaster, its ammunition stays on the sheet).
- **T27 Full Attack context menu — DECIDED (Matt, 2026-12-18 ~10:09 EST):** right-click gives you OPTIONS — a context menu of what you can do with that attack (single attack, Full Attack, save macro, etc.) and you pick. Full Attack is a choice inside the right-click menu, not a straight jump and not button-only.
- **T3 choice dialogs — DECIDED (Matt, 2026-12-18 ~10:11 EST):** let it fly with a notification. Closing a talent/feat choice dialog without picking leaves the choice uncleared and flagged ("you still have to do this") — never forced, never blocked. Players are mid-build, get busy, lose internet; finishing is the player's timing, and enforcement ("have your stuff done by game start") is the individual GM's call, not the system's. Same pattern as T7.
- **T7 overage colour — DECIDED (Matt, 2026-12-18 ~10:12 EST):** GM over-build flags are BLUE with WHITE writing. Shortfalls stay orange. That closes the last open item in the T1–T32 gated queue: every item is now book/errata-settled, research-settled, or Matt-decided.
