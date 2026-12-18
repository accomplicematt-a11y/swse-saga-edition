// Lane K v14test35: live Beast compendium button names the declared pack.
// Executes the actual viewCompendiumItemsByFilter and the actual
// SWSECompendiumBrowser constructor/do_filter/generateFilter/getCollection,
// stubbing only Foundry globals, jQuery data(), and pack objects built from
// the shipped system.json pack list. The pre-fix string is run through the
// same unchanged code to pin the reproduction. Rendering, pack contents,
// and the disposable Beast-tab click remain live-only.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, 'swse');
const src = p => fs.readFileSync(path.join(root, p), 'utf8');
const system = JSON.parse(src('system.json'));
const sheet = src('templates/actor/actor-sheet.hbs');
const directory = src('module/compendium/compendium-directory.mjs');
const browserSrc = src('module/compendium/compendium-browser.mjs');

// Shipped declaration: 47 packs, Beast Components is an Item pack whose
// collection is hyphenated, never the spaced label form.
assert.equal(system.packs.length, 47);
const beastMeta = system.packs.find(p => p.name === 'beast-components');
assert.deepEqual(
  {name: beastMeta.name, label: beastMeta.label, type: beastMeta.type},
  {name: 'beast-components', label: 'Beast Components', type: 'Item'});
assert.ok(!system.packs.some(p => p.name === 'beast components'));

// The live template's Beast button (actor-sheet.hbs is what character/npc
// sheets return; see static pins below) now carries that exact collection.
const beastButton = sheet.match(/data-action="compendium" data-type="Item" data-pack="([^"]+)"\s+title="Beast"/);
assert.ok(beastButton, 'Beast compendium button not found');
assert.equal(beastButton[1], 'swse.beast-components');
assert.ok(!sheet.includes('swse.beast components'));
// Reachability shape: tab is gated on actor.isBeast, button inside its tab.
assert.match(sheet, /\{\{#if actor\.isBeast\}\}<a class="item" data-tab="beast">Beast<\/a>\{\{\/if\}\}/);
assert.ok(sheet.indexOf('data-tab="beast">') < sheet.indexOf(beastButton[0]));

// Pack objects from the shipped list only.
let rendered = [];
const packs = system.packs.map(p => ({
  collection: `swse.${p.name}`,
  metadata: {name: p.name, label: p.label, package: 'swse'},
  documentClass: {documentName: p.type},
  render(force) { rendered.push([this.collection, force]); },
}));
let advanced = true;
const game = {
  settings: {get: (scope, key) => key === 'enableAdvancedCompendium' ? advanced : true},
  packs: {
    get: c => packs.find(p => p.collection === c),
    find: f => packs.find(f),
    filter: f => packs.filter(f),
    values: () => packs.values(),
  },
  i18n: {localize: s => s},
};
class Application { constructor() {} }
const foundry = {appv1: {api: {Application}}, utils: {}};
const Browser = new Function('foundry', 'game', 'window', 'getInheritableAttribute',
  browserSrc.replace(/^import[^\n]*\n/, '').replace('export const naturalSort', 'const naturalSort')
    .replace('export class SWSECompendiumBrowser', 'class SWSECompendiumBrowser')
  + '\nreturn SWSECompendiumBrowser;')(foundry, game, {innerHeight: 900}, () => false);

// Actual directory handler, with a spy standing in only for browser creation
// so its exact arguments can then be fed to the actual Browser above.
let browserArgs = [];
class BrowserSpy { constructor(a) { browserArgs.push(a); } _render() {} }
const seg = (x, a, b) => { const i = x.indexOf(a), j = b ? x.indexOf(b, i) : x.length; assert.ok(i >= 0 && j > i, a); return x.slice(i, j).trim(); };
const view = new Function('game', 'SWSECompendiumBrowser', '$',
  'class D {\n' + seg(directory, 'static viewCompendiumItemsByFilter(event){', '\n}')
  + '\n}\nreturn D.viewCompendiumItemsByFilter;')(
  game, BrowserSpy, el => ({data: k => el.dataset[k]}));
const click = pack => view.call({object: {uuid: 'Actor.beast'}},
  {currentTarget: {dataset: {type: 'Item', pack}}});
const makeBrowser = pack => {
  const b = new Browser({type: 'Item', pack, actorUuid: 'Actor.beast'});
  clearTimeout(b._filterTimeout); // constructor schedules _filterResults; filters are already built
  return b;
};
const packFilter = b => b.postFilters.find(f => f?.type === 'pack');

// Reproduction, pre-fix string through the unchanged actual code.
// Advanced (the setting default): space becomes underscore in the search
// string, generateFilter turns it back to a space, and no item whose pack
// is the real collection (compendium-browser _mapEntry: pack.collection)
// can match -- an empty browser. getCollection likewise finds nothing.
advanced = true; browserArgs = []; rendered = [];
click('swse.beast components');
assert.equal(browserArgs.length, 1);
assert.equal(browserArgs[0].pack, 'swse.beast components');
assert.equal(browserArgs[0].actorUuid, 'Actor.beast');
let b = makeBrowser(browserArgs[0].pack);
assert.equal(b.defaultString, '-pack:swse.beast_components');
assert.equal(packFilter(b).test({pack: 'swse.beast-components'}), false);
b.element = {find: () => [{value: b.defaultString}]};
assert.equal(b.getCollection(), undefined);
// Non-advanced: exact get fails, fallback metadata.name.includes(
// 'beast components') fails too, nothing renders, exact warning.
advanced = false; rendered = [];
const warns = []; const oldWarn = console.warn; console.warn = m => warns.push(m);
try { click('swse.beast components'); } finally { console.warn = oldWarn; }
assert.deepEqual(rendered, []);
assert.deepEqual(warns, ['could not find appropriate pack beast components']);

// Fixed template value, both paths.
advanced = true; browserArgs = [];
click(beastButton[1]);
assert.equal(browserArgs[0].pack, 'swse.beast-components');
b = makeBrowser(browserArgs[0].pack);
assert.equal(b.defaultString, '-pack:swse.beast-components');
assert.equal(packFilter(b).test({pack: 'swse.beast-components'}), true);
assert.equal(packFilter(b).test({pack: 'swse.armor'}), false);
assert.equal(packFilter(b).test({pack: 'world.beast-components'}), false);
// Pre-existing filter is an unanchored substring regex, pinned not changed:
assert.equal(packFilter(b).test({pack: 'swse.beast-components-extra'}), true);
b.element = {find: () => [{value: b.defaultString}]};
assert.equal(b.getCollection().collection, 'swse.beast-components');
advanced = false; rendered = [];
click(beastButton[1]);
assert.deepEqual(rendered, [['swse.beast-components', true]]);

// Controls: the other literal compendium buttons on the live sheet already
// named declared packs and still route exactly, advanced and plain.
for (const pack of ['swse.armor', 'swse.weapons', 'swse.equipment']) {
  assert.ok(sheet.includes(`data-pack="${pack}"`), pack);
  assert.ok(game.packs.get(pack), pack);
  const c = makeBrowser(pack);
  assert.equal(packFilter(c).test({pack}), true);
  assert.equal(packFilter(c).test({pack: 'swse.beast-components'}), false);
  rendered = []; click(pack);
  assert.deepEqual(rendered, [[pack, true]]);
}
// Every literal data-pack on the live sheet resolves to a declared pack.
for (const m of sheet.matchAll(/data-pack="(swse\.[^"]+)"/g)) {
  assert.ok(game.packs.get(m[1]), m[1]);
}

// Static pins: live sheet routing, click wiring, advanced default, the
// unreferenced duplicate and the excluded vehicle Cargo decision untouched.
const actorSheet = src('module/actor/actor-sheet.mjs');
assert.match(actorSheet, /type === 'character'\) \{\s+return `\$\{path\}\/actor-sheet\.hbs`/);
assert.match(actorSheet, /type === 'npc'\) \{\s+return `\$\{path\}\/actor-sheet\.hbs`/);
assert.ok(actorSheet.includes(`html.find('[data-action="compendium"]').click(SWSECompendiumDirectory.viewCompendiumItemsByFilter.bind(this))`));
assert.ok(!actorSheet.includes('character-sheet.hbs'));
assert.match(src('module/settings/core.mjs'), /"enableAdvancedCompendium", \{[\s\S]*?default: true/);
assert.match(src('module/actor/actor.mjs'), /get isBeast\(\) \{[\s\S]*?c\.name === "Beast"/);
// Dead duplicate still carries the old string; nothing references it, so it
// is disclosed in the notes rather than bundled into the shipped diff.
assert.ok(src('templates/actor/character-sheet.hbs').includes('swse.beast components'));
// Vehicle Cargo destination remains the flagged product decision.
assert.ok(src('templates/actor/vehicle-sheet.hbs').includes('compendiumPack="swse.items"'));
assert.ok(!game.packs.get('swse.items'));
console.log('lane-k beast compendium button PASS');
