// Lane AL v14test62: DR single most beneficial (core p.158, lightsaber
// p.119, SR before DR p.161; audit H4/C11/I2-DR, fix-plan slice 3).
// Executes the ACTUAL applyDamage/reduceCondition/changeShields, util DR
// helpers/toNumber/innerJoin/reduceArray, DefenseFunctions preparers,
// Attack isLightsaber getter and applyAttack; only fixtures, inheritable-
// attribute collection and chat/Foundry sinks stubbed. The unmodified
// tree was probed before the edit (DR 3+2 took 20 to 15; typed Energy 10
// did nothing vs Energy and took Slashing 20 to 10; display SUM 5/15;
// non-numeric DR made NaN); the pre-fix build below re-asserts it.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const actor=src('./swse/module/actor/actor.mjs'), util=src('./swse/module/common/util.mjs'),
      cond=src('./swse/module/common/conditionalHelpers.mjs'), cfg=src('./swse/module/common/config.mjs'),
      atk=src('./swse/module/actor/attack/attack.mjs'), defs=src('./swse/module/actor/data/templates/defenses.mjs'),
      swse=src('./swse/module/swse.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=b?x.indexOf(b,i):x.length;assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
String.prototype.titleCase ??= function(){return this.replace(/\b\w/g,c=>c.toUpperCase())};
// Pins: no DR SUM display left, Penetrating has no damage consumer (choice
// availability only, follow-up slice), stored vehicle defense.dr still
// unapplied, threshold/SR equality untouched.
assert.ok(!defs.includes('attributeKey: "damageReduction",\n            reduce: "SUM"'));
assert.equal(defs.split('damageReductionDisplay(getInheritableAttribute').length-1,2);
assert.ok(!actor.toLowerCase().includes('penetrating'));
assert.ok(src('./swse/module/choice/choice.mjs').includes('AVAILABLE_PENETRATING_ATTACK'));
assert.equal(actor.split('totalDamage >= damageThreshhold').length-1,3);
assert.equal(actor.split('totalDamage > shieldValue').length-1,1);
assert.ok(atk.includes('isLightsaber: attack.isLightsaber,'));
// Legacy defense.mjs resolveDefenses (its own DR SUM) has no caller.
assert.ok(!actor.includes('resolveDefenses(') && !defs.includes('resolveDefenses('));
assert.ok(swse.includes('isLightsaber: attackSummary.isLightsaber === true,'));

const toNumber=eval('('+seg(util,'export function toNumber','\n// v14test61:')
  .replace('export function toNumber','function toNumber')+')');
const innerJoin=eval('('+seg(util,'export function innerJoin','\n/**')
  .replace('export function innerJoin','function innerJoin')+')');
const COMMMA_LIST=eval(util.match(/export const COMMMA_LIST = (\/.*\/);/)[1]);
const helpers=seg(util,'export function mostBeneficialDamageReduction','\nexport function viewableEntityFromEntityType')
  .replaceAll('export function','function');
const {mostBeneficialDamageReduction,damageReductionDisplay}=
  new Function('toNumber','innerJoin','COMMMA_LIST',helpers+';return {mostBeneficialDamageReduction,damageReductionDisplay};')
  (toNumber,innerJoin,COMMMA_LIST);
const bypassShields=eval('('+cond.slice(cond.indexOf('export function bypassShields'))
  .replace('export function bypassShields','function bypassShields').trim()+')');
const SWSE={conditionTrack:eval(cfg.match(/SWSE\.conditionTrack = (\[.*\])/)[1])};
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
  if(prefix){
    text=text.replace('(!bypassShields(damageTypes) || options.isLightsaber)','!bypassShields(damageTypes)');
    const i=text.indexOf('            if (!(options.isLightsaber'), j=text.indexOf('\n        }\n',i);
    assert.ok(i>=0&&j>i);
    text=text.slice(0,i)+`if (!damageTypes.includes("Lightsabers") || lightsaberResistance) {
                for (let damageReduction of damageReductions) {
                    let modifier = damageReduction.modifier || "";
                    let modifiers = modifier.split(COMMMA_LIST);
                    let innerJoin1 = innerJoin(damageTypes, modifiers);
                    if (!modifier || innerJoin1.length === 0) {
                        totalDamage = Math.max(totalDamage - toNumber(damageReduction.value), 0)
                    }
                }
            }`+text.slice(j);
  }
  return eval('('+text.replace('async applyDamage(options)','async function(options)')+')');
}
const fixed=build(), pre=build(true);
async function run(fn,drs,opts={},o={}){cards=[];
  const a={name:'T',uuid:'u',effects:o.sr?[{statuses:new Set(['shield']),disabled:false}]:[],
   _condition:'0',_attrs:{damageReduction:drs,...(o.blocks?{blocksLightsaber:true}:{})},
   takesFullDamageFromIon:o.ionFull??false,isEffectedByStun:true,
   system:{shields:{value:o.sr??0},health:{value:o.hp??100},
     defense:o.threshold===null?{}:{damageThreshold:{total:o.threshold??99}}},
   reduceCondition,changeShields,async setCondition(v){this._condition=v;},
   async safeUpdate(d){if('system.shields.value' in d)this.system.shields.value=d['system.shields.value'];}};
  Object.defineProperty(a,'condition',{get(){return this._condition;}});
  const r=await fn.call(a,{damage:20,damageType:'Energy',affectDamageThreshold:true,
    skipShields:!o.sr,skipDamageReduction:false,...opts});
  return {r,damage:cards[0]?.damage,condition:a._condition,shields:a.system.shields.value};}
const D=(value,modifier)=>modifier?{value,modifier}:{value};

// Pre-fix defect re-asserted: stacking, inverted typed test, a real
// lightsaber card (damage type only) reduced, NaN on non-numeric.
assert.equal((await run(pre,[D(3),D(2)])).damage,15);
assert.equal((await run(pre,[D(10,'Energy')])).damage,20);
assert.equal((await run(pre,[D(10,'Energy')],{damageType:'Slashing'})).damage,10);
assert.equal((await run(pre,[D(5)],{isLightsaber:true})).damage,15);
assert.ok(Number.isNaN((await run(pre,[D('abc')])).damage));

// Fixed application: max only, order-free, string values as stored.
for(const drs of [[D(3),D(2)],[D(2),D(3)],[D('3'),D('2')],[D(3),D(3),D(1)]])
  assert.equal((await run(fixed,drs)).damage,17,JSON.stringify(drs));
assert.equal((await run(fixed,[])).damage,20);
assert.equal((await run(fixed,[D(30)])).damage,0);        // DR exceeds damage
assert.equal((await run(fixed,[D(20)])).damage,0);
assert.equal((await run(fixed,[D(0),D(0)])).damage,20);
assert.equal((await run(fixed,[D(-3)])).damage,23);       // no invented floor
assert.equal((await run(fixed,[D(-3),D(-1)])).damage,21); // most beneficial
assert.equal((await run(fixed,[D('abc'),D(4)])).damage,16);
assert.equal((await run(fixed,[D(5)],{skipDamageReduction:true})).damage,20);
// Typed: matching only, most beneficial among applicable typed+untyped,
// multi-type modifier and multi-type damage split like the card types.
assert.equal((await run(fixed,[D(10,'Energy')])).damage,10);
assert.equal((await run(fixed,[D(10,'Energy')],{damageType:'Slashing'})).damage,20);
assert.equal((await run(fixed,[D(5),D(10,'Energy')])).damage,10);
assert.equal((await run(fixed,[D(5),D(10,'Energy')],{damageType:'Slashing'})).damage,15);
assert.equal((await run(fixed,[D(12),D(10,'Energy')])).damage,8);
assert.equal((await run(fixed,[D(7,'Energy'),D(10,'Energy')])).damage,10);
assert.equal((await run(fixed,[D(10,'Energy, Slashing')],{damageType:'Slashing'})).damage,10);
assert.equal((await run(fixed,[D(10,'Slashing')],{damageType:'Energy, Slashing'})).damage,10);
assert.equal((await run(fixed,[D(10,'Energy')],{damageType:''})).damage,20);
assert.equal((await run(fixed,[D(10,'energy')])).damage,20); // case-exact, as before

// Lightsaber (p.119): DR ignored, blocksLightsaber note restores it,
// legacy label kept, SR still applies even if the type would bypass.
assert.equal((await run(fixed,[D(5),D(10,'Energy')],{isLightsaber:true})).damage,20);
assert.equal((await run(fixed,[D(5)],{isLightsaber:true},{blocks:true})).damage,15);
assert.equal((await run(fixed,[D(5)],{damageType:'Lightsabers'})).damage,20);
{ const x=await run(fixed,[D(5)],{isLightsaber:true,damageType:'Slashing'},{sr:5});
  assert.deepEqual([x.damage,x.shields],[15,0]); } // SR 5 off, DR ignored, SR dropped
assert.equal((await run(fixed,[D(5)],{damageType:'Slashing'},{sr:5})).damage,15); // non-energy bypass untouched (H3)
// Weapon identity: raw canonical subtype only.
const isLightsaber=eval('('+seg(atk,'    get isLightsaber() {','\n    get type()')
  .replace('get isLightsaber()','function()')+')');
for(const [item,want] of [[{system:{subtype:'Lightsabers'}},true],
    [{system:{subtype:'Advanced Melee Weapons'}},false],
    [{system:{subtype:'Exotic Melee Weapons',treatedAsSubtype:'Lightsabers'}},false],
    [{system:{}},false],[undefined,false],
    [{name:'Lightsaber',system:{subtype:'Pistols'}},false]])
  assert.equal(isLightsaber.call({item}),want,JSON.stringify(item));
// applyAttack threads the flag (and only a real true) from the card JSON.
{ let seen=[]; const target={uuid:'u',applyDamage:async o=>seen.push(o),applyHealing:async()=>{}};
  const summaries=[{uuid:'u',damage:9,damageType:'Energy',isLightsaber:true,result:'Hit'},
                   {uuid:'u',damage:9,damageType:'Energy',result:'Hit'}];
  const $=()=>({data:k=>k==='type'?'damage':summaries});
  const game={actors:[target]}, canvas={tokens:{placeables:[]}};
  const applyAttack=eval('('+seg(swse,'const applyAttack = async (event) => {','\nHooks.on(')
    .replace('const applyAttack = ','').replace(/;?\s*$/,'')+')');
  await applyAttack({currentTarget:{}});
  assert.deepEqual(seen.map(o=>o.isLightsaber),[true,false]);
  assert.deepEqual(seen.map(o=>[o.damage,o.damageType,o.affectDamageThreshold]),[[9,'Energy',true],[9,'Energy',true]]); }

// SR before DR (p.161), already the code order, pinned by the shield-drop
// test seeing pre-DR damage; SR equality conflict left as found.
{ let x=await run(fixed,[D(10)],{damage:6},{sr:5});
  assert.deepEqual([x.damage,x.shields],[0,0]); // 6>SR5 drops it, then DR
  x=await run(fixed,[D(3),D(2)],{},{sr:5}); assert.deepEqual([x.damage,x.shields],[12,0]);
  x=await run(fixed,[],{damage:5},{sr:5}); assert.deepEqual([x.damage,x.shields],[0,5]); }
// Neighbours: threshold equality on post-DR amount (raw-vs-post open),
// stun halved since v14test64 (lane AN), 0-threshold edge unchanged.
assert.equal((await run(fixed,[D(3),D(2)],{damage:18},{threshold:15})).condition,'-1'); // 15 = threshold
assert.equal((await run(fixed,[D(3),D(2)],{damage:17},{threshold:15})).condition,'0');
{ const x=await run(fixed,[D(5)],{damage:20,damageType:'Energy (Stun)'},{threshold:15});
  assert.deepEqual([x.damage,x.condition],[7,'-2']); } // post-DR 15, halved
assert.equal((await run(fixed,[D(30)],{damage:20},{threshold:0})).condition,'-1');

// Display = application, character and vehicle same code path.
const code=[seg(util,'export function unique','\nexport function notEmpty'),
 seg(util,'export function toBoolean','\nexport function resolveAttackRange'),
 seg(util,'export function resolveValueArray','\nexport function getVariableFromActorData'),
 seg(util,'export function getVariableFromActorData','\n/**\n *\n * @param types'),
 seg(util,'export function changeTypeOf','\nexport function getEntityFromCompendiums')
].join('\n').replaceAll('export function','function');
const U=eval('(()=>{'+code+';return {resolveValueArray,reduceArray};})()');
assert.equal(U.reduceArray('SUM',[{value:3,mode:2},{value:2,mode:2}],null),5); // old display
function defAttrs({entity,attributeKey,reduce}){
 const keys=Array.isArray(attributeKey)?attributeKey:[attributeKey];
 if(Array.isArray(reduce)) return {SUM:entity?._attrs?.[keys[0]]??0,SUMMARY:'',MAPPED:{}};
 const v=entity?._attrs?.[keys[0]];
 if(reduce==='FIRST') return v;
 if(reduce==='SUM'||reduce==='MAX') return v??0;
 if(reduce==='VALUES'||reduce==='NUMERIC_VALUES') return v===undefined?[]:[v];
 if(reduce==='OR'||reduce==='AND') return !!v;
 return v??[];
}
const DefenseFunctions=new Function('getInheritableAttribute','equippedItems','resolveValueArray','toNumber','damageReductionDisplay','CONFIG','game',
 seg(defs,'export class DefenseFunctions').replace('export ','')+'\nreturn DefenseFunctions;')(
 defAttrs,a=>a._armor??[],U.resolveValueArray,toNumber,damageReductionDisplay,
 {SWSE:{Defense:{defense:{fortitude:{ability:'con',droidAbility:'str'},
  reflex:{ability:'dex',droidAbility:'dex'},will:{ability:'wis',droidAbility:'wis'}}}}},
 {settings:{get:()=>false},user:{name:'GM'}});
function defRun(type,drs){
 const sys=Object.create(DefenseFunctions.prototype);
 sys.defense=type==='vehicle'?{ref:{value:18},fort:{value:14},will:{value:10},reff:{value:16},special:'',dr:9}
  :{damageThreshold:{misc:0}};
 sys.overrides={};
 sys.abilities={str:{mod:0},dex:{mod:2},con:{mod:1},int:{mod:0},wis:{mod:3},cha:{mod:0}};
 const a={type,system:sys,_attrs:{damageReduction:drs},_armor:[],items:[],itemTypes:{armor:[]},
  effects:[],heroicLevel:type==='vehicle'?0:2,isDroid:false,isFollower:false,ignoreCon:()=>false,
  resolved:{},setResolvedVariable(k,v){this.resolved[k]=v;},carriedWeight:0,strainCapacity:50,
  getTraitAttributesByKey:()=>[],async safeUpdate(){}};
 sys.parent=a;
 type==='vehicle'?sys._prepareVehicleDefenseDerivedData():sys._prepareDefenseDerivedData();
 return sys.defense;
}
for(const type of ['character','vehicle']){
 assert.equal(defRun(type,[]).damageReduction,0,type);
 assert.equal(defRun(type,[D(3),D(2)]).damageReduction,3,type);
 assert.equal(defRun(type,[D(5),D(10,'Energy')]).damageReduction,'5 (10 vs Energy)',type);
 assert.equal(defRun(type,[D(10,'Energy')]).damageReduction,'0 (10 vs Energy)',type);
 assert.equal(defRun(type,[D(12),D(10,'Energy')]).damageReduction,12,type); // typed never wins
 assert.equal(defRun(type,[D(5),D(10,'Energy'),D(8,'Slashing')]).damageReduction,
   '5 (10 vs Energy, 8 vs Slashing)',type);
 // displayed numbers are exactly what applyDamage subtracts
 const drs=[D(5),D(10,'Energy')];
 assert.equal((await run(fixed,drs)).damage,20-10);
 assert.equal((await run(fixed,drs,{damageType:'Slashing'})).damage,20-5);
}
assert.equal(defRun('vehicle',[D(3)]).dr,9); // stored dr untouched/unapplied (slice 6)
console.log('lane AL (DR single most beneficial) PASS');
