// Lane AJ v14test60: damage-threshold equality (core p.146; audit H6-H8,
// fix-plan slice 1). Executes the ACTUAL applyDamage, reduceCondition and
// changeShields from actor.mjs with the actual toNumber, COMMMA_LIST,
// bypassShields, innerJoin and condition track; only actor fixtures,
// inheritable-attribute data and the chat sink are stubbed. The pre-fix
// build reverses exactly the three shipped comparison changes (the same
// unmodified code was also probed before the edit: threshold 15, damage
// 15 left condition 0 on every path, 16 stepped).
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const actor=src('./swse/module/actor/actor.mjs'), util=src('./swse/module/common/util.mjs'),
      cond=src('./swse/module/common/conditionalHelpers.mjs'), cfg=src('./swse/module/common/config.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
// Pins: exactly the three threshold tests moved; the conflicted shield
// test and the zero-HP tests are byte-unchanged; the one caller still
// always asks for threshold effects.
assert.equal(actor.split('v14test60:').length-1,1);
assert.equal(actor.split('totalDamage >= damageThreshhold').length-1,3);
assert.equal(actor.split('totalDamage > damageThreshhold').length-1,0);
assert.equal(actor.split('totalDamage > shieldValue').length-1,1);   // SR equality left open
assert.equal(actor.split('totalDamage >= currentHealth').length-1,2); // zero-HP branches untouched
assert.ok(actor.includes('mostBeneficialDamageReduction(damageReductions, damageTypes)')); // v14test62 DR, lane AL
assert.ok(src('./swse/module/swse.mjs').includes('affectDamageThreshold: true,'));

const toNumber=eval('('+seg(util,'export function toNumber','\n// v14test61:')
  .replace('export function toNumber','function toNumber')+')');
const innerJoin=eval('('+seg(util,'export function innerJoin','\n/**')
  .replace('export function innerJoin','function innerJoin')+')');
const COMMMA_LIST=eval(util.match(/export const COMMMA_LIST = (\/.*\/);/)[1]);
const bypassShields=eval('('+cond.slice(cond.indexOf('export function bypassShields'))
  .replace('export function bypassShields','function bypassShields').trim()+')');
const SWSE={conditionTrack:eval(cfg.match(/SWSE\.conditionTrack = (\[.*\])/)[1])};
const mostBeneficialDamageReduction=new Function('toNumber','innerJoin','COMMMA_LIST',
 seg(util,'export function mostBeneficialDamageReduction','\n// v14test62: the displayed').replace('export function','function')+';return mostBeneficialDamageReduction;')(toNumber,innerJoin,COMMMA_LIST);
const getInheritableAttribute=({entity,attributeKey})=>
  entity._attrs?.[attributeKey]??(attributeKey==='damageReduction'?[]:false);
let cards=[];
const toChat=async(content,x,t,o)=>cards.push({content,damage:o.flags.swse.context.damage});
const reduceCondition=eval('('+seg(actor,'    async reduceCondition(number = 1) {','\n    ///end condition')
  .replace('async reduceCondition(number = 1)','async function(number = 1)')+')');
const changeShields=eval('('+seg(actor,'    changeShields(number) {','\n    async activateStatusEffect')
  .replace('changeShields(number)','function(number)')+')');
function build(prefix=false){
  let text=seg(actor,'    async applyDamage(options) {','\n    async resolveDamage');
  if(prefix){ text=text.replaceAll('totalDamage >= damageThreshhold','totalDamage > damageThreshhold');
    assert.equal(text.split('totalDamage > damageThreshhold').length-1,3); }
  return eval('('+text.replace('async applyDamage(options)','async function(options)')+')');
}
const fixed=build(), pre=build(true);
function mk(o={}){const a={name:'T',uuid:'u',effects:o.effects??[],_condition:o.condition??'0',
  _attrs:o.attrs,takesFullDamageFromIon:o.ionFull??false,isEffectedByStun:o.stun??true,
  system:{shields:{value:o.sr??0},health:{value:o.hp??100},
    defense:o.threshold===undefined?{damageThreshold:{total:15}}
      :o.threshold===null?{}:{damageThreshold:{total:o.threshold}}},
  reduceCondition,changeShields,
  async setCondition(v){this._condition=v;},
  async safeUpdate(d){if('system.shields.value' in d)this.system.shields.value=d['system.shields.value'];return true;}};
  Object.defineProperty(a,'condition',{get(){return this._condition;}});return a;}
async function run(fn,actorOpts,opts){cards=[];const a=mk(actorOpts);
  const r=await fn.call(a,{affectDamageThreshold:true,skipShields:true,skipDamageReduction:true,...opts});
  return {r,condition:a._condition,damage:cards[0]?.damage,content:cards[0]?.content??'',
          shields:a.system.shields.value,cards:cards.length};}
const ION='Energy (Ion)', STUN='Energy (Stun)';
const shielded={sr:5,effects:[{statuses:new Set(['shield']),disabled:false}]};

// Pre-fix defect, threshold 15 / HP 100: equality never stepped, +1 did.
for(const [o,opts] of [[{},{damage:15,damageType:'Energy'}],
    [{ionFull:true},{damage:15,damageType:ION}],[{},{damage:15,damageType:STUN}],
    [{},{damage:30,damageType:ION}]]) // non-full ion halved to 15
  assert.equal((await run(pre,o,opts)).condition,'0');
assert.equal((await run(pre,{},{damage:16,damageType:'Energy'})).condition,'-1');
assert.equal((await run(pre,{ionFull:true},{damage:16,damageType:ION})).condition,'-2');

// Fixed controls at threshold-1 / = / +1, as the code structures them.
// Normal: one step at equality and above, card amount unchanged.
for(const [d,c] of [[14,'0'],[15,'-1'],[16,'-1']]){
  const x=await run(fixed,{},{damage:d,damageType:'Energy'});
  assert.deepEqual([x.condition,x.damage],[c,d]); }
// Ion, full-damage target (droid/cybernetic route): two steps at equality.
for(const [d,c] of [[14,'0'],[15,'-2'],[16,'-2']]){
  const x=await run(fixed,{ionFull:true},{damage:d,damageType:ION});
  assert.deepEqual([x.condition,x.damage],[c,d]); }
assert.match((await run(fixed,{ionFull:true},{damage:15,damageType:ION})).content,
  /additional step was taken down the condition track due to Ion Damage/);
// Stun, affected target: two steps at equality on the pre-halving amount;
// HP amount halved since v14test64 (lane AN).
for(const [d,c,halved] of [[14,'0',7],[15,'-2',7],[16,'-2',8]]){
  const x=await run(fixed,{},{damage:d,damageType:STUN});
  assert.deepEqual([x.condition,x.damage],[c,halved]); }
// Ion, non-full target: floor-halved first, then the shared one-step test
// (never the two-step branch); rounding unchanged.
for(const [d,halved,c] of [[28,14,'0'],[29,14,'0'],[30,15,'-1'],[31,15,'-1'],[32,16,'-1']]){
  const x=await run(fixed,{},{damage:d,damageType:ION});
  assert.deepEqual([x.condition,x.damage],[c,halved]); }
// Stun-unaffected target: amount zeroed, no step at any size (positive
// threshold). No threshold at all (vehicle-shaped): none invented.
assert.deepEqual([(await run(fixed,{stun:false},{damage:99,damageType:STUN})).condition,
  (await run(fixed,{stun:false},{damage:99,damageType:STUN})).damage],['0',0]);
for(const [o,opts] of [[{threshold:null},{damage:99,damageType:'Energy'}],
    [{threshold:null,ionFull:true},{damage:99,damageType:ION}],
    [{threshold:null},{damage:99,damageType:STUN}],
    [{threshold:NaN},{damage:99,damageType:'Energy'}]])
  assert.equal((await run(fixed,o,opts)).condition,'0');
// Equality steps from an existing condition through the actual track.
assert.equal((await run(fixed,{condition:'-2'},{damage:15,damageType:'Energy'})).condition,'-5');
assert.equal((await run(fixed,{condition:'-2',ionFull:true},{damage:15,damageType:ION})).condition,'-10');

// Untouched neighbours. Zero-HP ion/stun branch still wins first, below
// threshold and at threshold alike; normal damage has no death/
// destruction branch in this method at all (no distinct droid-destruction
// comparison exists to change), so 0 HP alone steps nothing.
assert.equal((await run(fixed,{ionFull:true,hp:10},{damage:9,damageType:ION})).condition,'0');
assert.equal((await run(fixed,{ionFull:true,hp:10},{damage:10,damageType:ION})).condition,'OUT');
// v14test64: stun zero-HP sees the halved amount (lane AN)
assert.equal((await run(fixed,{hp:10},{damage:14,damageType:STUN})).condition,'0');
assert.equal((await run(fixed,{hp:10},{damage:20,damageType:STUN})).condition,'OUT');
assert.equal((await run(fixed,{ionFull:true,hp:15},{damage:15,damageType:ION})).condition,'OUT');
assert.equal((await run(fixed,{hp:10},{damage:10,damageType:'Energy'})).condition,'0');
assert.equal((await run(fixed,{hp:10},{damage:15,damageType:'Energy'})).condition,'-1');
// affectDamageThreshold off: no step (card flavour still claims the ion
// step, pre-existing; the one caller always passes true, pinned above).
assert.equal((await run(fixed,{},{damage:15,damageType:'Energy',affectDamageThreshold:false})).condition,'0');
{ const x=await run(fixed,{ionFull:true},{damage:15,damageType:ION,affectDamageThreshold:false});
  assert.equal(x.condition,'0'); assert.match(x.content,/additional step/); }
// Amount tested is still post-everything (raw-vs-post-reduction left
// open): halfDamage option, shields, and stacked DR all reduce first.
for(const [d,c] of [[29,'0'],[30,'-1'],[31,'-1']])
  assert.equal((await run(fixed,{},{damage:d,damageType:'Energy',halfDamage:true})).condition,c);
{ // SR equality conflict left exactly as found: 5 vs SR 5 does not drop it
  let x=await run(fixed,shielded,{damage:5,damageType:'Energy',skipShields:false});
  assert.deepEqual([x.condition,x.damage,x.shields],['0',0,5]);
  x=await run(fixed,shielded,{damage:6,damageType:'Energy',skipShields:false});
  assert.deepEqual([x.condition,x.damage,x.shields],['0',1,0]);
  x=await run(fixed,shielded,{damage:19,damageType:'Energy',skipShields:false});
  assert.deepEqual([x.condition,x.damage],['0',14]);
  x=await run(fixed,shielded,{damage:20,damageType:'Energy',skipShields:false});
  assert.deepEqual([x.condition,x.damage,x.shields],['-1',15,0]);
  // Stun still bypasses shields in this code (non-core, untouched);
  // halved since v14test64 (lane AN)
  x=await run(fixed,shielded,{damage:15,damageType:STUN,skipShields:false});
  assert.deepEqual([x.condition,x.damage,x.shields],['-2',7,5]); }
{ const dr={attrs:{damageReduction:[{value:3},{value:2}]}}; // v14test62: DR max 3, not stacked
  assert.deepEqual([(await run(fixed,dr,{damage:17,damageType:'Energy',skipDamageReduction:false})).condition,
    (await run(fixed,dr,{damage:18,damageType:'Energy',skipDamageReduction:false})).condition],['0','-1']); }
// Invalid amounts still refused with no card.
for(const d of [-1,1.5]){ const x=await run(fixed,{},{damage:d,damageType:'Energy'});
  assert.deepEqual([x.r,x.cards,x.condition],[false,0,'0']); }
// Disclosed literal edge, no guard invented in this slice: a 0 threshold
// (reachable via a Fortitude 0 override, lane I) now makes 0 tested
// damage step once, including a stun-unaffected target zeroed to 0.
assert.equal((await run(fixed,{threshold:0},{damage:0,damageType:'Energy'})).condition,'-1');
assert.equal((await run(fixed,{threshold:0,stun:false},{damage:99,damageType:STUN})).condition,'-1');
assert.equal((await run(pre,{threshold:0},{damage:0,damageType:'Energy'})).condition,'0');
console.log('lane AJ (damage-threshold equality) PASS');
