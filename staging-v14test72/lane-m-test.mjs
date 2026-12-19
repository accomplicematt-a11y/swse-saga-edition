// Lane M v14test37: sheet-created items carry defaults under system:.
// Executes the ACTUAL _onCreateNewItem/_onQuickCreate handler text, the
// ACTUAL getDefaultDataByType and getCleanListFromCSV, and the same
// handlers with the fix reverted, so the legacy data: payload is
// reproduced from shipped code, not a model.
import assert from 'node:assert'; import fs from 'node:fs';
const src = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const sheet = src('./swse/module/actor/actor-sheet.mjs');
const defaults = src('./swse/module/common/classDefaults.mjs');
const util = src('./swse/module/common/util.mjs');
const schema = src('./swse/module/item/data/itemdata.mjs');
const live = src('./swse/templates/actor/actor-sheet.hbs');
const itemSheet = src('./swse/templates/item/item-sheet.hbs');

const seg = (x, a, b) => { const i = x.indexOf(a), j = x.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return x.slice(i, j); };
const getDefaultDataByType = eval('(' + seg(defaults, 'export function getDefaultDataByType(itemType) {', '\n}')
  .replace('export function getDefaultDataByType(itemType)', 'function(itemType)') + '\n})');
const getCleanListFromCSV = eval('(' + seg(util, 'export function getCleanListFromCSV(name) {', '\n}\n')
  .replace('export function getCleanListFromCSV(name)', 'function(name)') + '\n})');

// jQuery stand-in only: $(el).data(k) and $(el)[0].
const $ = el => ({ data: k => el.dataset[k], 0: el });
function handlers(code) {
  const make = (a, b, name) => new Function('$', 'getDefaultDataByType', 'getCleanListFromCSV',
    'return (' + seg(code, a, b).replace(name + '(event)', 'function(event)').trim() + ')')($, getDefaultDataByType, getCleanListFromCSV);
  return {
    create: make('    _onCreateNewItem(event) {', '\n    _onQuickCreate(event) {', '_onCreateNewItem'),
    quick: make('    _onQuickCreate(event) {', '\n    _onCredit(event) {', '_onQuickCreate'),
  };
}
function run(code, which, type, value = '', key = 'Enter') {
  const calls = [];
  const sheetObj = { actor: { createEmbeddedDocuments: (t, docs) => calls.push([t, docs]) } };
  handlers(code)[which].call(sheetObj, { code: key, stopPropagation() {},
    currentTarget: { dataset: { 'action-type': type }, value } });
  return calls;
}
const fixed = sheet;
const prefix = sheet
  .replace('system: getDefaultDataByType(itemType) // v14test37: v14 documents store system, not legacy data',
           'data: getDefaultDataByType(itemType)')
  .replace('system: defaultDataByType // v14test37: v14 documents store system, not legacy data',
           'data: defaultDataByType');
assert.notEqual(prefix, fixed);
assert.equal(sheet.split('v14test37: v14 documents store system').length - 1, 2, 'fix in exactly the two handlers');

const lang = getDefaultDataByType('language');
assert.equal(Object.keys(lang.attributes).length, 8);
assert.deepEqual(Object.values(lang.attributes).map(a => [a.key, a.value]), [
  ['readable', true], ['writable', true], ['spoken', true], ['characterReads', true],
  ['characterWrites', true], ['characterSpeaks', true],
  ['silentCommunication', false], ['visualCommunication', false]]);
for (const t of ['equipment', 'forcePower', 'affiliation', 'talent', 'weapon'])
  assert.deepEqual(getDefaultDataByType(t), {}, t);

// Reproduction: the live Languages quick-create sent the eight defaults
// under a top-level legacy data: key, with no system at all.
let calls = run(prefix, 'quick', 'language', 'Test37 Tongue');
assert.equal(calls[0][0], 'Item');
assert.equal(calls[0][1][0].name, 'Test37 Tongue');
assert.deepEqual(calls[0][1][0].data, lang);
assert.equal('system' in calls[0][1][0], false, 'pre-fix: no system');
calls = run(prefix, 'create', 'language');
assert.deepEqual(calls[0][1][0].data, lang);
assert.equal('system' in calls[0][1][0], false);

// Fixed: same defaults, same names/types, under the declared system.
calls = run(fixed, 'quick', 'language', 'Test37 Tongue, Second Tongue');
assert.deepEqual(calls[0][1].map(d => d.name), ['Test37 Tongue', 'Second Tongue']);
for (const d of calls[0][1]) {
  assert.equal(d.type, 'language'); assert.deepEqual(d.system, lang);
  assert.equal('data' in d, false);
}
calls = run(fixed, 'quick', 'language', 'Pad Tongue', 'NumpadEnter');
assert.deepEqual(calls[0][1][0].system, lang);
assert.deepEqual(run(fixed, 'quick', 'language', 'Nope', 'KeyA'), [], 'non-Enter still ignored');
calls = run(fixed, 'create', 'language');
assert.equal(calls[0][1][0].name, 'New language');
assert.deepEqual(calls[0][1][0].system, lang);

// Controls: every other live create/quick type had {} defaults and still
// does, now explicitly as an empty system (schema initials apply).
for (const t of ['equipment', 'forcePower', 'affiliation']) {
  assert.deepEqual(run(fixed, 'quick', t, 'X')[0][1][0], { name: 'X', type: t, system: {} });
  assert.deepEqual(run(fixed, 'create', t)[0][1][0], { name: `New ${t}`, type: t, system: {} });
}

// Wiring/schema pins: languages quick-create on the live character/npc
// sheet; attributes is a declared system field; the system's other item
// creators already use system:; the Changes tab reads system.changes, so
// these attribute defaults are stored data, not promised change rows.
assert.match(live, /container="languages"[^}]*quickCreate='language'/);
assert.match(schema, /attributes: new fields\.ObjectField\(\{initial: \{\}\}\)/);
assert.match(sheet, /system: data\n/); // _onItemCreate
assert.match(src('./swse/module/actor/actor.mjs'), /type: "trait", system:\{changes: \[change\]\}/);
assert.match(itemSheet, /changepath='system\.changes'/);
assert.match(sheet, /html\.find\('\[data-action="create"\]'\)\.click\(this\._onCreateNewItem\.bind\(this\)\)/);
assert.match(sheet, /html\.find\('\[data-action="quickCreate"\]'\)\.on\("keyup", this\._onQuickCreate\.bind\(this\)\)/);
console.log('lane M (created-item system defaults) PASS');
