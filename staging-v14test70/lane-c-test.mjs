// Lane C v14test27: vehicle defense rows/share + class HP/level editor.
// Executes the actual patched DefenseFunctions, defenseToTableRow,
// _performItemAction, onEffectControl, add/removeClassLevel and
// _onClassControl, stubbing only Foundry globals and attribute collection.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = p => fs.readFileSync(path.join(here, p), 'utf8');
const seg = (x, a, b) => { const i = x.indexOf(a), j = b ? x.indexOf(b, i) : x.length; assert.ok(i >= 0 && j > i, a); return x.slice(i, j).trim(); };
if (!String.prototype.titleCase) String.prototype.titleCase = function () {
    return this.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
};

const defs = src('./swse/module/actor/data/templates/defenses.mjs');
const sheet = src('./swse/module/actor/actor-sheet.mjs');
const listeners = src('./swse/module/common/listeners.mjs');
const item = src('./swse/module/item/item.mjs');
const itemSheet = src('./swse/module/item/item-sheet.mjs');

// Attribute collection stub: actor._attrs = {key: number}; shapes match the
// reducers the defense code asks for.
function getInheritableAttribute({entity, attributeKey, reduce}) {
    const keys = Array.isArray(attributeKey) ? attributeKey : [attributeKey];
    if (Array.isArray(reduce)) return {SUM: entity?._attrs?.[keys[0]] ?? 0, SUMMARY: '', MAPPED: {}};
    const v = entity?._attrs?.[keys[0]];
    if (reduce === 'FIRST') return v;
    if (reduce === 'SUM' || reduce === 'MAX') return v ?? 0;
    if (reduce === 'VALUES' || reduce === 'NUMERIC_VALUES') return v === undefined ? [] : [v];
    if (reduce === 'OR' || reduce === 'AND') return !!v;
    return Array.isArray(v) ? v : [];
}
const resolveValueArray = values => (Array.isArray(values) ? values : [values])
    .reduce((a, v) => a + (Number(v && typeof v === 'object' ? v.value : v) || 0), 0);
const toNumber = v => Number(v && typeof v === 'object' ? v.value : v) || 0;
const CONFIG = {SWSE: {Defense: {defense: {
    fortitude: {ability: 'con', droidAbility: 'str'},
    reflex: {ability: 'dex', droidAbility: 'dex'},
    will: {ability: 'wis', droidAbility: 'wis'}}}}};
const game = {settings: {get: () => false}, user: {name: 'GM'}};

const damageReductionDisplay = new Function('toNumber','innerJoin','COMMMA_LIST',
    seg(src('./swse/module/common/util.mjs'), 'export function mostBeneficialDamageReduction', '\nexport function viewableEntityFromEntityType')
        .replaceAll('export function', 'function') + ';return damageReductionDisplay;')
    (toNumber, (a,b)=>a.filter(x=>b.includes(x)), /, or | or |, /);
const DefenseFunctions = new Function('getInheritableAttribute', 'equippedItems',
    'resolveValueArray', 'toNumber', 'damageReductionDisplay', 'CONFIG', 'game',
    seg(defs, 'export class DefenseFunctions').replace('export ', '') + '\nreturn DefenseFunctions;')(
    getInheritableAttribute, actor => actor._armor ?? [], resolveValueArray, toNumber, damageReductionDisplay, CONFIG, game);

function vehicle({attrs = {}, dex = 0, con = 0, stored} = {}) {
    const sys = Object.create(DefenseFunctions.prototype);
    sys.defense = stored ?? {ref: {value: 10}, fort: {value: 10}, will: {value: 10}, reff: {value: 10}, special: '', dr: 0};
    sys.overrides = {};
    sys.abilities = {str: {mod: 0}, dex: {mod: dex}, con: {mod: con}, int: {mod: 0}, wis: {mod: 0}, cha: {mod: 0}};
    const actor = {type: 'vehicle', system: sys, _attrs: attrs, _armor: [], items: [],
        itemTypes: {armor: []}, effects: [], heroicLevel: 0, isDroid: false, isFollower: false,
        ignoreCon: () => false, setResolvedVariable() {}, carriedWeight: 0, strainCapacity: 50,
        getTraitAttributesByKey: () => []};
    sys.parent = actor;
    return {sys, actor};
}
const defenseToTableRow = eval('(' + seg(sheet, '    defenseToTableRow(value) {', '\n}\n')
    .replace('defenseToTableRow(value)', 'function(value)') + ')');
const share = defense => Object.values(defense).map(v => defenseToTableRow.call({defenseToTableRow}, v)).join('');

// Fresh vehicle (live shape: HP 10, no items): rows and share now have values.
{
    const {sys} = vehicle();
    sys._prepareVehicleDefenseDerivedData();
    assert.equal(sys.defense.fortitude.total, 10);
    assert.equal(sys.defense.reflex.total, 10);
    assert.equal(sys.defense.reflex.defenseModifiers[0].name, 'Reflex (Flat-Footed)');
    assert.equal(sys.defense.reflex.defenseModifiers[0].total, 10);
    const rows = Object.values(sys.defense).filter(d => d && typeof d === 'object' && d.defenseBlock && !d.skip);
    assert.deepEqual(rows.map(r => r.name).sort(), ['Fortitude', 'Reflex']); // exactly once each, no Will
    assert.equal(sys.defense.damageThreshold, undefined); // none invented
    assert.deepEqual(sys.defense.ref, {value: 10});      // stored NPC data untouched
    assert.deepEqual(sys.defense.will, {value: 10});
    const html = share(sys.defense);
    assert.match(html, /Fortitude<\/th><td>10/); assert.match(html, /Reflex<\/th><td>10/);
    assert.doesNotMatch(html, /Will/);
    assert.equal((html.match(/<th>Reflex<\/th>/g) ?? []).length, 1); // no alias duplicate
}
// Upstream quench expectation: Light Freighter base type, armor change 12,
// size Reflex -10, Dex 10 -> Reflex 12. The armor is an actor change, not
// equipped armor, which is exactly what the old getter missed.
{
    const {sys} = vehicle({attrs: {armorReflexDefenseBonus: 12, reflexDefenseBonus: -10}});
    sys._prepareVehicleDefenseDerivedData();
    assert.equal(sys.defense.reflex.total, 12);
    assert.equal(sys.defense.reflex.armorBonus, 12);
    assert.equal(sys.defense.reflex.miscBonus, -10);
}
// Dexterity, flat-footed, condition, change DR vs stored dr, overrides.
{
    const {sys} = vehicle({dex: 2, con: 1, attrs: {armorReflexDefenseBonus: 5, damageReduction: [{value:5},{value:2}], condition: '-1'},
        stored: {ref: {value: 18}, fort: {value: 14}, will: {value: 10}, reff: {value: 16}, special: '', dr: 9}});
    sys._prepareVehicleDefenseDerivedData();
    assert.equal(sys.defense.reflex.total, 16);                    // 10+5+2-1
    assert.equal(sys.defense.reflex.defenseModifiers[0].total, 14); // positive Dex dropped
    assert.equal(sys.defense.fortitude.total, 10);                 // 10+1-1
    assert.equal(sys.defense.damageReduction, 5);                  // v14test62: most beneficial, not SUM 7
    assert.equal(sys.defense.dr, 9);                               // stored dr untouched, unapplied
    assert.deepEqual(sys.defense.ref, {value: 18});
    sys.overrides = {ref: 20, fort: 15};
    sys._prepareVehicleDefenseDerivedData();                       // idempotent re-prepare
    assert.equal(sys.defense.reflex.total, 20);
    assert.equal(sys.defense.fortitude.total, 15);
    assert.deepEqual(sys.defense.ref, {value: 18});
}
// Character armor path unchanged: equipped armor max, no vehicle change SUM.
{
    const {sys, actor} = vehicle({attrs: {armorReflexDefenseBonus: 99}});
    actor.type = 'character'; actor.heroicLevel = 1;
    actor._armor = [{armorReflexDefenseBonus: 8}, {armorReflexDefenseBonus: 5}];
    actor.itemTypes.armor = [];
    assert.equal(sys.armorReflexDefenseBonus, 8);
    assert.equal(sys.armorBonus, 8); // not 99, not heroic level
}
assert.match(src('./swse/module/actor/data/vehicledata.mjs'), /this\._prepareVehicleDefenseDerivedData\(\);/);
assert.doesNotMatch(src('./swse/module/actor/data/vehicledata.mjs'), /_prepareHealthDerivedData|_prepareDefenseDerivedData\(\)/);
// Skipped defenses never share.
assert.equal(defenseToTableRow.call({defenseToTableRow}, {name: 'Will', total: 10, skip: true}), '');

// --- Class HP input ---
const $ = el => ({data: k => el.data[k]});
const perform = new Function('$', 'return ' + seg(sheet, '    _performItemAction(event) {', '\n    async updateItemEffectAttribute')
    .replace('_performItemAction(event)', 'function(event)'))($);
{
    const calls = []; let renders = 0;
    const ctx = {updateItemEffectAttribute: (...a) => calls.push(a), _render: () => renders++};
    const ev = value => ({currentTarget: {value, data: {action: 'update-level-attribute', context: 'health',
        item: 'soldierId', level: '2', attribute: 'rolledHp'}}});
    perform.call(ctx, ev('7'));
    assert.deepEqual(calls, [['7', 'soldierId', 2, 'rolledHp', 'health']]); // existing writer, class level 2
    perform.call(ctx, ev('')); perform.call(ctx, ev('abc'));
    assert.equal(calls.length, 1); assert.equal(renders, 2); // blank/non-numeric write nothing
}
const classes = src('./swse/templates/actor/parts/actor-classes.hbs');
assert.match(classes, /#if class\.canRerollHealth}}\s*<input class="item-action[^>]*type="number"/s);
assert.match(classes, /data-attribute="rolledHp" data-level="\{\{class\.classLevel\}\}"/);
assert.doesNotMatch(classes.match(/<input class="item-action[\s\S]*?\/>/)[0], /name=/); // no form/schema write
assert.match(classes, /else}}\s*<span class="text-box center">/); // fixed first level read-only
assert.match(sheet, /html\.find\("input\.item-action"\)\.on\("change"/);

// --- Effect editor --- (v14test29: dataset; actual editor in lane-e)
let warned = 0; const opened = [];
const onEffectControl = new Function('fromUuidSync', 'ui', 'addBlankMode', 'addBlankModificationEffect', 'openEffectEditor',
    seg(listeners, 'export async function onEffectControl(event){', '\nexport function _adjustPropertyBySpan')
        .replace('export ', '') + '\nreturn onEffectControl;')(
    uuid => uuid === 'Item.s.ActiveEffect.l2' ? level2 : null,
    {notifications: {warn: () => warned++, error: () => {}}}, () => {}, () => {}, async doc => opened.push(doc.id));
const level2 = {id: 'l2', parent: null};
{
    const parent = {effects: new Map([['l2', level2]]), deleted: null,
        deleteEmbeddedDocuments(t, ids) { this.deleted = [t, ids]; }};
    level2.parent = parent;
    const ev = (dataset, row) => ({stopPropagation() {}, preventDefault() {}, currentTarget: {dataset, closest: sel => sel === 'li[data-uuid]' ? (row ?? null) : null}});
    await onEffectControl.call({object: parent}, ev({type: 'view', effectId: 'l2'}));
    assert.deepEqual(opened, ['l2']);
    await onEffectControl.call({object: parent}, ev({type: 'view', effectId: ''},
        {dataset: {uuid: 'Item.s.ActiveEffect.l2', effectId: 'l2'}}));
    assert.equal(opened.length, 2); // row UUID fallback
    await onEffectControl.call({object: parent}, ev({type: 'view', effectId: 'gone'}));
    await onEffectControl.call({object: parent}, ev({type: 'delete', effectId: 'gone'}));
    assert.equal(warned, 1); assert.equal(parent.deleted, null);
    await onEffectControl.call({object: parent}, ev({type: 'delete', effectId: 'l2'}));
    assert.deepEqual(parent.deleted, ['ActiveEffect', ['l2']]);
}

// --- Add / remove level definition ---
const levelMethods = new Function('foundry', 'DEFAULT_LEVEL_EFFECT', 'swsePlainChangeCopies', 'game', `
    class C {
        level(level){ return this.levels.find(l => l.flags.swse.level === level) }
        ${seg(item, '    addClassLevel(level){', '\n    _onCreate(')}
    }
    return C;`)({utils: {deepClone: o => JSON.parse(JSON.stringify(o))}},
    {name: 'New Level', system: {changes: []}, img: 'x', disabled: false, flags: {swse: {description: '', isLevel: true}}},
    c => c, game);
const onClassControl = new Function('$', 'return ' + seg(itemSheet, '    async _onClassControl(event) {', '\n    _onProvidedItemControl')
    .replace('async _onClassControl(event)', 'async function(event)'))($);
{
    const cls = new levelMethods();
    cls.levels = Array.from({length: 20}, (_, i) => ({id: 'l' + (i + 1), flags: {swse: {isLevel: true, level: i + 1}}}));
    cls.levels.push({id: 'odd', flags: {swse: {isLevel: true}}}); // no numeric flag
    cls.canUserModify = () => true;
    cls.created = [];
    cls.createEmbeddedDocuments = async (t, docs) => { cls.created.push(docs[0]);
        cls.levels.push({id: 'new', flags: docs[0].flags}); return docs; };
    cls.deleteEmbeddedDocuments = async (t, ids) => { cls.levels = cls.levels.filter(l => !ids.includes(l.id)); };
    let renders = 0;
    const ctx = {object: cls, render: () => renders++};
    const ev = type => ({preventDefault() {}, stopPropagation() {}, currentTarget: {data: {type}}});
    await onClassControl.call(ctx, ev('add-level'));
    assert.equal(cls.created.length, 1);
    assert.equal(cls.created[0].name, 'Level 21'); // Soldier already defines 20; not a level-up
    assert.equal(cls.created[0].flags.swse.level, 21);
    assert.equal(cls.created[0].disabled, true);
    assert.equal(renders, 1); // awaited, then visible
    assert.equal(await cls.addClassLevel(21), undefined); // duplicate refused
    assert.equal(cls.created.length, 1);
    await onClassControl.call(ctx, ev('remove-level'));
    assert.ok(!cls.levels.some(l => l.flags.swse.level === 21));
    assert.equal(renders, 2);
    cls.canUserModify = () => false;
    assert.equal(await cls.addClassLevel(30), undefined);
}
console.log('lane-c-test PASS');
