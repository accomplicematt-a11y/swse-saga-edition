// Lane B v14test27: out-of-range target-result consistency + stale chat
// label assessment. Executes the actual patched attack.mjs code
// (rangePenalty, resolve, toTarget/toTargets, Attack.isMiss) and the
// actual swse.mjs applyAttack, stubbing only Foundry globals.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = p => fs.readFileSync(path.join(here, p), 'utf8');
const atk = src('./swse/module/actor/attack/attack.mjs');
const seg = (x, a, b) => { const i = x.indexOf(a), j = x.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return x.slice(i, j).trim(); };

// Foundry core String#titleCase stand-in (live card read "Out Of Range").
if (!String.prototype.titleCase) String.prototype.titleCase = function () {
    return this.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
};

// Actual Attack.isMiss
const isMiss = eval('(' + seg(atk, '    static isMiss(', '\n    get ammunition')
    .replace('static isMiss(attackRoll, defense, autohit, autoMiss)', 'function(attackRoll, defense, autohit, autoMiss)') + ')');
const Attack = {isMiss, TARGET_TYPES: {SINGLE_TARGET: 'SINGLE_TARGET'}};

// Actual range grids/penalties shape from config.mjs (melee + a ranged grid)
const Combat = {
    range: {
        'Melee Weapons': {melee: {string: '0-1 squares', low: 0, high: 1}},
        'Pistols': {'point-blank': {low: 0, high: 20}, short: {low: 21, high: 40}, medium: {low: 41, high: 60}, long: {low: 61, high: 80}}
    },
    rangePenalty: {'point-blank': 0, short: -2, medium: -5, long: -10}
};
assert.match(src('./swse/module/common/config.mjs'), /"Melee Weapons":\s+\{"melee": \{"string": "0-1 squares", "low":0,"high":1\}\}/);

const build = new Function('Attack', 'getInheritableAttribute', 'd20Result', 'ui', 'CONFIG', 'SWSE', `
    ${seg(atk, 'export const outOfRange', '\n').replace('export ', '')}
    ${seg(atk, 'function toTarget(', '\n/**\n *\n * @param attack Attack')}
    const resolve = ${seg(atk, '    async resolve(changes = []) {', '\n    processDamage')
        .replace('async resolve(changes = [])', 'async function(changes = [])')};
    const rangePenalty = ${seg(atk, '    rangePenalty(distance) {', '\n    get meleeRange')
        .replace('rangePenalty(distance)', 'function(distance)')};
    return {toTarget, toTargets, resolve, rangePenalty, outOfRange};
`);
const {toTarget, resolve, rangePenalty, outOfRange} = build(
    Attack, () => [], () => 12, {notifications: {warn() {}}}, {SWSE: {Combat}}, {Combat});
assert.equal(outOfRange, 'out of range');

// --- Existing determination, unchanged: actual rangePenalty ---
const melee = {range: 'Melee Weapons'}, pistol = {range: 'Pistols'};
assert.deepEqual(rangePenalty.call(melee, 1), {penalty: 0, range: 'Melee'});
assert.deepEqual(rangePenalty.call(melee, 5), {penalty: 0, range: 'Out Of Range'}); // live heading
assert.deepEqual(rangePenalty.call(pistol, 80), {penalty: -10, range: 'Long'});
assert.equal(rangePenalty.call(pistol, 81).range, 'Out Of Range');

// --- toTarget: live shape and precedence ---
const actor = (name = 'Tall', ref = 16) => ({name, uuid: 'Actor.' + name, system: {defense: {reflex: {total: ref}}}});
const atkObj = {notes: [], type: 'Bludgeoning'};
const t = (range, {total = 20, dmg = 2, autoMiss = false, autoHit = false, critical = false, area = false, ref = 16} = {}) =>
    toTarget(actor('Tall', ref), {total}, autoMiss, autoHit, critical, area, {total: dmg}, atkObj, range);

// Live: far 1x3, Ref 16, attack 20, damage 2, heading "Out Of Range"
let r = t('Out Of Range');
assert.equal(r.result, 'Out of Range'); assert.equal(r.highlight, 'miss');
assert.equal(r.defense, 16); assert.equal(r.adjustedAttackRoll, 20); assert.equal(r.damage, 2);
// However high / however flagged, out of range is never a hit result
assert.equal(t('Out Of Range', {critical: true, autoHit: true}).result, 'Out of Range');
assert.equal(t('Out Of Range', {autoHit: true}).result, 'Out of Range');
assert.equal(t('Out Of Range', {area: true, total: 12}).result, 'Out of Range'); // not Half Damage
assert.equal(t('Out Of Range', {autoMiss: true, total: 3}).result, 'Out of Range');
assert.equal(t('out of range').result, 'Out of Range'); // raw constant too

// In range: every prior result preserved
assert.deepEqual([t('Melee').result, t('Melee').highlight], ['Hit', 'hit']);
assert.equal(t('Melee', {total: 16}).result, 'Hit');            // equality still hits
assert.deepEqual([t('Melee', {total: 15}).result, t('Melee', {total: 15}).highlight], ['Miss', 'miss']);
assert.equal(t('Short', {critical: true, autoHit: true}).result, 'Critical Hit!');
assert.equal(t('Long', {autoHit: true, total: 5}).result, 'Hit');
assert.equal(t('Melee', {autoMiss: true, total: 30}).result, 'Automatic Miss');
assert.equal(t('Point-blank', {area: true, total: 12}).result, 'Half Damage');
assert.equal(t('Point-blank', {area: true, total: 9}).result, 'Miss');
assert.equal(t('Point-blank', {area: true, total: 20}).result, 'Hit');
assert.equal(t(undefined).result, 'Hit');                        // no range: legacy behaviour

// --- Actual resolve(): range threaded through, mixed targets, untargeted ---
const mk = (targets, {total = 20, dmg = 2} = {}) => {
    const A = {kind: 'attack', total, async roll() {}}, D = {kind: 'damage', total: dmg, async roll() {}};
    return {
        ammunitionShortfall: () => null, async targetedActors() { return targets; },
        attackRoll: A, damageRoll: D, isAutomaticMiss: () => false, isCritical: () => false,
        targetType: {criticalHitEnabled: true, type: 'SINGLE_TARGET'}, processDamage: (c, d) => d,
        makeVariantRoll: r2 => r2, type: 'Bludgeoning', notes: [], actor: {},
        async getDistanceModifier(a, location) { return {penalty: 0, range: location.range}; },
        async reduceAmmunition() {}
    };
};
// Live shape through resolve
r = await resolve.call(mk([{actors: [actor()], location: {range: 'Out Of Range'}}]));
assert.equal(r.rangeBreakdown[0].range, 'Out Of Range');
assert.equal(r.rangeBreakdown[0].targets[0].result, 'Out of Range');
assert.equal(r.rangeBreakdown[0].attack.total, 20); assert.equal(r.rangeBreakdown[0].damage.total, 2);
// Mixed: in-range target still Hit, far one Out of Range; second far target
// at the already-seen range keeps the damage roll (test23 regression)
r = await resolve.call(mk([
    {actors: [actor('Near')], location: {range: 'Melee'}},
    {actors: [actor('Far')], location: {range: 'Out Of Range'}},
    {actors: [actor('Farther')], location: {range: 'Out Of Range'}}
]));
assert.deepEqual(r.rangeBreakdown.map(b => [b.range, b.targets.map(x => x.result)]),
    [['Melee', ['Hit']], ['Out Of Range', ['Out of Range', 'Out of Range']]]);
const summaries = JSON.parse(r.attackSummaries);
assert.deepEqual(summaries.map(s => s.result), ['Hit', 'Out of Range', 'Out of Range']);
assert.ok(summaries.every(s => s.damage === 2)); // rolled damage carried, as for a Miss
// Untargeted unchanged: rolls shown, no summaries invented
r = await resolve.call(mk([]));
assert.equal(r.rangeBreakdown[0].range, 'Untargeted');
assert.deepEqual(r.rangeBreakdown[0].targets, []); assert.equal(r.attackSummaries, '[]');
assert.equal(r.rangeBreakdown[0].attack.total, 20); assert.equal(r.rangeBreakdown[0].damage.total, 2);

// --- Actual applyAttack: buttons are the existing manual override ---
// It never checked Hit/Miss/Automatic Miss, and nothing applies damage
// without an explicit button click, so an Out of Range summary behaves
// exactly like a Miss summary rather than being newly blocked.
const swse = src('./swse/module/swse.mjs');
const applied = [];
const mkActor = name => ({name, uuid: 'Actor.' + name,
    async applyDamage(d) { applied.push([name, 'damage', d]); },
    async applyHealing(d) { applied.push([name, 'heal', d]); }});
const applyAttack = new Function('$', 'game', 'canvas',
    seg(swse, 'const applyAttack = async (event) => {', "\nHooks.on('renderChatMessageHTML'") + '\nreturn applyAttack;')(
    el => ({data: k => el[k]}),
    {actors: [mkActor('Missed'), mkActor('Far'), mkActor('Area')]},
    {tokens: {placeables: []}});
const click = (type, attackSummary) => applyAttack({currentTarget: {type, attackSummary}});
await click('damage', [
    {uuid: 'Actor.Missed', result: 'Miss', damage: 2, damageType: 'Bludgeoning'},
    {uuid: 'Actor.Far', result: 'Out of Range', damage: 2, damageType: 'Bludgeoning'},
    {uuid: 'Actor.Area', result: 'Half Damage', damage: 8, damageType: 'Energy'}
]);
assert.deepEqual(applied.map(a => [a[0], a[2].damage, a[2].halfDamage]),
    [['Missed', 2, false], ['Far', 2, false], ['Area', 8, true]]); // OOR == Miss; area half kept
applied.length = 0;
await click('heal', [{uuid: 'Actor.Far', result: 'Out of Range', damage: 2}]);
assert.deepEqual(applied, [['Far', 'heal', {heal: 2}]]); // GM override not removed

// --- Stale chat label: no system-owned @UUID generation exists ---
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e =>
    e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const systemFiles = [...walk(path.join(here, 'swse/module')), ...walk(path.join(here, 'swse/templates'))]
    .filter(f => /\.(mjs|js|hbs)$/.test(f));
assert.ok(systemFiles.length > 100);
for (const f of systemFiles) {
    assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /@UUID|UUID\[|enrichHTML|contentLink|toAnchor/, f);
}
// The system's own actor-less share posts the description with the item
// name as flavor only -- no link, explicit label, or enriched HTML.
const share = seg(src('./swse/module/item/item-sheet.mjs'), '    _onToChat(event) {', '\n    /** @override */');
assert.match(share, /let content = item\.description \|\| item\.system\?\.description/);
assert.match(share, /toChat\(content, this\.object\.parent, item\.name\)/);

console.log('lane-b-test PASS');
