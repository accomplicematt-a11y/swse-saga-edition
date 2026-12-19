// Lane AV v14test72: the two v14test71 live-prove failures.
// (1) T9 ion: a vehicle was HALVED (takesFullDamageFromIon only knew
//     droids and unshielded cybernetics) and no -2 condition step could
//     fire, because the vehicle schema carries no derived
//     damageThreshold field for the damage path to test against.
// (2) T21 liftoff flag: the item-weight trigger never fired live. The
//     derived load is the cargoCapacity getter's actor-level SUM over
//     INHERITABLE items only; hold cargo is not equipped, hence not
//     inheritable, hence weightless in that sum.
// Executes the ACTUAL shipped takesFullDamageFromIon, applyDamage,
// reduceCondition and isOverweight from actor.mjs (plus the real
// resolveWeight/toNumber from util.mjs); only actor fixtures,
// inheritable-attribute data, resolveExpression's terminal branch and
// the chat sink are stubbed.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
const actorSrc=src('./swse/module/actor/actor.mjs'), util=src('./swse/module/common/util.mjs'),
      cond=src('./swse/module/common/conditionalHelpers.mjs'), cfg=src('./swse/module/common/config.mjs');

assert.match(actorSrc,/v14test72 \(T9\): vehicles are in the same full-damage class/);
assert.match(actorSrc,/v14test72 \(T9\): a vehicle still needs a usable threshold/);
assert.match(actorSrc,/v14test72 \(T21\): the derived load above/);
assert.ok(actorSrc.includes('    resolveWeight,\n')); // import used by isOverweight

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
// resolveExpression stand-in for its terminal branch only (numbers and
// plain unit strings, which the real function settles via toNumber);
// resolveWeight itself is the shipped code.
const resolveExpression=(expr)=>{
  if (expr === undefined || expr === null || expr === '') return 0;
  if (typeof expr === 'number') return expr;
  const n=toNumber(expr);
  return typeof n === 'number' ? n : 0;
};
const resolveWeight=eval('('+seg(util,'export function resolveWeight','// noinspection')
  .replace('export function resolveWeight','function resolveWeight')+')');
const getInheritableAttribute=({entity,attributeKey,reduce})=>{
  const v=entity?._attrs?.[attributeKey];
  if (v === undefined || v === null)
    return attributeKey==='damageReduction' ? [] : (attributeKey==='weight' ? 0 : false);
  // The real SUM reduce resolves each change value through
  // resolveExpression (terminal branch: toNumber) before adding, so a
  // weight SUM is the bare printed number ("2 Kilograms" -> 2,
  // "1 ton" -> 1: no unit conversion anywhere in the shipped maths --
  // the convention the derived path and carriedWeight already used,
  // unchanged by this build).
  if (reduce==='SUM' && attributeKey==='weight') return typeof v==='number' ? v : toNumber(v);
  return v;
};
let cards=[];
const toChat=async(content,x,t,o)=>cards.push({content,damage:o.flags.swse.context.damage});
const reduceCondition=eval('('+seg(actorSrc,'    async reduceCondition(number = 1) {','\n    ///end condition')
  .replace('async reduceCondition(number = 1)','async function(number = 1)')+')');
const changeShields=eval('('+seg(actorSrc,'    changeShields(number) {','\n    async activateStatusEffect')
  .replace('changeShields(number)','function(number)')+')');
const applyDamage=eval('('+seg(actorSrc,'    async applyDamage(options) {','\n    async resolveDamage')
  .replace('async applyDamage(options)','async function(options)')+')');
const ionFullGetter=eval('('+seg(actorSrc,'    get takesFullDamageFromIon(){','\n    get isEffectedByStun()')
  .replace('get takesFullDamageFromIon()','function()')+')');

// ---------- (1a) takesFullDamageFromIon: the full-damage class ----------
// Book text (core p.160): droids, vehicles, electronic devices and
// cybernetically enhanced creatures; plain living creatures halve.
const implant=(attrs,equipped='equipped')=>({system:{equipped},_attrs:attrs});
const ionFixture=(o={})=>({isDroid:o.isDroid??false, type:o.type??'character',
  itemTypes:{implant:o.implants??[]}});
assert.equal(ionFullGetter.call(ionFixture({isDroid:true})),true);                    // droid
assert.equal(ionFullGetter.call(ionFixture({type:'vehicle'})),true);                 // vehicle (the prove failure)
assert.equal(ionFullGetter.call(ionFixture({type:'npc-vehicle'})),true);             // npc-vehicle
assert.equal(ionFullGetter.call(ionFixture({})),false);                              // plain organic
assert.equal(ionFullGetter.call(ionFixture({implants:[implant({cybernetic:true,ionShielded:false})]})),true);  // unshielded cybernetics
assert.equal(ionFullGetter.call(ionFixture({implants:[implant({cybernetic:true,ionShielded:true})]})),false);  // ion-shielded cybernetics halve
assert.equal(ionFullGetter.call(ionFixture({implants:[implant({cybernetic:true,ionShielded:false},'unequipped')]})),false); // not installed

// ---------- (1b) applyDamage vs vehicles: full ion + derived DT ----------
// Vehicle fixture: NO damageThreshold field anywhere (the schema has
// none); prepared Fortitude 20 + size modifier 5 -> book DT 25.
function mkVeh(o={}){
  const a={name:'V',uuid:'u',type:o.type??'vehicle',isDroid:false,isEffectedByStun:false,
    itemTypes:{implant:[]},effects:[],_condition:o.condition??'0',_attrs:o.attrs??{},
    system:{shields:{value:0},health:{value:o.hp??100},defense:o.defense??{fortitude:{value:20}}},
    reduceCondition,changeShields,
    async setCondition(v){this._condition=v;},
    async safeUpdate(){return true;}};
  if (o.sizeMod !== null) a.system._getDamageThresholdSizeMod=()=>(o.sizeMod??5);
  Object.defineProperty(a,'condition',{get(){return this._condition;}});
  Object.defineProperty(a,'takesFullDamageFromIon',{get(){return ionFullGetter.call(this);}});
  return a;
}
async function runVeh(o,opts){
  cards=[]; const a=mkVeh(o);
  await applyDamage.call(a,{affectDamageThreshold:true,skipShields:true,skipDamageReduction:true,...opts});
  return {condition:a._condition,damage:cards[0]?.damage,content:cards[0]?.content??''};
}
const ION='Energy (Ion)';
// Ion damage is NOT halved against a vehicle any more, and below the
// derived threshold nothing steps.
assert.deepEqual([(await runVeh({},{damage:20,damageType:ION})).damage,
                  (await runVeh({},{damage:20,damageType:ION})).condition],[20,'0']);
assert.deepEqual([(await runVeh({},{damage:24,damageType:ION})).damage,
                  (await runVeh({},{damage:24,damageType:ION})).condition],[24,'0']);
// Meeting the derived threshold (25) moves the vehicle -2 steps;
// exceeding it does the same (never the shared -1: the ion branch wins).
{ const x=await runVeh({},{damage:25,damageType:ION});
  assert.deepEqual([x.damage,x.condition],[25,'-2']);
  assert.match(x.content,/additional step was taken down the condition track due to Ion Damage/); }
assert.equal((await runVeh({},{damage:40,damageType:ION})).condition,'-2');
// Ion reducing the vehicle to 0 HP: -5 steps (OUT), as for droids.
assert.equal((await runVeh({hp:30},{damage:30,damageType:ION})).condition,'OUT');
// npc-vehicle derives and steps the same way.
assert.equal((await runVeh({type:'npc-vehicle'},{damage:25,damageType:ION})).condition,'-2');
// Stored NPC Fortitude is the fallback when no prepared Fortitude
// exists (fort 30, size 0 -> DT 30).
assert.equal((await runVeh({defense:{fort:{value:30}},sizeMod:0},{damage:29,damageType:ION})).condition,'0');
assert.equal((await runVeh({defense:{fort:{value:30}},sizeMod:0},{damage:30,damageType:ION})).condition,'-2');
// No Fortitude and no size data anywhere: NO threshold is invented
// (the v14test23 crash-guard stance survives for data-less vehicles).
{ const x=await runVeh({defense:{},sizeMod:null},{damage:99,damageType:ION});
  assert.deepEqual([x.damage,x.condition],[99,'0']); }
// The derived vehicle threshold also serves ordinary damage (book:
// a vehicle's DT is Fortitude + size, pp.168-169): -1 step at equality.
assert.equal((await runVeh({},{damage:25,damageType:'Energy'})).condition,'-1');
assert.equal((await runVeh({},{damage:24,damageType:'Energy'})).condition,'0');
// Characters are untouched by the fallback: a character's derived
// total always wins (fortitude 99 here must NOT leak in), and a plain
// organic still halves ion with only the shared one-step test.
function mkChar(o={}){
  const a={name:'C',uuid:'u',type:'character',isDroid:false,isEffectedByStun:true,
    itemTypes:{implant:[]},effects:[],_condition:'0',_attrs:{},
    system:{shields:{value:0},health:{value:o.hp??100},
      defense:{damageThreshold:{total:15},fortitude:{value:99}}},
    reduceCondition,changeShields,
    async setCondition(v){this._condition=v;},
    async safeUpdate(){return true;}};
  Object.defineProperty(a,'condition',{get(){return this._condition;}});
  Object.defineProperty(a,'takesFullDamageFromIon',{get(){return ionFullGetter.call(this);}});
  return a;
}
{ cards=[]; const a=mkChar({});
  await applyDamage.call(a,{affectDamageThreshold:true,skipShields:true,skipDamageReduction:true,damage:30,damageType:ION});
  assert.deepEqual([cards[0].damage,a._condition],[15,'-1']); }   // halved 30 -> 15, shared test at 15
{ cards=[]; const a=mkChar({});
  await applyDamage.call(a,{affectDamageThreshold:true,skipShields:true,skipDamageReduction:true,damage:20,damageType:ION});
  assert.deepEqual([cards[0].damage,a._condition],[10,'0']); }   // halved 20 -> 10 < 15

// ---------- (2) T21 isOverweight: item weights summed from the items ----------
const isOverweight=eval('('+seg(actorSrc,'    get isOverweight() {','\n    get cargoCapacity()')
    .replace('get isOverweight()','function()')+')');
const crate=(weight,quantity=1)=>({_attrs:{weight},system:{quantity}});
const vehItems=(cargo,items,derived={value:0,capacity:'0'},type='vehicle')=>({
  type, system:{vehicle:{cargo}}, cargoCapacity:derived,
  items:new Map(items.map((it,i)=>[String(i),it]))});
// The live-prove trigger: weighted crates sitting in the hold (NOT
// equipped -- the fixtures carry no equipped state at all, exactly
// what the old inheritable-only sum could not see). 8 + 5 = 13 > 10.
assert.equal(isOverweight.call(vehItems({value:0,capacity:10},[crate(8),crate(5)])),true);
// Quantity multiplies: 4 x 3 = 12 > 10.
assert.equal(isOverweight.call(vehItems({value:0,capacity:10},[crate(4,3)])),true);
// Under and exactly at capacity: no flag (past capacity flags).
assert.equal(isOverweight.call(vehItems({value:0,capacity:10},[crate(9)])),false);
assert.equal(isOverweight.call(vehItems({value:0,capacity:10},[crate(10)])),false);
// Pack-style string weights resolve through the shipped resolveWeight.
assert.equal(isOverweight.call(vehItems({value:0,capacity:10},[crate('2 Kilograms'),crate('30 Kilograms')])),true);
assert.equal(isOverweight.call(vehItems({value:0,capacity:10},[crate('2 Kilograms')])),false);
// A heavy single item flags on its own printed number.
assert.equal(isOverweight.call(vehItems({value:0,capacity:500},[crate(600)])),true);
assert.equal(isOverweight.call(vehItems({value:0,capacity:500},[crate('1 ton')])),false); // printed number 1, per the stub note above
// The attribute-derived sum still counts when it is the larger one
// (lane AU parity), and the stored-Cargo trigger is unchanged.
assert.equal(isOverweight.call(vehItems({value:null,capacity:null},[],{value:25,capacity:'10'})),true);
assert.equal(isOverweight.call(vehItems({value:20,capacity:10},[])),true);
assert.equal(isOverweight.call(vehItems({value:0,capacity:10},[])),false);
// No positive capacity: never flags, however heavy the hold.
assert.equal(isOverweight.call(vehItems({value:0,capacity:0},[crate(500)])),false);
// Non-vehicles never flag on items either.
assert.equal(isOverweight.call(vehItems({value:0,capacity:10},[crate(50)],{value:0,capacity:'0'},'character')),false);

console.log('lane-av-test PASS');
