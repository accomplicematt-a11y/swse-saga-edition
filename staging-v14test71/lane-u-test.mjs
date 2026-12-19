// Lane U v14test45: "Bonus Feats or Talents" automatic-item mapping.
// Executes the ACTUAL parsing block extracted from rebuildAutoItemMapping
// in settings/core.mjs (moved there unchanged in v14test59),
// with the actual getEntityKey from actor.mjs and the actual
// Map.prototype.computeIfAbsent polyfill from swse.mjs; only game stubbed.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const swse=src('./swse/module/swse.mjs');
const actor=src('./swse/module/actor/actor.mjs');

// Reachability pins: world setting, and the addItem consumer that spreads
// the trigger's whole list into providedItems.
const settings=src('./swse/module/settings/core.mjs');
assert.equal(settings.split('v14test45:').length-1,1);
assert.ok(settings.includes('game.settings.register("swse", "automaticItemsWhenItemIsAdded"'));
assert.ok(settings.includes('name: "Bonus Feats or Talents"'));
assert.ok(actor.includes(
  'const automaticItems = game.generated.autoItemMapping.has(getEntityKey(entity)) ? game.generated.autoItemMapping.get(getEntityKey(entity)) : [];'));
assert.ok(actor.includes('providedItems.push(...automaticItems)'));

// Actual getEntityKey and computeIfAbsent polyfill.
const getEntityKey=new Function(
  actor.match(/export function getEntityKey\(entity\) \{[\s\S]*?\n\}/)[0]
    .replace('export ','')+'; return getEntityKey;')();
delete Map.prototype.computeIfAbsent;
new Function(swse.slice(swse.indexOf('if (!Map.prototype.computeIfAbsent) {'),
  swse.indexOf('\n}\n',swse.indexOf('if (!Map.prototype.computeIfAbsent) {'))+3))();
assert.equal(typeof Map.prototype.computeIfAbsent,'function');

// Actual parsing block: mapping creation through the setting if-block.
let block='const automaticItemsWhenItemIsAdded = game.settings.get("swse", "automaticItemsWhenItemIsAdded");\n'
  +settings.slice(settings.indexOf('    game.generated.autoItemMapping = new Map();'),
  settings.indexOf('\n}\n\nexport function registerSystemSettings'));
assert.ok(block.includes('automaticItemsWhenItemIsAdded.split(",")'));

function parse(setting,{fixed=true}={}){
  let b=block;
  if(!fixed){
    b=b.replace(/ {12}\/\/ v14test45:[\s\S]*?\.push\(bonusItem\)\n/,
      '            game.generated.autoItemMapping.computeIfAbsent(getEntityKey(triggerItem), () => [bonusItem])\n');
    assert.ok(!b.includes('v14test45'));
  }
  const game={generated:{},settings:{get:(ns,k)=>{
    assert.deepEqual([ns,k],['swse','automaticItemsWhenItemIsAdded']);
    return setting;}}};
  new Function('game','getEntityKey',b)(game,getEntityKey);
  return game.generated.autoItemMapping;
}
const names=(m,key)=>(m.get(key)||[]).map(i=>`${i.type}:${i.name}`);

// Reproduction, fix reverted: second and third bonus items for one trigger
// are silently dropped; only the first survives.
const two='FEAT:Trigger Feat>FEAT:Bonus One,FEAT:Trigger Feat>FEAT:Bonus Two';
assert.deepEqual(names(parse(two,{fixed:false}),'feat:Trigger Feat'),
  ['feat:Bonus One']);

// Fixed: every configured bonus item is kept, in configured order.
assert.deepEqual(names(parse(two),'feat:Trigger Feat'),
  ['feat:Bonus One','feat:Bonus Two']);
assert.deepEqual(names(parse(two+',FEAT:Trigger Feat>TALENT:Bonus Three'),
  'feat:Trigger Feat'),
  ['feat:Bonus One','feat:Bonus Two','talent:Bonus Three']);

// Controls identical before and after: single entry, distinct triggers
// (including same name under another type), whitespace trimming around
// entries/tokens, type lowercasing, empty/unset setting.
for(const fixed of [false,true]){
  let m=parse('FEAT:Trigger Feat>FEAT:Bonus One',{fixed});
  assert.deepEqual([...m.keys()],['feat:Trigger Feat']);
  assert.deepEqual(names(m,'feat:Trigger Feat'),['feat:Bonus One']);
  m=parse('FEAT:Same Name>FEAT:A, TALENT:Same Name > TALENT:B ,FEAT:Other>FEAT:C',{fixed});
  assert.deepEqual(names(m,'feat:Same Name'),['feat:A']);
  assert.deepEqual(names(m,'talent:Same Name'),['talent:B']);
  assert.deepEqual(names(m,'feat:Other'),['feat:C']);
  assert.equal(m.size,3);
  assert.equal(parse('',{fixed}).size,0);
  assert.equal(parse(undefined,{fixed}).size,0);
}
// Consumer shape: the list spreads whole, so both bonus items reach
// providedItems (the pinned actor.mjs lines above do exactly this).
const provided=[]; provided.push(...parse(two).get('feat:Trigger Feat'));
assert.deepEqual(provided.map(i=>i.name),['Bonus One','Bonus Two']);
// Disclosed, unchanged: exact duplicate entries are now both retained as
// configured (downstream duplicate handling unproved), and a malformed
// entry with no ">" still throws.
assert.deepEqual(names(parse('FEAT:T>FEAT:A,FEAT:T>FEAT:A'),'feat:T'),
  ['feat:A','feat:A']);
assert.throws(()=>parse('FEAT:T'));
console.log('lane U (bonus items per trigger) PASS');
