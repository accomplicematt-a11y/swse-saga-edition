// Lane AO v14test65: the exact live "Stun" damage-type token reaches the
// v14test64 stun branch (core pp.162-163). Executes the ACTUAL applyDamage,
// reduceCondition and changeShields from actor.mjs with the actual toNumber,
// COMMMA_LIST, bypassShields, innerJoin, mostBeneficialDamageReduction and
// condition track; only actor fixtures, inheritable-attribute data and the
// chat sink are stubbed. The pre-fix build reverses exactly the shipped code
// line (the unmodified copy was also probed before the edit: threshold 15,
// just-Stun 14/15/16/31 applied 14/15/16/31 with the ordinary -1, and 99
// applied in full to a stun-unaffected target, while "Energy (Stun)" halved).
//
// Evidence and scope: live test64 found no normal card verbatim
// "Energy (Stun)"; the normal stun cards checked said just "Stun". The
// attack notes already name exact 'Stun' (their further substring test is
// display-only and is NOT treated as damage evidence), the attack type
// joins damageType values with ', ', and the summary/card caller pass that
// type through unchanged. Recognition is therefore branch-only and exact:
// no normalisation, so shields and typed DR still see the labels as written.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const actor=src('./swse/module/actor/actor.mjs'), util=src('./swse/module/common/util.mjs'),
      cond=src('./swse/module/common/conditionalHelpers.mjs'), cfg=src('./swse/module/common/config.mjs'),
      attack=src('./swse/module/actor/attack/attack.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
// Pins: one v14test65 site, the exact two-token branch, ion still tested
// first, and the unchanged card path that carries the live label here.
assert.equal(actor.split('v14test65:').length-1,1);
assert.ok(actor.includes('} else if(damageTypes.includes("Energy (Stun)") || damageTypes.includes("Stun")){'));
assert.ok(actor.indexOf('damageTypes.includes("Energy (Ion)")')
        < actor.indexOf('damageTypes.includes("Energy (Stun)")'));
assert.ok(attack.includes("'Stun' === type"));
assert.ok(attack.includes("return attributes.join(', ');"));
assert.equal(attack.split('damageType: this.type').length-1,2);
assert.ok(attack.includes('damageType: attack.type,'));
assert.ok(src('./swse/module/swse.mjs').includes('damageType: attackSummary.damageType,'));
assert.ok(util.includes('export const COMMMA_LIST = /, or | or |, /;'));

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
  if(prefix){ // reverse exactly the shipped v14test65 code line
    text=text.replace(' || damageTypes.includes("Stun")','');
    assert.ok(!text.includes('includes("Stun")')); }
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
const ION='Energy (Ion)', LONG='Energy (Stun)', SHORT='Stun';
const shielded={sr:5,effects:[{statuses:new Set(['shield']),disabled:false}]};
const out=x=>[x.damage,x.condition,x.shields,x.content];

// Shields as found, which is why branch-only recognition needs no shield
// change: either stun label alone bypasses (non-core, test64 disclosure),
// a list also naming Energy does not, ion does not.
assert.deepEqual([bypassShields([SHORT]),bypassShields([LONG]),
  bypassShields(['Energy',SHORT]),bypassShields(['Energy',LONG]),bypassShields([ION])],
  [true,true,false,false,false]);

// Pre-fix defect, threshold 15 / HP 100: just-Stun was ordinary damage in
// full, immunity included; the long label already had the test64 behaviour.
for(const [d,c] of [[14,'0'],[15,'-1'],[16,'-1'],[31,'-1']]){
  const x=await run(pre,{},{damage:d,damageType:SHORT});
  assert.deepEqual([x.damage,x.condition],[d,c],`pre ${d}`); }
{ const x=await run(pre,{stun:false},{damage:99,damageType:SHORT});
  assert.deepEqual([x.damage,x.condition],[99,'-1']); }
{ const x=await run(pre,{},{damage:15,damageType:LONG});
  assert.deepEqual([x.damage,x.condition],[7,'-2']); }

// Equivalence: exact "Stun" and "Energy (Stun)" produce the identical
// amount, condition, shields and card text across the whole test64 shape --
// below/at/above threshold, existing condition, zero HP, unaffected,
// thresholdless/NaN, 0 threshold, shields, untyped DR, the half-damage
// option, threshold application off, and a lightsaber-flagged shield.
const dr5={attrs:{damageReduction:[{value:5}]}};
for(const [o,opts,damage,c] of [
    ...[[0,0,'0'],[1,0,'0'],[2,1,'0'],[14,7,'0'],[15,7,'-2'],[16,8,'-2'],
        [29,14,'-2'],[30,15,'-2'],[31,15,'-2'],[40,20,'-2']]
        .map(([d,h,cc])=>[{},{damage:d},h,cc]),
    [{condition:'-2'},{damage:15},7,'-10'],
    [{hp:10},{damage:19},9,'-2'], [{hp:10},{damage:20},10,'OUT'],
    [{hp:10},{damage:21},10,'OUT'], [{hp:10,threshold:99},{damage:19},9,'0'],
    [{hp:10,threshold:99},{damage:20},10,'OUT'],
    [{hp:10,threshold:null},{damage:20},10,'OUT'],
    [{stun:false},{damage:99},0,'0'],
    [{threshold:null},{damage:99},49,'0'], [{threshold:NaN},{damage:99},49,'0'],
    [{threshold:0},{damage:0},0,'-2'], [{threshold:0,stun:false},{damage:99},0,'-1'],
    [shielded,{damage:20,skipShields:false},10,'-2'],
    [shielded,{damage:20,skipShields:false,isLightsaber:true},7,'-2'],
    [dr5,{damage:20,skipDamageReduction:false},7,'-2'],
    [dr5,{damage:19,skipDamageReduction:false},7,'0'],
    [{attrs:{damageReduction:[{value:30}]}},{damage:20,skipDamageReduction:false},0,'0'],
    [{},{damage:28,halfDamage:true},7,'0'], [{},{damage:30,halfDamage:true},7,'-2'],
    [{},{damage:15,affectDamageThreshold:false},7,'0']]){
  const a=await run(fixed,o,{...opts,damageType:SHORT});
  const b=await run(fixed,o,{...opts,damageType:LONG});
  assert.deepEqual([a.damage,a.condition],[damage,c],JSON.stringify(opts));
  assert.deepEqual(out(a),out(b),`equivalence ${JSON.stringify(opts)}`); }
assert.match((await run(fixed,{},{damage:15,damageType:SHORT})).content,
  /taken 7 damage\.  An additional step was taken down the condition track due to Stun Damage/);
// A list also naming Energy takes shields first, identically for both
// labels (20, SR 5 overwhelmed to 0, post-shield 15, halved 7, -2).
{ const a=await run(fixed,shielded,{damage:20,damageType:'Energy, Stun',skipShields:false});
  const b=await run(fixed,shielded,{damage:20,damageType:'Energy, Energy (Stun)',skipShields:false});
  assert.deepEqual([a.damage,a.condition,a.shields],[7,'-2',0]);
  assert.deepEqual(out(a),out(b)); }

// Typed DR is the one deliberate non-equivalence, and the reason the token
// is not normalised away: a modifier naming one label still matches only
// that label, exactly as before, in both directions. No pack modifier was
// decoded and none is guessed at.
for(const [modifier,type,damage] of [[SHORT,SHORT,7],[SHORT,LONG,10],
    [LONG,LONG,7],[LONG,SHORT,10]]){
  const x=await run(fixed,{attrs:{damageReduction:[{value:5,modifier}]}},
    {damage:20,damageType:type,skipDamageReduction:false});
  assert.deepEqual([x.damage,x.condition],[damage,'-2'],`${modifier} vs ${type}`); }

// Mixed lists split by the actual COMMMA_LIST (', ', ' or ', ', or '):
// an exact Stun token anywhere reaches the branch, duplicates and both
// labels together still halve once, and another named type does not
// dilute it -- the same shape the long label already had.
for(const type of ['Energy, Stun','Stun, Energy','Energy or Stun','Energy, or Stun',
    'Stun or Energy','Stun, Stun','Stun, Energy (Stun)','Sonic, Stun']){
  const x=await run(fixed,{},{damage:15,damageType:type});
  assert.deepEqual([x.damage,x.condition],[7,'-2'],type); }

// Ion precedence kept whole (full-vs-half still Matt's): "Energy (Ion)"
// wins in either order, stun immunity is never consulted, and just "Ion"
// remains unrecognised by this method -- not bundled into this slice.
for(const [o,opts,damage,c] of [
    [{},{damage:30,damageType:'Energy (Ion), Stun'},15,'-1'],
    [{},{damage:30,damageType:'Stun, Energy (Ion)'},15,'-1'],
    [{},{damage:15,damageType:'Energy (Ion), Stun'},7,'0'],
    [{ionFull:true},{damage:15,damageType:'Energy (Ion), Stun'},15,'-2'],
    [{ionFull:true,hp:10},{damage:10,damageType:'Energy (Ion), Stun'},10,'OUT'],
    [{stun:false},{damage:99,damageType:'Energy (Ion), Stun'},49,'-1'],
    [{},{damage:15,damageType:'Ion, Stun'},7,'-2'],
    [{},{damage:15,damageType:'Ion'},15,'-1']]){
  const x=await run(fixed,o,opts);
  assert.deepEqual([x.damage,x.condition],[damage,c],opts.damageType); }

// Negatives: no substring, case, whitespace or separator variant silently
// becomes stun (the notes getter's display substring is not evidence), and
// ordinary neighbours are unchanged. All apply 15 in full with the -1.
for(const type of ['Stunning','Stun Damage','Sonic Stun','Stuns','stun','STUN',
    ' Stun','Stun ','Energy,Stun','Stun,Energy','Energy(Stun)','Energy (stun)',
    'Energy (Stun) ','Stun/Energy','Stun.','','Energy','Sonic','Bludgeoning']){
  const x=await run(fixed,{},{damage:15,damageType:type});
  assert.deepEqual([x.damage,x.condition],[15,'-1'],JSON.stringify(type)); }
{ const x=await run(fixed,{stun:false},{damage:99,damageType:'Stunning'});
  assert.deepEqual([x.damage,x.condition],[99,'-1']); }
// Invalid amounts still refused with no card.
for(const d of [-1,1.5]){ const x=await run(fixed,{},{damage:d,damageType:SHORT});
  assert.deepEqual([x.r,x.cards,x.condition],[false,0,'0']); }
console.log('lane AO (exact Stun token) PASS');
