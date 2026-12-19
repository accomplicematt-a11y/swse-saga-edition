// Lane ab (v14test52): increaseDieSize erased off-table dice at bonus 0.
// Vanilla table ends 1d12; Gargantuan unarmed 2d6 and Colossal 2d8
// (constants SIZE_CHANGES/scalable) are not in it, and resolveUnarmedDamageDie
// always calls increaseDieSize(die, bonus SUM), so with no bonus they became
// "0". Executes actual increaseDieSize/getDieSizeArray + actual constants.
// Nonzero off-table progression remains a decision, pinned "0".
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const util=src('./swse/module/common/util.mjs'), cons=src('./swse/module/common/constants.mjs');
const atk=src('./swse/module/actor/attack/attack.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
const dieSize_vanilla=eval(seg(cons,'export const dieSize_vanilla',';').replace('export const dieSize_vanilla = ',''));
function build(prefix=false){
  let code=seg(util,'function getDieSizeArray','\n/**\n *\n * @param roll');
  if(prefix){ code=code.replace(/\/\/ v14test52:[\s\S]*?return !bonus[^\n]*\n/,'        return "0";\n');
    assert.ok(!code.includes('v14test52'),code); }
  return eval('((dieSize_vanilla)=>{'+code.replace('export function','function')+';return increaseDieSize;})')(dieSize_vanilla);
}
const fixed=build(), pre=build(true);
// Reproduction
for(const d of ['2d6','2d8','3d6','3d8','2d10']) assert.equal(pre(d,0),'0',d);
assert.equal(pre('2d6',undefined),'0');
// Fixed zero / absent bonus preserves well-formed
for(const d of ['2d6','2d8','3d6','3d8','2d10','4d6','2']) {
  assert.equal(fixed(d,0),d,d); assert.equal(fixed(d,undefined),d,d); assert.equal(fixed(d,null),d,d);
}
// On-table identical before/after, all bonuses in/out of range
for(const d of dieSize_vanilla) for(const b of [-9,-2,-1,0,1,2,9])
  assert.equal(fixed(d,b),pre(d,b),`${d} ${b}`);
assert.equal(fixed('1d4',1),'1d6'); assert.equal(fixed('1d12',1),'0'); assert.equal(fixed('1',-1),'0');
// Disclosed: nonzero off-table not invented; garbage still 0
for(const b of [-2,-1,1,2]) assert.equal(fixed('2d6',b),'0');
for(const d of ['','abc','d6','2d','2d6+1',' 2d6','2D6',undefined,null]) assert.equal(fixed(d,0),'0',String(d));
// Reachability pins
assert.match(cons,/"Gargantuan" : \[[\s\S]*?"unarmedDamage","value" : "2d6"/);
assert.match(cons,/"Colossal" : \[[\s\S]*?"unarmedDamage","value" : "2d8"/);
assert.match(atk,/damageDie = increaseDieSize\(damageDie, bonus\);/);
assert.match(atk,/bonusUnarmedDamageDieSize/);
assert.ok(!dieSize_vanilla.includes('2d6'));
console.log('lane ab PASS');
