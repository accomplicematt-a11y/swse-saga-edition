// Lane z (v14test50): MIN reducer was always undefined for positive
// values (MAX for all-negative), so the armor Reduce Joint Protection
// stripping row could never appear. Both reducers seeded reduce() with
// undefined, and getValueSize(undefined)=toNumber(undefined)=0, so the
// seed competed as a real 0. Executes the actual util.mjs reducer block
// (unique, toBoolean/toNumber, resolveValueArray/resolveExpression,
// changeTypeOf through reduceArray) exactly as offline-tests does; no
// stubs in the tested paths. Limits: no Foundry runtime, getInheritable-
// Attribute/createStripping/template are pinned by source, not executed;
// pack armor values are not decoded (key presence only, in the notes).
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const util=src('./swse/module/common/util.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
const code=[
  seg(util,'export function unique','\nexport function notEmpty'),
  seg(util,'export function toBoolean','\nexport function resolveAttackRange'),
  seg(util,'export function resolveValueArray','\nexport function getVariableFromActorData'),
  seg(util,'export function changeTypeOf','\nexport function getEntityFromCompendiums')
].join('\n').replaceAll('export function','function');
const GUARD='if (a === undefined) return b;';
assert.equal((code.match(/if \(a === undefined\) return b;/g)||[]).length,2);
function build(prefix=false){
  let c=code;
  if(prefix){ c=c.replaceAll(GUARD,''); assert.ok(!c.includes(GUARD)); }
  return eval('(()=>{'+c+';return {reduceArray};})()').reduceArray;
}
const fixed=build(), prefix=build(true);
const v=(...a)=>a.map(value=>({value}));
const MIN=(f,...a)=>f('MIN',v(...a)), MAX=(f,...a)=>f('MAX',v(...a));

// Reproduction (fix reverted): seed undefined sizes as 0.
assert.equal(MIN(prefix,3),undefined);
assert.equal(MIN(prefix,3,1),undefined);
assert.equal(MIN(prefix,'3'),undefined); // string change value too
assert.equal(MIN(prefix),undefined);
assert.equal(MIN(prefix,0),0);
assert.equal(MIN(prefix,-2),-2);
assert.equal(MAX(prefix,3),3);
assert.equal(MAX(prefix,-2),undefined);
assert.equal(MAX(prefix,-2,-5),undefined);
assert.equal(MAX(prefix),undefined);
// The joint-protection gate itself: positive maxDex was never enabled.
assert.equal(MIN(prefix,3)>0,false);

// Fixed.
assert.equal(MIN(fixed,3),3);
assert.equal(MIN(fixed,3,1),1);
assert.equal(MIN(fixed,1,3),1);
assert.equal(MIN(fixed,'3'),3);
assert.equal(MIN(fixed,0),0);
assert.equal(MIN(fixed,-2),-2);
assert.equal(MIN(fixed),undefined); // empty stays undefined
assert.equal(MIN(fixed,3)>0,true); // row now enabled, high=3
assert.equal(MAX(fixed,-2,-5),-2);
assert.equal(MAX(fixed,-5,-2),-2);
assert.equal(MAX(fixed,3),3);
assert.equal(MAX(fixed,0),0);
assert.equal(MAX(fixed),undefined);
// Already-correct shapes identical before/after.
for(const a of [[3],[3,5],[0],[0,4],['1d6','1d4']])
  assert.equal(MAX(fixed,...a),MAX(prefix,...a),'MAX '+a);
for(const a of [[0],[-2],[-2,-5],[0,-1]])
  assert.equal(MIN(fixed,...a),MIN(prefix,...a),'MIN '+a);

// Dice via getValueSize (count x faces).
assert.equal(MIN(fixed,'1d6','1d4'),'1d4');
assert.equal(MAX(fixed,'1d6','1d4'),'1d6');
assert.equal(MIN(prefix,'1d6','1d4'),undefined);
assert.equal(MAX(fixed,'2d6','1d8'),'2d6');
// Tie: later wins, unchanged from the pre-fix comparison shape.
assert.equal(MIN(fixed,'2d4','1d8'),'1d8');
assert.equal(MAX(fixed,'2d4','1d8'),'1d8');
assert.equal(MAX(fixed,'1d8','2d4'),'2d4');

// Reachability pins: sole MIN caller is the armor joint-protection row,
// template renders only enabled strippings, maxDex is a real consumed
// armor change. No specific pack armor/value claimed.
const item=src('./swse/module/item/item.mjs');
assert.match(item,/attributeKey: "maximumDexterityBonus",\s+reduce: "MIN",/);
assert.match(item,/createStripping\('reduceJointProtection', "Reduce Joint Protection", jointProtection > 0, "number", 0, jointProtection\)/);
assert.equal((item.match(/reduce: "MIN"/g)||[]).length,1);
assert.match(src('./swse/templates/item/item-sheet.hbs'),/\{\{#each item\.stripping as \|stripping id\|\}\}\s+\{\{#if stripping\.enabled\}\}/);
assert.match(src('./swse/module/actor/data/templates/defenses.mjs'),/item\.maximumDexterityBonus/);
// Defensive-material MAX neighbour untouched in shape.
assert.match(item,/createStripping\('reduceDefensiveMaterial', "Reduce Defensive Material", defensiveMaterial > 0, "number", 0, defensiveMaterial\)/);
console.log('lane z PASS');
