// Lane L v14test36: armor stripping +/- first use (unset stored value).
// Executes the ACTUAL .value-plus/.value-minus handler text from
// module/item/item-sheet.mjs, and the same text with the one-line fix
// reverted, so the pre-fix NaN is reproduced from shipped code, not a model.
import assert from 'node:assert'; import fs from 'node:fs';
const src = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const sheet = src('./swse/module/item/item-sheet.mjs');
const item = src('./swse/module/item/item.mjs');
const tpl = src('./swse/templates/item/item-sheet.hbs');

const FIX = "const current = Number(foundry.utils.getProperty(this.object, name)) || 0; // v14test36: unset stripping value is the displayed 0, not NaN";
const OLD = "const current = foundry.utils.getProperty(this.object, name);";
assert.equal(sheet.split(FIX).length - 1, 2, 'fix in exactly the two handlers');

const seg = (x, a, b) => { const i = x.indexOf(a), j = x.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return x.slice(i, j); };
const handlersSrc = x => seg(x, "html.find('.value-plus')", "\n        // Add general text box");

// Minimal Foundry/jQuery stand-ins only: dotted get/set, $(el).data(k).
const getProperty = (o, k) => k.split('.').reduce((a, p) => a?.[p], o);
const setProperty = (o, k, v) => { const ps = k.split('.'); let a = o;
  for (const p of ps.slice(0, -1)) a = a[p] ??= {}; a[ps.at(-1)] = v; return true; };
const foundry = { utils: { getProperty, setProperty } };
const $ = el => ({ data: k => el.dataset[k] });

function bind(code, object) {
  const handlers = {};
  const html = { find: sel => ({ click: fn => { handlers[sel] = fn; } }) };
  // Arrow handlers capture `this`; call the extracted block as the sheet.
  new Function('html', '$', 'foundry', code).call({ object }, html, $, foundry);
  assert.deepEqual(Object.keys(handlers).sort(), ['.value-minus', '.value-plus']);
  return handlers;
}
const NAME = 'system.stripping.reduceDefensiveMaterial.value';
function click(code, stored, which, bounds = {}) {
  const updates = [];
  const object = { system: { stripping: { reduceDefensiveMaterial:
      stored === undefined ? {} : { value: stored } } },
    safeUpdate(u) { updates.push(u); } };
  const h = bind(code, object);
  h[which]({ currentTarget: { name: NAME, dataset: bounds } });
  assert.equal(updates.length, 1);
  return getProperty(updates[0], NAME);
}
const fixed = handlersSrc(sheet);
const prefix = handlersSrc(sheet.split(FIX).join(OLD));

// Reproduction: fresh armor. createStripping leaves system.stripping[key]={}
// (derived/displayed 0), so the stored value the handler reads is undefined.
assert.ok(Number.isNaN(click(prefix, undefined, '.value-plus', { high: 3 })), 'pre-fix plus NaN');
assert.ok(Number.isNaN(click(prefix, undefined, '.value-minus', { low: 0 })), 'pre-fix minus NaN');
assert.ok(Number.isNaN(click(prefix, undefined, '.value-plus')), 'pre-fix unbounded NaN');
// Pre-fix controls that already worked (stored numbers), pinned:
assert.equal(click(prefix, 1, '.value-plus', { high: 3 }), 2);
assert.equal(click(prefix, 3, '.value-plus', { high: 3 }), 3);
assert.equal(click(prefix, 0, '.value-minus', { low: 0 }), 0);

// Fixed: first use behaves as the displayed 0, clamps intact.
assert.equal(click(fixed, undefined, '.value-plus', { high: 3 }), 1);
assert.equal(click(fixed, undefined, '.value-minus', { low: 0 }), 0);
assert.equal(click(fixed, undefined, '.value-plus'), 1);
assert.equal(click(fixed, undefined, '.value-minus'), -1); // no low bound: as before for stored 0
// Stored values unchanged, including clamps, 0, negatives, over-high.
for (const [v, w, b, want] of [
  [0,'.value-plus',{high:3},1],[1,'.value-plus',{high:3},2],[3,'.value-plus',{high:3},3],
  [5,'.value-plus',{high:3},3],[2,'.value-minus',{low:0},1],[0,'.value-minus',{low:0},0],
  [-2,'.value-plus',{high:3},-1],[-2,'.value-minus',{low:0},0],[2,'.value-plus',{},3],
]) assert.equal(click(fixed, v, w, b), want, `${v} ${w}`);
// Corrupt/legacy stored shapes no longer propagate NaN or string concat:
// pre-fix "2"+1 was "21" (clamped to high); now numeric 3->clamp, "1"->2.
assert.equal(click(prefix, '1', '.value-plus', { high: 3 }), 3, 'pre-fix string concat pin');
assert.equal(click(fixed, '1', '.value-plus', { high: 3 }), 2);
assert.equal(click(fixed, null, '.value-plus', { high: 3 }), 1);
assert.equal(click(fixed, NaN, '.value-plus', { high: 3 }), 1);
assert.equal(click(fixed, 'x', '.value-minus', { low: 0 }), 0);

// Wiring pins: the only value-plus/minus buttons in any template are the
// stripping number rows; both number strippings are armor, low 0; the
// displayed default is 0; book-facing readers/count untouched.
assert.equal(tpl.split('value-plus').length - 1, 1);
assert.equal(tpl.split('value-minus').length - 1, 1);
assert.match(tpl, /name="system\.stripping\.\{\{id\}\}\.value" data-low="\{\{stripping\.low\}\}"/);
assert.match(tpl, /name="system\.stripping\.\{\{id\}\}\.value" data-high="\{\{stripping\.high\}\}"/);
assert.match(item, /this\.system\.stripping\[key\] = this\.system\.stripping\[key\] \|\| \{\};/);
assert.match(item, /type === 'boolean' \? false : \(type === 'string' \? "" : 0\)/);
assert.equal(item.split('"number", 0,').length - 1, 2, 'two number strippings');
assert.match(item, /'reduceDefensiveMaterial'.*defensiveMaterial > 0, "number", 0, defensiveMaterial/);
assert.match(item, /'reduceJointProtection'.*jointProtection > 0, "number", 0, jointProtection/);
// Flagged, not bundled: upgradePoints still counts 1 per truthy stripping.
assert.match(item, /upgradePoints \+= stripped\.value \? 1 : 0;/);
assert.match(item, /toNumber\(this\.getStripping\("reduceDefensiveMaterial"\)\)/);
console.log('lane L (stripping first use) PASS');
