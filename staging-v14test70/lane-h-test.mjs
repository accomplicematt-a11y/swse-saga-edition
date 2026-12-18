// Lane H v14test32: inaccurate Long targeted-card consistency.
// Executes the actual patched rangePenalty, getRangeModifierBlock,
// resolve, toTarget/toTargets, Attack.isMiss and the actual
// resolveAttackRange against the real config.mjs range grids,
// stubbing only Foundry globals / RollModifier.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = p => fs.readFileSync(path.join(here, p), 'utf8');
const atk = src('./swse/module/actor/attack/attack.mjs');
const util = src('./swse/module/common/util.mjs');
const seg = (x, a, b) => { const i = x.indexOf(a), j = x.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return x.slice(i, j).trim(); };

if (!String.prototype.titleCase) String.prototype.titleCase = function () {
    return this.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
};

// Real config grids; mode flips the actual homebrewRanges getter.
let mode;
globalThis.game = {settings: {get: () => mode}};
const {SWSE} = await import('./swse/module/common/config.mjs');

class RM { constructor() { this.choices = []; } static createOption() { return new RM(); }
    addChoice(c) { this.choices.push(c); } hasChoices() { return this.choices.length > 0; } }
class RMC { constructor(display, value, selected) { Object.assign(this, {display, value, selected}); } }
const isMiss = eval('(' + seg(atk, '    static isMiss(', '\n    get ammunition')
    .replace('static isMiss(attackRoll, defense, autohit, autoMiss)', 'function(attackRoll, defense, autohit, autoMiss)') + ')');
const Attack = {isMiss, TARGET_TYPES: {SINGLE_TARGET: 'SINGLE_TARGET'}};

const build = new Function('CONFIG', 'SWSE', 'RollModifier', 'RollModifierChoice', 'Attack', 'getInheritableAttribute', 'd20Result', 'ui', `
    ${seg(atk, 'export const outOfRange', '\n').replace('export ', '')}
    ${seg(util, 'export function resolveAttackRange', '\n\nexport function handleExclusiveSelect').replace('export ', '')}
    ${seg(atk, 'function toTarget(', '\n/**\n *\n * @param attack Attack')}
    const resolve = ${seg(atk, '    async resolve(changes = []) {', '\n    processDamage')
        .replace('async resolve(changes = [])', 'async function(changes = [])')};
    const rangePenalty = ${seg(atk, '    rangePenalty(distance) {', '\n    get meleeRange')
        .replace('rangePenalty(distance)', 'function(distance)')};
    const uiBlock = ${seg(atk, '    getRangeModifierBlock() {', '\n    get effectiveRange')
        .replace('getRangeModifierBlock()', 'function()')};
    return {rangePenalty, resolveAttackRange, uiBlock, toTarget, resolve};`);
const {rangePenalty, resolveAttackRange, uiBlock, toTarget, resolve} =
    build({SWSE}, SWSE, RM, RMC, Attack, () => [], () => 12, {notifications: {warn() {}}});

const inacc = {range: 'Pistols', effectiveRange: 'Pistols', isAccurate: false, isInaccurate: true,
    defaultRange: 'out of range', rangeDamageModifiers: [], rangeAttackModifiers: []};
const plain = {...inacc, isInaccurate: false, defaultRange: 'long'};

// The bug (test31): inaccurate 61/70/80 all returned {penalty:-10,
// range:'Long'}, identical to a plain pistol, and toTarget read Hit.
assert.deepEqual(rangePenalty.call(inacc, 20), {penalty: 0, range: 'Point-blank'});
assert.deepEqual(rangePenalty.call(inacc, 40), {penalty: -2, range: 'Short'});
assert.deepEqual(rangePenalty.call(inacc, 60), {penalty: -5, range: 'Medium'});
for (const d of [61, 70, 80, 81]) assert.deepEqual(rangePenalty.call(inacc, d), {penalty: 0, range: 'Out Of Range'}, `inaccurate ${d}`);
// Plain / melee / no-isInaccurate-property (lane-b shapes) unchanged
assert.deepEqual(rangePenalty.call(plain, 61), {penalty: -10, range: 'Long'});
assert.deepEqual(rangePenalty.call(plain, 80), {penalty: -10, range: 'Long'});
assert.deepEqual(rangePenalty.call({range: 'Pistols'}, 80), {penalty: -10, range: 'Long'});
assert.deepEqual(rangePenalty.call({range: 'Melee Weapons', isInaccurate: true}, 1), {penalty: 0, range: 'Melee'});
assert.deepEqual(rangePenalty.call({range: 'Melee Weapons'}, 5), {penalty: 0, range: 'Out Of Range'});
// Thrown inaccurate
const thrown = {range: 'Thrown Weapons', isInaccurate: true};
assert.equal(rangePenalty.call(thrown, 10).range, 'Medium');
for (const d of [11, 12, 13]) assert.equal(rangePenalty.call(thrown, d).range, 'Out Of Range', `thrown ${d}`);
// v14test63: accurate Short, no penalty, label kept in both resolvers (lane AM)
assert.deepEqual(rangePenalty.call({range: 'Pistols', isAccurate: true, isInaccurate: false}, 30), {penalty: 0, range: 'Short'});
assert.equal(resolveAttackRange('Pistols', 30, true, false), 'short');
// Both accurate and inaccurate: Long still out, Short unchanged
const both = {range: 'Pistols', isAccurate: true, isInaccurate: true};
assert.equal(rangePenalty.call(both, 70).range, 'Out Of Range');
assert.equal(rangePenalty.call(both, 30).range, 'Short');

// Consistency: every in-grid distance, inaccurate card resolver now
// agrees with resolveAttackRange (modulo title-case); UI omits Long.
for (const [grid, max] of [['Pistols', 80], ['Rifles', 300], ['Thrown Weapons', 12], ['Heavy Weapons', 500]]) {
    for (let d = 0; d <= max; d++) {
        assert.equal(rangePenalty.call({range: grid, isInaccurate: true}, d).range.toLowerCase(),
            resolveAttackRange(grid, d, false, true), `${grid} ${d}`);
    }
}
assert.deepEqual(uiBlock.call(inacc)[0].choices.map(c => c.display.split(',')[0]),
    ['Point-blank', 'Short', 'Medium']);
assert.ok(uiBlock.call(plain)[0].choices.some(c => c.display.startsWith('Long')));

// Half-range setting through the real config getter
mode = 'halfRange';
assert.deepEqual(rangePenalty.call(inacc, 30), {penalty: -5, range: 'Medium'});
for (const d of [31, 40]) assert.equal(rangePenalty.call(inacc, d).range, 'Out Of Range', `half ${d}`);
assert.equal(rangePenalty.call(plain, 40).range, 'Long');
mode = undefined;

// Through actual resolve()/toTarget: heading and result agree.
const actor = (name = 'T', ref = 10) => ({name, uuid: 'Actor.' + name, system: {defense: {reflex: {total: ref}}}});
const mk = (targets, {total = 20, critical = false, area = false, weapon = inacc} = {}) => {
    const A = {kind: 'attack', total, async roll() {}}, D = {kind: 'damage', total: 3, async roll() {}};
    return {...weapon,
        ammunitionShortfall: () => null, async targetedActors() { return targets; },
        attackRoll: A, damageRoll: D, isAutomaticMiss: () => false,
        isCritical: (v, auto) => critical,
        targetType: {criticalHitEnabled: true, type: area ? 'AREA' : 'SINGLE_TARGET'},
        processDamage: (c, d) => d, makeVariantRoll: r => r, type: 'Energy', notes: [], actor: {},
        async getDistanceModifier(a, location) { return rangePenalty.call(this, location.distance); },
        async reduceAmmunition() { this.ammoReduced = (this.ammoReduced ?? 0) + 1; }};
};
let self = mk([{actors: [actor()], location: {distance: 70}}]);
let r = await resolve.call(self);
assert.equal(r.rangeBreakdown[0].range, 'Out Of Range');
assert.equal(r.rangeBreakdown[0].targets[0].result, 'Out of Range'); // test31: Long / Hit
assert.equal(self.ammoReduced, 1); // ammo still consumed, as test27 OOR
// Critical / auto-hit and area cannot resurrect it
r = await resolve.call(mk([{actors: [actor()], location: {distance: 70}}], {critical: true}));
assert.equal(r.rangeBreakdown[0].targets[0].result, 'Out of Range');
r = await resolve.call(mk([{actors: [actor()], location: {distance: 70}}], {area: true, total: 12}));
assert.equal(r.rangeBreakdown[0].targets[0].result, 'Out of Range');
// Mixed Medium + Long; plain weapon at same distances still Long Hit
r = await resolve.call(mk([
    {actors: [actor('Near')], location: {distance: 50}},
    {actors: [actor('Far')], location: {distance: 70}}]));
assert.deepEqual(r.rangeBreakdown.map(b => [b.range, b.targets.map(x => x.result)]),
    [['Medium', ['Hit']], ['Out Of Range', ['Out of Range']]]);
r = await resolve.call(mk([{actors: [actor()], location: {distance: 70}}], {weapon: plain}));
assert.deepEqual([r.rangeBreakdown[0].range, r.rangeBreakdown[0].targets[0].result], ['Long', 'Hit']);
// Untargeted unchanged
r = await resolve.call(mk([]));
assert.equal(r.rangeBreakdown[0].range, 'Untargeted');
assert.deepEqual(r.rangeBreakdown[0].targets, []);
// toTarget direct pin
assert.equal(toTarget(actor(), {total: 20}, false, false, false, false, {total: 3}, {notes: [], type: 'Energy'}, 'Out Of Range').result, 'Out of Range');

// Static pins: reachability and the single guard, no dialog/util change
assert.match(atk, /if \(rangeDescription === 'long' && this\.isInaccurate\)/);
assert.match(atk, /return this\.rangePenalty\(distance\)/);
assert.match(atk, /inaccurate\\b\/i/); // v14test63 special-change flag, lane AM
assert.match(util, /if \(resolvedRange === 'long' && inaccurate\)/);

console.log('lane-h-test PASS');
