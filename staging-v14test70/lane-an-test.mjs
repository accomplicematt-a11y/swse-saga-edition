// Lane AN v14test64: stun half (core pp.162-163; audit H7/T9, fix-plan
// slice 5). Executes the ACTUAL applyDamage, reduceCondition, changeShields
// and isEffectedByStun from actor.mjs with the actual toNumber, COMMMA_LIST,
// bypassShields, innerJoin, mostBeneficialDamageReduction and condition
// track; only actor fixtures, inheritable-attribute data and the chat sink
// are stubbed. The pre-fix build reverses exactly the shipped code lines
// (the unmodified copy was also probed before the edit: threshold 15,
// stun 14/15/16/31 applied 14/15/16/31, and 10 stun put HP 10 OUT).
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const actor=src('./swse/module/actor/actor.mjs'), util=src('./swse/module/common/util.mjs'),
      cond=src('./swse/module/common/conditionalHelpers.mjs'), cfg=src('./swse/module/common/config.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
// Pins: one v14test64 site; threshold equality (v14test60), the conflicted
// shield test and the zero-HP tests keep their comparisons; ion is untouched.
assert.equal(actor.split('v14test64:').length-1,1);
assert.equal(actor.split('totalDamage >= damageThreshhold').length-1,3);
assert.equal(actor.split('totalDamage > shieldValue').length-1,1);   // SR equality left open
assert.equal(actor.split('totalDamage >= currentHealth').length-1,2);
assert.ok(actor.includes('stunThresholdMet = hasDamageThreshold && totalDamage >= damageThreshhold;'));
assert.ok(src('./swse/module/swse.mjs').includes('affectDamageThreshold: true,'));
// The actual immunity getter, unchanged: droid/vehicle immune. Disclosed as
// found, not bundled: a computer actor is still "effected" by this getter.
const isEffectedByStun=eval('(function(){'+seg(actor,'    get isEffectedByStun(){','\n    get trainedSkills')
  .replace('get isEffectedByStun(){','').replace(/}\s*$/,'')+'})');
for(const [o,want] of [[{type:'character',isDroid:false},true],[{type:'character',isDroid:true},false],
    [{type:'vehicle'},false],[{type:'npc-vehicle'},false],[{type:'computer'},true]])
  assert.equal(isEffectedByStun.call(o),want,o.type);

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
  if(prefix){ // reverse exactly the shipped v14test64 code lines
    text=text.replace('        let stunThresholdMet = false;\n','')
      .replace('                stunThresholdMet = hasDamageThreshold && totalDamage >= damageThreshhold;\n                totalDamage = Math.floor(totalDamage / 2);\n','')
      .replace('} else if(stunThresholdMet){','} else if(hasDamageThreshold && totalDamage >= damageThreshhold){')
      .replace(' || stunThresholdMet','');
    assert.ok(!text.includes('stunThresholdMet =')); }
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

// Pre-fix defect, threshold 15 / HP 100: stun applied in full, and the
// zero-HP test saw the full amount.
for(const d of [14,15,16,31])
  assert.equal((await run(pre,{},{damage:d,damageType:STUN})).damage,d);
assert.equal((await run(pre,{hp:10},{damage:10,damageType:STUN})).condition,'OUT');

// Fixed: half to hit points (floor, the method's existing convention; the
// book is silent on rounding), pre-halving amount tested at >= threshold
// for exactly the existing two-step move -- including when the halved
// amount also reaches the threshold (no third step invented; whether -2
// replaces or adds to the ordinary -1 is an open book ambiguity, and the
// code's two steps total are kept).
for(const [d,halved,c] of [[0,0,'0'],[1,0,'0'],[2,1,'0'],[14,7,'0'],[15,7,'-2'],
    [16,8,'-2'],[29,14,'-2'],[30,15,'-2'],[31,15,'-2'],[40,20,'-2']]){
  const x=await run(fixed,{},{damage:d,damageType:STUN});
  assert.deepEqual([x.damage,x.condition],[halved,c],`stun ${d}`); }
assert.match((await run(fixed,{},{damage:15,damageType:STUN})).content,
  /taken 7 damage\.  An additional step was taken down the condition track due to Stun Damage/);
// Two steps from an existing condition through the actual track.
assert.equal((await run(fixed,{condition:'-2'},{damage:15,damageType:STUN})).condition,'-10');

// Zero hit points sees the halved amount, and wins over the threshold
// move: 19 stun no longer drops HP 10, 20 does, threshold or no threshold.
for(const [o,d,halved,c] of [[{hp:10},14,7,'0'],[{hp:10},19,9,'-2'],[{hp:10},20,10,'OUT'],
    [{hp:10},21,10,'OUT'],[{hp:10,threshold:99},19,9,'0'],[{hp:10,threshold:99},20,10,'OUT'],
    [{hp:10,threshold:null},20,10,'OUT']]){
  const x=await run(fixed,o,{damage:d,damageType:STUN});
  assert.deepEqual([x.damage,x.condition],[halved,c],`zero ${d}`); }
{ const x=await run(fixed,{hp:10},{damage:20,damageType:STUN});
  assert.match(x.content,/reduced hitpoints to 0/);
  assert.doesNotMatch(x.content,/additional step/); }

// Unaffected and thresholdless: amount zeroed / halved with no invented
// threshold.
assert.deepEqual([(await run(fixed,{stun:false},{damage:99,damageType:STUN})).damage,
  (await run(fixed,{stun:false},{damage:99,damageType:STUN})).condition],[0,'0']);
for(const t of [null,NaN]){ const x=await run(fixed,{threshold:t},{damage:99,damageType:STUN});
  assert.deepEqual([x.damage,x.condition],[49,'0']); }

// Existing pipeline order kept, conflicts disclosed not resolved: the
// halfDamage option, shields and DR all reduce before the stun test
// (raw-vs-post-reduction, SR/DR order and area miss-half are silent or
// ambiguous in the book). Stun alone still bypasses shields (non-core);
// a list also naming Energy does not.
{ const dr=v=>({attrs:{damageReduction:[{value:v}]}});
  let x=await run(fixed,dr(5),{damage:20,damageType:STUN,skipDamageReduction:false});
  assert.deepEqual([x.damage,x.condition],[7,'-2']);   // post-DR 15 = threshold
  x=await run(fixed,dr(5),{damage:19,damageType:STUN,skipDamageReduction:false});
  assert.deepEqual([x.damage,x.condition],[7,'0']);    // post-DR 14
  x=await run(fixed,dr(30),{damage:20,damageType:STUN,skipDamageReduction:false});
  assert.deepEqual([x.damage,x.condition],[0,'0']);
  x=await run(fixed,shielded,{damage:15,damageType:STUN,skipShields:false});
  assert.deepEqual([x.damage,x.condition,x.shields],[7,'-2',5]);
  x=await run(fixed,shielded,{damage:20,damageType:'Energy, Energy (Stun)',skipShields:false});
  assert.deepEqual([x.damage,x.condition,x.shields],[7,'-2',0]); }
for(const [d,halved,c] of [[28,7,'0'],[30,7,'-2'],[60,15,'-2']]){
  const x=await run(fixed,{},{damage:d,damageType:STUN,halfDamage:true});
  assert.deepEqual([x.damage,x.condition],[halved,c],`halfDamage ${d}`); }
// affectDamageThreshold off: halved, no step (flavour still claims it,
// pre-existing; the one caller always passes true, pinned above).
{ const x=await run(fixed,{},{damage:15,damageType:STUN,affectDamageThreshold:false});
  assert.deepEqual([x.damage,x.condition],[7,'0']); assert.match(x.content,/additional step/); }

// Neighbours byte-behaviour unchanged: normal, ion full and non-full
// (ion full-vs-half held for Matt), ion+stun still takes the ion branch
// only. The exact "Stun" token joins "Energy (Stun)" in v14test65 (lane
// AO; harness expectation updated from the test64 15/'-1' disclosed gap).
for(const [o,opts,damage,c] of [
    [{},{damage:15,damageType:'Energy'},15,'-1'],
    [{ionFull:true},{damage:15,damageType:ION},15,'-2'],
    [{ionFull:true,hp:10},{damage:10,damageType:ION},10,'OUT'],
    [{},{damage:30,damageType:ION},15,'-1'],
    [{},{damage:30,damageType:'Energy (Ion), Energy (Stun)'},15,'-1'],
    [{},{damage:15,damageType:'Stun'},7,'-2']]){   // v14test65, lane AO
  const x=await run(fixed,o,opts);
  assert.deepEqual([x.damage,x.condition],[damage,c],opts.damageType); }
// Disclosed literal edges, no guard invented: 0 threshold steps on 0
// stun (two steps affected, one shared step unaffected, as in lane AJ);
// stun 1 floors to 0 hit-point damage (asserted above).
assert.equal((await run(fixed,{threshold:0},{damage:0,damageType:STUN})).condition,'-2');
assert.equal((await run(fixed,{threshold:0,stun:false},{damage:99,damageType:STUN})).condition,'-1');
// Invalid amounts still refused with no card.
for(const d of [-1,1.5]){ const x=await run(fixed,{},{damage:d,damageType:STUN});
  assert.deepEqual([x.r,x.cards,x.condition],[false,0,'0']); }
console.log('lane AN (stun half) PASS');
