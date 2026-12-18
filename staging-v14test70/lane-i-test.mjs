// Lane I v14test33: main defense overrides reach the declared readers.
// Executes the actual patched DefenseFunctions and the actual
// numericOverrideOptions menu, stubbing only Foundry globals, Dialog and
// attribute collection. Applying a menu write object to sys.overrides
// models the declared ObjectField home; Foundry persistence of a set and
// of a null Remove is what the disposable live recipe proves.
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
const util = src('./swse/module/common/util.mjs');
const tpl = src('./swse/templates/actor/parts/actor-defense-block.hbs');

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
    seg(util, 'export function mostBeneficialDamageReduction', '\nexport function viewableEntityFromEntityType')
        .replaceAll('export function', 'function') + ';return damageReductionDisplay;')
    (toNumber, (a,b)=>a.filter(x=>b.includes(x)), /, or | or |, /);
const DefenseFunctions = new Function('getInheritableAttribute', 'equippedItems',
    'resolveValueArray', 'toNumber', 'damageReductionDisplay', 'CONFIG', 'game',
    seg(defs, 'export class DefenseFunctions').replace('export ', '') + '\nreturn DefenseFunctions;')(
    getInheritableAttribute, actor => actor._armor ?? [], resolveValueArray, toNumber, damageReductionDisplay, CONFIG, game);

let dialogQueue = [];
const numericOverrideOptions = new Function('Dialog', 'game', 'toNumber', 'toChat',
    seg(util, 'export function numericOverrideOptions', '\n/**\n * Returns the distance')
        .replace('export ', '') + '\nreturn numericOverrideOptions;')(
    {prompt: async () => dialogQueue.shift()}, game, toNumber, () => {});

function make(type, {attrs = {}, stored} = {}) {
    const sys = Object.create(DefenseFunctions.prototype);
    sys.defense = stored ?? (type === 'vehicle'
        ? {ref: {value: 18}, fort: {value: 14}, will: {value: 10}, reff: {value: 16}, special: '', dr: 9}
        : {damageThreshold: {misc: 0}});
    sys.overrides = {};
    sys.abilities = {str: {mod: 0}, dex: {mod: 2}, con: {mod: 1}, int: {mod: 0}, wis: {mod: 3}, cha: {mod: 0}};
    const writes = [];
    const actor = {type, system: sys, _attrs: attrs, _armor: [], items: [], itemTypes: {armor: []},
        effects: [], heroicLevel: type === 'vehicle' ? 0 : 2, isDroid: false, isFollower: false,
        ignoreCon: () => false, resolved: {}, setResolvedVariable(k, v) { this.resolved[k] = v; },
        carriedWeight: 0, strainCapacity: 50, getTraitAttributesByKey: () => [],
        async safeUpdate(d) { writes.push(d); }};
    sys.parent = actor;
    return {sys, actor, writes};
}
// The menu element exactly as the template renders it for a defense.
const element = def => ({dataset: {overrideKey: def.overrideKey, overrideName: def.name,
    override: def.override ?? ''}});
const applyWrites = (sys, writes) => { for (const w of writes)
    for (const [k, v] of Object.entries(w)) { assert.match(k, /^system\.overrides\.(fort|will|ref)$/);
        sys.overrides[k.split('.').pop()] = v; } };
async function menu(opts, index, def) { // menu logs the element; keep test output clean
    const log = console.log; console.log = () => {};
    try { return await opts[index].callback(element(def)); } finally { console.log = log; }
}

// Character, no override: derived totals and keys; Flat-Footed has no menu.
// (Test32: same totals, but the template wrote undeclared
// system.defense.fortitude/will/reflex/"reflex (flat-footed)".override,
// and def.override stayed undefined even with overrides.* set, so the
// Remove condition below could never be true.)
{
    const {sys, actor, writes} = make('character');
    sys._prepareDefenseDerivedData();
    // Reflex is a fresh object each prepare (resolvedRef reads defense.ref,
    // stores defense.reflex), so re-read it after every prepare.
    let [fort, will, ref] = [sys.defense.fortitude, sys.defense.will, sys.defense.reflex];
    const ff = ref.defenseModifiers[0];
    assert.deepEqual([fort.total, will.total, ref.total, ff.total, sys.defense.damageThreshold.total],
        [13, 15, 14, 12, 13]);
    assert.deepEqual([fort.overrideKey, will.overrideKey, ref.overrideKey],
        ['system.overrides.fort', 'system.overrides.will', 'system.overrides.ref']);
    assert.equal(ff.name, 'Reflex (Flat-Footed)');
    assert.equal(ff.overrideKey, undefined); // no reader invented, dead menu dropped
    assert.equal(ff.override, undefined);
    const opts = numericOverrideOptions(actor);
    for (const d of [fort, will, ref]) assert.equal(opts[1].condition(element(d)), false);

    // Set all three through the actual menu
    dialogQueue = ['25', '24', '23'];
    for (const d of [fort, will, ref]) await menu(opts, 0, d);
    assert.deepEqual(writes, [{'system.overrides.fort': 25},
        {'system.overrides.will': 24}, {'system.overrides.ref': 23}]);
    applyWrites(sys, writes.splice(0));
    sys._prepareDefenseDerivedData(); ref = sys.defense.reflex;
    assert.deepEqual([fort.total, will.total, ref.total], [25, 24, 23]);
    assert.deepEqual([fort.value, will.value, ref.value], [25, 24, 23]);
    assert.deepEqual([fort.override, will.override, ref.override], [25, 24, 23]);
    assert.equal(ref.defenseModifiers[0].total, 12); // Reflex override does not change Flat-Footed
    assert.equal(sys.defense.damageThreshold.total, 25); // Fortitude flows into threshold, as the reader always did
    assert.deepEqual([actor.resolved['@FortDef'], actor.resolved['@WillDef'], actor.resolved['@RefDef']], [25, 24, 23]);
    assert.equal(ref.abilityBonus, 2); // breakdown columns still derived
    assert.equal(fort.abilityBonus, 1);
    for (const d of [fort, will, ref]) assert.equal(opts[1].condition(element(d)), true); // Remove now appears

    // Remove all three through the actual menu: null writes, derived back,
    // no stale override resurrected by applyBonuses on the same objects
    for (const d of [fort, will, ref]) await menu(opts, 1, d);
    assert.deepEqual(writes, [{'system.overrides.fort': null},
        {'system.overrides.will': null}, {'system.overrides.ref': null}]);
    applyWrites(sys, writes.splice(0));
    sys._prepareDefenseDerivedData(); ref = sys.defense.reflex;
    assert.deepEqual([fort.total, will.total, ref.total, ref.defenseModifiers[0].total,
        sys.defense.damageThreshold.total], [13, 15, 14, 12, 13]);
    assert.deepEqual([fort.override, will.override, ref.override], [null, null, null]);
    for (const d of [fort, will, ref]) assert.equal(opts[1].condition(element(d)), false);
}
// Zero is a real override (readers use ??), and "0" keeps Remove visible
{
    const {sys, actor} = make('character');
    sys.overrides = {fort: 0, will: 0, ref: 0};
    sys._prepareDefenseDerivedData();
    const [fort, will, ref] = [sys.defense.fortitude, sys.defense.will, sys.defense.reflex];
    assert.deepEqual([fort.total, will.total, ref.total, sys.defense.damageThreshold.total], [0, 0, 0, 0]);
    assert.equal(ref.defenseModifiers[0].total, 12);
    const opts = numericOverrideOptions(actor);
    for (const d of [fort, will, ref]) {
        assert.equal(d.override, 0);
        assert.equal(opts[1].condition({dataset: {override: String(d.override)}}), true);
    }
}
// Vehicle: shared template/preparers enable Fortitude/Reflex only; stored
// NPC values untouched, no Will row, no threshold invented
{
    const {sys, actor, writes} = make('vehicle', {attrs: {armorReflexDefenseBonus: 5}});
    sys._prepareVehicleDefenseDerivedData();
    assert.deepEqual([sys.defense.fortitude.total, sys.defense.reflex.total], [11, 17]);
    assert.equal(sys.defense.fortitude.overrideKey, 'system.overrides.fort');
    assert.equal(sys.defense.reflex.overrideKey, 'system.overrides.ref');
    assert.equal(sys.defense.reflex.defenseModifiers[0].overrideKey, undefined);
    const opts = numericOverrideOptions(actor);
    dialogQueue = ['20', '21'];
    await menu(opts, 0, sys.defense.fortitude);
    await menu(opts, 0, sys.defense.reflex);
    assert.deepEqual(writes, [{'system.overrides.fort': 20}, {'system.overrides.ref': 21}]);
    applyWrites(sys, writes.splice(0));
    sys._prepareVehicleDefenseDerivedData();
    assert.deepEqual([sys.defense.fortitude.total, sys.defense.reflex.total], [20, 21]);
    assert.deepEqual(sys.defense.ref, {value: 18});
    assert.deepEqual(sys.defense.will, {value: 10});
    assert.equal(sys.defense.damageThreshold, undefined);
    const rows = Object.values(sys.defense).filter(d => d && typeof d === 'object' && d.defenseBlock && !d.skip);
    assert.deepEqual(rows.map(r => r.name).sort(), ['Fortitude', 'Reflex']);
}
// Template and schema: menu only with a key, declared ObjectField home,
// readers unchanged, health/shields menus untouched
assert.match(tpl, /\{\{#if def\.overrideKey\}\} numeric-override\{\{\/if\}\}/);
assert.match(tpl, /data-override-key="\{\{def\.overrideKey\}\}"/);
assert.doesNotMatch(tpl, /system\.defense\.\{\{toLowercase/);
assert.match(src('./swse/module/actor/data/commondata.mjs'), /overrides: new fields\.ObjectField/);
for (const k of ['this.overrides.fort ??', 'system.overrides.will ??', 'system.overrides.ref ??'])
    assert.ok(defs.includes(k), k);
assert.doesNotMatch(defs, /overrides\.(reff|flat|ff)\b/);
const health = src('./swse/templates/actor/parts/actor-health.hbs');
assert.match(health, /data-override-key="system\.health\.override"/);
assert.match(health, /data-override-key="system\.shields\.override"/);
console.log('lane-i-test PASS');
