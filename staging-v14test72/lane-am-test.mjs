// Lane AM v14test63: targeted range penalty + Accurate (core p.129;
// official errata pp.126-127; audit G6/G3, fix-plan slice 4). Executes the
// ACTUAL rangePenalty/getDistanceModifier/resolve/makeVariantRoll/toTarget/
// getRangeModifierBlock/isAccurate/isInaccurate, util resolveAttackRange/
// appendNumericTerm/getDistance and the real config grids; only Foundry
// dice/Roll/canvas/dialog boundaries and fixtures stubbed. The unmodified
// tree was probed before the edit (every targeted band totalled the
// unpenalized 17; accurate Short penalty -2 in one resolver and labelled
// point-blank in another; manual choices past point-blank and melee all
// out of range, cancelled point-blank; out-of-grid resolveAttackRange
// threw); the pre-fix build below re-asserts the load-bearing parts.
import assert from 'node:assert'; import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
async function buildAll(root, transform=(a,u)=>[a,u]){
 const src=p=>fs.readFileSync(path.join(root,p),'utf8');
 let atk=src('swse/module/actor/attack/attack.mjs'), util=src('swse/module/common/util.mjs');
 [atk,util]=transform(atk,util);
 const seg=(x,a,b)=>{const i=x.indexOf(a),j=b?x.indexOf(b,i):x.length;assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
 String.prototype.titleCase ??= function(){return this.toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase())};
 let mode; globalThis.game={settings:{get:()=>mode}};
 const {SWSE}=await import(path.join(root,'swse/module/common/config.mjs'));
 class OperatorTerm{constructor({operator}){this.operator=operator;this.options={};}}
 class NumericTerm{constructor({number,options={}}){this.number=number;this.options=options;}}
 class Die{constructor(o){Object.assign(this,o);this.options=o.options||{};}}
 const foundry={dice:{terms:{OperatorTerm,NumericTerm,Die}}};
 const Roll={fromTerms(terms){let total=0,op='+';
   for(const t of terms){if(t.operator){op=t.operator;continue;}
     const v=t.number??t.value??0; total=op==='-'?total-v:op==='*'?total*v:total+v; op='+';}
   return {terms,total,_total:total,dice:terms.filter(t=>t.faces),async roll(){}};}};
 class RM{constructor(){this.choices=[];} static createOption(){return new RM();}
   addChoice(c){this.choices.push(c);} hasChoices(){return this.choices.length>0;}}
 class RMC{constructor(display,value,selected){Object.assign(this,{display,value,selected});}}
 const isMiss=eval('('+seg(atk,'    static isMiss(','\n    get ammunition')
   .replace('static isMiss(attackRoll, defense, autohit, autoMiss)','function(attackRoll, defense, autohit, autoMiss)')+')');
 const Attack={isMiss,TARGET_TYPES:{SINGLE_TARGET:'SINGLE_TARGET'}};
 let selectChoice, selectSeen;
 const selectOption=async(items)=>{selectSeen=items;return typeof selectChoice==='function'?selectChoice(items):selectChoice;};
 let canvasStub={tokens:{placeables:[]},grid:{sizeX:100,sizeY:100}};
 const getDistance=eval('('+seg(util,'export function getDistance','\n\nexport function mergeColor')
   .replace('export function getDistance','function getDistance')+')');
 const fn=new Function('CONFIG','SWSE','RollModifier','RollModifierChoice','Attack','getInheritableAttribute',
   'd20Result','ui','foundry','Roll','selectOption','canvas','getDistance',`
  ${seg(atk,'export const outOfRange','\n').replace('export ','')}
  ${seg(util,'export function resolveAttackRange','\n\nexport function handleExclusiveSelect').replace('export ','')}
  ${seg(util,'export function plus(','\nfunction generateUUID').replaceAll('export function','function')}
  ${seg(atk,'function toTarget(','\n/**\n *\n * @param attack Attack')}
  const resolve=${seg(atk,'    async resolve(changes = []) {','\n    processDamage').replace('async resolve(changes = [])','async function(changes = [])')};
  const rangePenalty=${seg(atk,'    rangePenalty(distance) {','\n    get meleeRange').replace('rangePenalty(distance)','function(distance)')};
  const getDistanceModifier=${seg(atk,'    async getDistanceModifier(actor, location) {','\n    /**\n     * gets the actors targeted').replace('async getDistanceModifier(actor, location)','async function(actor, location)')};
  const makeVariantRoll=${seg(atk,'    makeVariantRoll(rollResult, context) {','\n}\n\n\n/**').replace('makeVariantRoll(rollResult, context)','function(rollResult, context)')};
  const uiBlock=${seg(atk,'    getRangeModifierBlock() {','\n    get effectiveRange').replace('getRangeModifierBlock()','function()')};
  return {rangePenalty,resolveAttackRange,uiBlock,toTarget,toTargets,resolve,getDistanceModifier,makeVariantRoll,appendNumericTerm,plus,minus};`);
 const built=fn({SWSE},SWSE,RM,RMC,Attack,()=>[],r=>r.terms.find(t=>t.faces===20).value,
   {notifications:{warn(){}}},foundry,Roll,selectOption,canvasStub,getDistance);
 const getter=(name,end)=>{const g=seg(atk,`    get ${name}() {`,end);
   return specials=>new Function('getInheritableAttribute','item',
     'return ('+g.replace(`get ${name}()`,'function()')+').call({item})')
     (({attributeFilter})=>specials.map(value=>({value})).filter(attributeFilter),{name:'Accurate Inaccurate Name'});};
 return {...built,SWSE,atk,util,Roll,foundry,canvas:canvasStub,
   isAccurateOf:getter('isAccurate','\n    get isInaccurate'),
   isInaccurateOf:getter('isInaccurate','\n    get attackOptionHTML'),
   setMode:m=>mode=m,setSelect:c=>selectChoice=c,seen:()=>selectSeen};
}
function mkSelf(B,targets,o={}){
 const die=(v,f=20)=>({faces:f,value:v,options:{},results:[{result:v}]});
 const num=(n,flavor,prereqs)=>({number:Math.abs(n),options:{flavor,...(prereqs?{prerequisites:prereqs}:{})}});
 const op=s=>({operator:s,options:{}});
 let terms=[die(o.d20??12)];
 if(o.bonus) terms.push(op(o.bonus<0?'-':'+'),num(o.bonus,'Base Attack Bonus'));
 for(const [n,req] of o.conditional||[]) terms.push(op('+'),num(n,'Conditional',[{type:'RANGE',requirement:req}]));
 const A=B.Roll.fromTerms(terms); const D=B.Roll.fromTerms([die(3,6)]);
 return {range:o.range||'Pistols',effectiveRange:o.range||'Pistols',isAccurate:!!o.accurate,isInaccurate:!!o.inaccurate,
  defaultRange:o.defaultRange,rangeDamageModifiers:[],rangeAttackModifiers:[],
  ammunitionShortfall:()=>null,async targetedActors(){return targets;},
  attackRoll:A,damageRoll:D,isAutomaticMiss:v=>v===1,isCritical:(v,auto)=>o.critical??(v===20),
  targetType:{criticalHitEnabled:true,type:o.area?'AREA':'SINGLE_TARGET'},
  processDamage:(c,d)=>d,makeVariantRoll:B.makeVariantRoll,rangePenalty:B.rangePenalty,
  type:'Energy',notes:[],actor:{id:'a1'},item:{name:'W'},
  async getDistanceModifier(a,location){return location.manual?B.getDistanceModifier.call(this,a,location):B.rangePenalty.call(this,location.distance);},
  async reduceAmmunition(){this.ammo=(this.ammo??0)+1;}};
}
const actor=(name='T',ref=10)=>({name,uuid:'Actor.'+name,system:{defense:{reflex:{total:ref}}}});

// Pre-fix rebuild: drop the penalty at the variant call and the accurate
// exemption, restore the point-blank relabel and penalty-as-distance manual.
const P=await buildAll(here,(a,u)=>{
 a=a.replace(', rangePenalty: penalty}','}')
    .replace("const penalty = rangeDescription === 'short' && this.isAccurate\n            ? 0 : SWSE.Combat.rangePenalty[rangeDescription] || 0;",
             "const penalty = SWSE.Combat.rangePenalty[rangeDescription] || 0;")
    .replace('value: entry[0],','value: CONFIG.SWSE.Combat.rangePenalty[entry[0]],')
    .replace('distance = range[selected]?.low;','distance = selected;');
 u=u.replace('if (!resolvedRange) {',"if (resolvedRange === 'short' && accurate) { return \"point-blank\"; }\n    if (!resolvedRange) {");
 return [a,u];});
const B=await buildAll(here);
const run=(X,targets,o={})=>X.resolve.call(mkSelf(X,targets,o));
const one=(d,ref=10)=>[{actors:[actor('T',ref)],location:{distance:d}}];
const penTerms=r=>r.terms.filter(t=>t.options?.flavor==='Range Penalty');

for(const d of [10,30,50,70]){
 const r=await run(P,one(d),{bonus:5});
 assert.equal(r.rangeBreakdown[0].attack.total,17,`pre-fix unpenalized ${d}`);}
assert.deepEqual(P.rangePenalty.call({range:'Pistols',isAccurate:true},30),{penalty:-2,range:'Short'});
assert.equal(P.resolveAttackRange('Pistols',30,true,false),'point-blank');
P.setSelect('-2'); assert.equal((await P.getDistanceModifier.call(mkSelf(P,[]),{id:'x'}, {})).range,'Out Of Range');

// Every real grid band, both edges: penalty is the config penalty, label kept.
for(const [grid,bands] of Object.entries(B.SWSE.Combat.range))
 for(const [band,{low,high}] of Object.entries(bands))
  for(const d of [low,high]){
   const r=B.rangePenalty.call({range:grid},d);
   assert.equal(r.range.toLowerCase(),band,`${grid} ${d}`);
   assert.equal(r.penalty,B.SWSE.Combat.rangePenalty[band]||0,`${grid} ${d}`);
   assert.equal(B.resolveAttackRange(grid,d,false,false),band);}
assert.equal(B.resolveAttackRange('Pistols',81,false,false),'out of range'); // was a throw
assert.equal(B.resolveAttackRange('Exotic Weapons',10,false,false),0); // exotic untouched
assert.throws(()=>B.rangePenalty.call({range:'Exotic Weapons'},10)); // disclosed, unchanged

// Targeted totals: exactly once, card total = target adjusted roll, damage clean.
const expect=[[10,'Point-blank',17,0],[30,'Short',15,1],[50,'Medium',12,1],[70,'Long',7,1],[81,'Out Of Range',17,0]];
for(const [d,label,total,n] of expect){
 const r=await run(B,one(d),{bonus:5}),b=r.rangeBreakdown[0];
 assert.deepEqual([b.range,b.attack.total,b.targets[0].adjustedAttackRoll,b.damage.total],[label,total,total,3],`${d}`);
 assert.equal(penTerms(b.attack).length,n); assert.equal(penTerms(b.damage).length,0);
 assert.equal(r.attack.total,17);} // untargeted base roll never penalized
assert.equal((await run(B,one(50,14),{bonus:5})).rangeBreakdown[0].targets[0].result,'Miss'); // 12<14, pre-fix Hit
assert.equal((await run(B,one(50,12),{bonus:5})).rangeBreakdown[0].targets[0].result,'Hit');
// Same range reused once; different ranges independent; base terms unmutated.
let self=mkSelf(B,[{actors:[actor('A')],location:{distance:50}},{actors:[actor('C')],location:{distance:55}},
 {actors:[actor('D')],location:{distance:70}}],{bonus:5});
let r=await B.resolve.call(self);
assert.deepEqual(r.rangeBreakdown.map(b=>[b.range,b.attack.total,b.targets.length]),[['Medium',12,2],['Long',7,1]]);
assert.equal(penTerms(r.rangeBreakdown[0].attack).length,1);
assert.equal(self.attackRoll.terms.length,3); assert.equal(self.ammo,1);
// Neighbouring modifiers: conditional band terms, crit, auto-miss, area.
r=await run(B,one(50),{bonus:5,conditional:[[2,'medium'],[9,'long']]});
assert.equal(r.rangeBreakdown[0].attack.total,14);
r=await run(B,one(70,99),{bonus:5,d20:20});
assert.deepEqual([r.rangeBreakdown[0].attack.total,r.rangeBreakdown[0].targets[0].result],[15,'Critical Hit!']);
r=await run(B,one(30),{bonus:5,d20:1});
assert.equal(r.rangeBreakdown[0].targets[0].result,'Automatic Miss');
r=await run(B,one(70),{bonus:5,area:true});
assert.equal(r.rangeBreakdown[0].targets[0].result,'Miss'); // penalized 7, area floor not met
r=await run(B,one(50,20),{bonus:5,area:true});
assert.equal(r.rangeBreakdown[0].targets[0].result,'Half Damage');
r=await run(B,[],{bonus:5});
assert.deepEqual([r.rangeBreakdown[0].range,r.rangeBreakdown[0].attack.total,r.rangeBreakdown[0].targets],['Untargeted',17,[]]);
r=await run(B,one(1),{bonus:5,range:'Melee Weapons'});
assert.deepEqual([r.rangeBreakdown[0].range,r.rangeBreakdown[0].attack.total],['Melee',17]);

// Accurate: no short penalty, Short kept, no point-blank term, later bands normal.
assert.deepEqual(B.rangePenalty.call({range:'Pistols',isAccurate:true},30),{penalty:0,range:'Short'});
assert.equal(B.resolveAttackRange('Pistols',30,true,false),'short');
r=await run(B,one(30),{accurate:true,conditional:[[1,'point-blank'],[2,'short']]});
assert.deepEqual([r.rangeBreakdown[0].range,r.rangeBreakdown[0].attack.total],['Short',14]); // 12+2, not +1, no penalty
for(const [d,total] of [[50,12],[70,7]])
 assert.equal((await run(B,one(d),{bonus:5,accurate:true})).rangeBreakdown[0].attack.total,total);
const ui=B.uiBlock.call({effectiveRange:'Pistols',isAccurate:true,isInaccurate:false,defaultRange:'short',
 rangeDamageModifiers:[],rangeAttackModifiers:[]})[0].choices;
assert.ok(ui[1].display.startsWith('Short,')&&ui[1].selected&&ui[1].value.attack==='+0');
// Inaccurate: long out however rolled; medium penalized; both flags compose.
for(const o of [{bonus:5},{bonus:5,d20:20},{bonus:5,area:true}]){
 r=await run(B,one(70),{...o,inaccurate:true});
 assert.equal(r.rangeBreakdown[0].targets[0].result,'Out of Range');}
assert.equal((await run(B,one(50),{bonus:5,inaccurate:true})).rangeBreakdown[0].attack.total,12);
assert.deepEqual(B.rangePenalty.call({range:'Pistols',isAccurate:true,isInaccurate:true},30),{penalty:0,range:'Short'});
assert.equal(B.rangePenalty.call({range:'Pistols',isAccurate:true,isInaccurate:true},70).range,'Out Of Range');

// Manual no-token path through the actual dialog boundary (string values).
for(const [choice,label,penalty] of [['point-blank','Point-blank',0],['short','Short',-2],['medium','Medium',-5],['long','Long',-10]]){
 B.setSelect(choice);
 assert.deepEqual(await B.getDistanceModifier.call(mkSelf(B,[]),{id:'x'},{}),{penalty,range:label});}
assert.deepEqual(B.seen().map(o=>o.value),['point-blank','short','medium','long']);
B.setSelect('short');
assert.deepEqual(await B.getDistanceModifier.call(mkSelf(B,[],{accurate:true}),{id:'x'},{}),{penalty:0,range:'Short'});
B.setSelect('long');
assert.equal((await B.getDistanceModifier.call(mkSelf(B,[],{inaccurate:true}),{id:'x'}, {})).range,'Out Of Range');
B.setSelect(null);
assert.equal((await B.getDistanceModifier.call(mkSelf(B,[]),{id:'x'}, {})).range,'Out Of Range'); // cancelled
assert.deepEqual(await B.getDistanceModifier.call(mkSelf(B,[],{range:'Melee Weapons'}),{id:'x'},{}),{penalty:0,range:'Melee'});
// Manual choice reaches the card total too.
B.setSelect('medium');
r=await run(B,[{actors:[actor()],location:{manual:true}}],{bonus:5});
assert.deepEqual([r.rangeBreakdown[0].range,r.rangeBreakdown[0].attack.total],['Medium',12]);
// Token path: existing centre-to-location geometry unchanged (Matt T2).
B.canvas.tokens.placeables=[{actor:{id:'a1'},center:{x:50,y:50}}];
assert.deepEqual(await B.getDistanceModifier.call(mkSelf(B,[]),{id:'a1'},{x:30.5,y:0.5}),{penalty:-2,range:'Short'});
B.canvas.tokens.placeables=[];
// Half-range homebrew setting through the real config getter.
B.setMode('halfRange');
assert.deepEqual(B.rangePenalty.call({range:'Pistols'},30),{penalty:-5,range:'Medium'});
assert.deepEqual(B.rangePenalty.call({range:'Pistols',isAccurate:true},15),{penalty:0,range:'Short'});
B.setMode(undefined);

// Flag identity: the item's special change only, case-insensitive, never name.
for(const v of ['accurate','Accurate',' Accurate: noted']) assert.ok(B.isAccurateOf([v]),v);
for(const v of ['inaccurate','Inaccurate']) {assert.ok(!B.isAccurateOf([v])); assert.ok(B.isInaccurateOf([v]));}
assert.ok(!B.isAccurateOf(['accurately made'])); assert.ok(!B.isAccurateOf([]));
assert.ok(!B.isAccurateOf([5,null])); assert.ok(!B.isInaccurateOf(['Accurate']));
// Static pins: one penalty site, damage variant clean, dialog block dead as found.
assert.equal(B.atk.split('rangePenalty: penalty').length-1,1);
assert.ok(B.atk.includes('this.makeVariantRoll(damageRoll, {range: range})'));
const del=fs.readFileSync(path.join(here,'swse/module/actor/attack/attackDelegate.mjs'),'utf8');
assert.equal(del.split('populateItemStats').length-1,1); // definition only, no caller
assert.ok(!B.util.includes('return "point-blank"'));
console.log('lane-am-test PASS');
