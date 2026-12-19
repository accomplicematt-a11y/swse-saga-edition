// Lane AI v14test59: "Bonus Feats or Talents" mapping rebuilt on setting
// change, not only in the ready hook. Executes the ACTUAL
// rebuildAutoItemMapping and the ACTUAL setting onChange arrow from
// settings/core.mjs, with the actual getEntityKey and computeIfAbsent
// polyfill; only the Foundry global `game` is stubbed.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const core=src('./swse/module/settings/core.mjs');
const swse=src('./swse/module/swse.mjs');
const actor=src('./swse/module/actor/actor.mjs');
assert.equal(core.split('v14test59:').length-1,1);
// Pins: ready hook calls the shared parser (and no longer parses inline),
// the setting registration carries the onChange, consumer unchanged.
assert.ok(swse.includes('import {rebuildAutoItemMapping, registerSystemSettings} from "./settings/core.mjs";'));
const ready=swse.slice(swse.indexOf('Hooks.on("ready"'));
assert.ok(ready.includes('    rebuildAutoItemMapping();'));
assert.ok(!swse.includes('autoItemMapping = new Map()'));
const reg=core.slice(core.indexOf('game.settings.register("swse", "automaticItemsWhenItemIsAdded"'));
const regBlock=reg.slice(0,reg.indexOf('    });'));
assert.ok(regBlock.includes('onChange: value => rebuildAutoItemMapping(value)'));
assert.ok(!regBlock.includes('requiresReload'));
assert.ok(actor.includes(
  'const automaticItems = game.generated.autoItemMapping.has(getEntityKey(entity)) ? game.generated.autoItemMapping.get(getEntityKey(entity)) : [];'));
assert.ok(actor.includes('automaticItems.forEach(i => i.provided = true)'));
assert.ok(actor.includes('providedItems.push(...automaticItems)'));

const getEntityKey=new Function(
  actor.match(/export function getEntityKey\(entity\) \{[\s\S]*?\n\}/)[0]
    .replace('export ','')+'; return getEntityKey;')();
delete Map.prototype.computeIfAbsent;
new Function(swse.slice(swse.indexOf('if (!Map.prototype.computeIfAbsent) {'),
  swse.indexOf('\n}\n',swse.indexOf('if (!Map.prototype.computeIfAbsent) {'))+3))();

const fnText=core.slice(core.indexOf('export function rebuildAutoItemMapping'),
  core.indexOf('\n}\n\nexport function registerSystemSettings')+2).replace('export ','');
const onChangeText=regBlock.match(/onChange: (.+)\n/)[1];
function session(initial=''){
  let stored=initial;
  const game={generated:{},settings:{get:(ns,k)=>{
    assert.deepEqual([ns,k],['swse','automaticItemsWhenItemIsAdded']);
    return stored;}}};
  const rebuildAutoItemMapping=new Function('game','getEntityKey',
    fnText+'; return rebuildAutoItemMapping;')(game,getEntityKey);
  const onChange=new Function('rebuildAutoItemMapping','return ('+onChangeText+');')(rebuildAutoItemMapping);
  return {game,rebuildAutoItemMapping,onChange,
    store:v=>{stored=v;},
    lookup:(type,name)=>{const e={type,name};
      return (game.generated.autoItemMapping.has(getEntityKey(e))
        ? game.generated.autoItemMapping.get(getEntityKey(e)) : [])
        .map(i=>`${i.type}:${i.name}`);}};
}
const live='FEAT:Toughness>FEAT:Great Fortitude,FEAT:Toughness>FEAT:Iron Will';

// Pre-fix reproduction: ready hook builds from the then-empty setting; the
// registration had no onChange/requiresReload, so saving the live string
// in-session changed only the stored value and the consumer lookup for
// feat:Toughness stayed empty -- neither bonus could land without reload.
{ const s=session(''); s.rebuildAutoItemMapping(); // ready
  s.store(live); // saved in-session, nothing called (pre-fix)
  assert.deepEqual(s.lookup('feat','Toughness'),[]); }

// Post-fix, no reload: onChange rebuilds, both bonuses in configured order.
{ const s=session(''); s.rebuildAutoItemMapping();
  s.store(live); s.onChange(live);
  assert.deepEqual(s.lookup('feat','Toughness'),
    ['feat:Great Fortitude','feat:Iron Will']);
  // Clearing the setting empties the mapping; replacing does not accumulate.
  s.store(''); s.onChange('');
  assert.equal(s.game.generated.autoItemMapping.size,0);
  s.onChange('FEAT:Toughness>FEAT:Only One');
  assert.deepEqual(s.lookup('feat','Toughness'),['feat:Only One']);
  s.onChange('FEAT:Other>TALENT:Elsewhere');
  assert.deepEqual(s.lookup('feat','Toughness'),[]);
  assert.deepEqual(s.lookup('feat','Other'),['talent:Elsewhere']);
  // Single / distinct triggers (same name, other type) / whitespace.
  s.onChange('FEAT:Same Name>FEAT:A, TALENT:Same Name > TALENT:B ,FEAT:Other>FEAT:C');
  assert.deepEqual(s.lookup('feat','Same Name'),['feat:A']);
  assert.deepEqual(s.lookup('talent','Same Name'),['talent:B']);
  assert.deepEqual(s.lookup('feat','Other'),['feat:C']);
  // Disclosed, preserved: duplicates retained; malformed entry throws and
  // leaves the new partial mapping (entries before it) in place.
  s.onChange('FEAT:T>FEAT:A,FEAT:T>FEAT:A');
  assert.deepEqual(s.lookup('feat','T'),['feat:A','feat:A']);
  assert.throws(()=>s.onChange('FEAT:T>FEAT:A,FEAT:Broken'));
  assert.deepEqual(s.lookup('feat','T'),['feat:A']);
  // onChange called with no value falls back to the stored setting.
  s.store(live); s.onChange(undefined);
  assert.deepEqual(s.lookup('feat','Toughness'),
    ['feat:Great Fortitude','feat:Iron Will']); }

// Ready-hook initial build unchanged: default argument reads the stored
// setting, empty and non-empty alike; missing game.generated is safe.
{ const s=session(live); delete s.game.generated; s.rebuildAutoItemMapping();
  assert.deepEqual(s.lookup('feat','Toughness'),
    ['feat:Great Fortitude','feat:Iron Will']);
  const e=session(''); e.rebuildAutoItemMapping();
  assert.equal(e.game.generated.autoItemMapping.size,0); }
console.log('lane AI (bonus-item setting onChange) PASS');
