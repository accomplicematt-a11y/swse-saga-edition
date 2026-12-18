// Lane AK v14test61: OUT numeric state (core pp.148-149; audit D6/B3/B14,
// T29, fix-plan slice 2). Executes the ACTUAL util maths (toNumber,
// conditionModifier, resolveValueArray/resolveExpression, reduceArray),
// SkillFunctions._prepareSkillDerivedData, AbilityFunctions.
// _prepareAbilityDerivedData, the actor grapple getter, attack
// #getConditionModifier and DefenseFunctions preparers; only Foundry
// globals, fixtures and inheritable-attribute collection stubbed (the
// grapple/attack stubs feed fixture changes through the actual
// reduceArray). Pre-fix builds reverse exactly the shipped changes; the
// unmodified tree was also probed before the edit (skill OUT "10 + OUT",
// ability roll 4 at every step, grapple OUT 11 = condition 0).
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const util=src('./swse/module/common/util.mjs'), cfg=src('./swse/module/common/config.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=b?x.indexOf(b,i):x.length;assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
String.prototype.titleCase ??= function(){return this.replace(/\b\w/g,c=>c.toUpperCase())};
Array.prototype.distinct ??= function(){return [...new Set(this)]};
const code=[
 seg(util,'export function unique','\nexport function notEmpty'),
 seg(util,'export function toBoolean','\nexport function resolveAttackRange'),
 seg(util,'export function resolveValueArray','\nexport function getVariableFromActorData'),
 seg(util,'export function getVariableFromActorData','\n/**\n *\n * @param types'),
 seg(util,'export function changeTypeOf','\nexport function getEntityFromCompendiums')
].join('\n').replaceAll('export function','function');
const U=eval('(()=>{'+code+';return {toNumber,conditionModifier,resolveValueArray,resolveExpression,reduceArray};})()');
const TRACK=[0,'-1','-2','-5','-10','OUT'], NUM=[0,-1,-2,-5,-10,0];

// Helper: every track step numeric, OUT 0 (no invented penalty), the
// no-effect 0 and stored "0" alike; toNumber pass-through NOT changed.
TRACK.forEach((c,i)=>assert.equal(U.conditionModifier(c),NUM[i],''+c));
assert.equal(U.conditionModifier('0'),0); assert.equal(U.conditionModifier(undefined),0);
assert.equal(U.conditionModifier(null),0); assert.equal(U.toNumber('OUT'),'OUT');
// Status definitions untouched: track, half speed at -10, helpless flag.
assert.ok(cfg.includes('SWSE.conditionTrack = ["0", "-1", "-2", "-5", "-10", "OUT"]'));
assert.ok(cfg.includes('changes: [{key: "condition", value:"-10"}, {key: "speedMultiplier", value: "0.5"}]'));
assert.ok(cfg.includes('changes: [{key: "condition", value:"OUT"}, {key: "dexterityMax", value: "0"}, {key: "dexterityMaxBonus", value: "0"}]'));
// Health schema really has no condition field (the old read was dead).
assert.ok(!src('./swse/module/actor/data/templates/health.mjs').includes('condition'));
// npc-sheet.hbs {{condition}} rolls are a dead template: no module code
// references it and npc actors route to actor-sheet.hbs, so no live
// formula can carry OUT from it (disclosed, not churned).
const sheet=src('./swse/module/actor/actor-sheet.mjs');
assert.ok(!sheet.includes('npc-sheet'));
assert.match(sheet,/type === 'npc'\) \{\s+return `\$\{path\}\/actor-sheet\.hbs`/);

// ---- Skills (D6). Half level 2 + Dex 3 + trained 5 = 10 before condition.
const skillsSrc=src('./swse/module/actor/data/templates/skills.mjs');
assert.equal(skillsSrc.split('v14test61:').length-1,1);
function skillRun(condition,{prefix=false,bonuses=[]}={}){
 let s=skillsSrc.slice(skillsSrc.indexOf('export class SkillFunctions')).replace('export class','class');
 if(prefix){ s=s.replace('const condition = conditionModifier(actor.condition);',
                         'const condition = actor.condition ?? 0;');
   assert.ok(!s.includes('conditionModifier(actor')); }
 const C=new Function('getInheritableAttribute','defaultAttributes','getGroupedSkillMap','NEW_LINE','skillDetails','skills','resolveValueArray','toNumber','conditionModifier','generateArmorCheckPenalties','DEFAULT_SKILL','game',
  s+'; return SkillFunctions;')(
  ({attributeKey,reduce})=>attributeKey==='skillBonus'?bonuses:reduce==='SUM'?0:[],
  [],()=>undefined,'\n',{Acrobatics:{ability:'dex',uut:true,acp:false}},
  ()=>['Acrobatics'],U.resolveValueArray,U.toNumber,U.conditionModifier,()=>0,
  {value:0,trained:false,acp:false},{settings:{get:()=>false}});
 const sys=Object.create(C.prototype);
 sys.level={value:4}; sys.classLevel={}; sys.abilities={dex:{mod:3},int:{mod:0}};
 sys.skills={Acrobatics:{ability:'dex',manualBonus:0,trained:true,value:0}};
 const actor={type:'character',system:sys,condition,carriedWeight:0,heavyLoad:10,itemTypes:{class:[]},
  resolvedVariables:new Map(),resolvedLabels:new Map(),resolvedNotes:new Map(),
  getAbilitySkillBonus:()=>0,cleanSkillName:k=>sys.cleanSkillName(k),isForceSensitive:false};
 sys.parent=actor; sys._prepareSkillDerivedData({skills:['Acrobatics'],groupedSkillMap:new Map()});
 return {sys,actor,sk:sys.skills.Acrobatics};
}
// Pre-fix defect: numeric steps happened to resolve, OUT concatenated.
assert.equal(skillRun('-5',{prefix:true}).sk.value,5);
assert.equal(skillRun('OUT',{prefix:true}).sk.value,'10 + OUT');
assert.equal(skillRun('OUT',{prefix:true}).actor.resolvedVariables.get('@Acrobatics'),'1d20 + 10 + OUT');
assert.deepEqual(skillRun('OUT',{prefix:true,bonuses:['Acrobatics (Jump):2']}).sk.situationalSkills.map(x=>x.value),['10 + OUT2']);
// Fixed: all steps numeric, OUT exactly the condition-0 total.
TRACK.forEach((c,i)=>{ const r=skillRun(c);
 assert.equal(typeof r.sk.value,'number',''+c); assert.equal(r.sk.value,10+NUM[i],''+c);
 assert.equal(r.actor.resolvedVariables.get('@Acrobatics'),'1d20 + '+(10+NUM[i])); });
assert.equal(skillRun('0').sk.value,10);
assert.equal(skillRun('OUT').sk.value,skillRun(0).sk.value);
assert.match(skillRun('-5').sk.title,/Condition Modifier: -5/);
assert.ok(!skillRun('OUT').sk.title.includes('OUT')); // 0 row filtered like any 0
assert.deepEqual(skillRun('OUT',{bonuses:['Acrobatics (Jump):2']}).sk.situationalSkills.map(x=>x.value),[12]);
assert.deepEqual(skillRun('-5',{bonuses:['Acrobatics (Jump):2']}).sk.situationalSkills.map(x=>x.value),[7]);

// ---- Ability checks (B3). Str 18 (mod 4), Wis 14 (mod 2).
const abSrc=src('./swse/module/actor/data/templates/abilities.mjs');
assert.equal(abSrc.split('v14test61:').length-1,1);
const gi=util.indexOf('export function getLongKey(key) {');
const getLongKey=new Function(util.slice(gi,util.indexOf('\n}\n',gi)+2).replace('export function','function')+'; return getLongKey;')();
function abRun(condition,{prefix=false,type='character'}={}){
 let cls=abSrc.slice(abSrc.indexOf('export class AbilityFunctions')).replace('export class','class');
 if(prefix){ cls=cls.replace('conditionModifier(actor.condition)','(this.health.condition ?? 0)')
                     .replace(' + "MOD",\n                ability.mod,',' + "MOD",\n                totalModifiers,');
   assert.ok(cls.includes('this.health.condition')); }
 const C=new Function('getInheritableAttribute','getLongKey','resolveValueArray','conditionModifier','CONFIG','game',
  cls+'; return AbilityFunctions;')(({reduce})=>reduce==='SUM'?0:[],getLongKey,U.resolveValueArray,U.conditionModifier,
  {SWSE:{Abilities:{abilitiesShort:{str:'Str',dex:'Dex',con:'Con',int:'Int',wis:'Wis',cha:'Cha'}}}},{settings:{get:()=>'Manual'}});
 const actor={type,isDroid:false,condition,baseAttackBonus:5,grapple:11,resolvedVariables:new Map(),
  setResolvedVariable(k,v){this.resolvedVariables.set(k,v);}};
 const a=()=>({base:10,customBonus:0,skip:false});
 const sys=Object.assign(new C(),{parent:actor,settings:{attributeGeneration:'Manual'},health:{},darkside:{value:0},
  abilities:{str:{base:18,customBonus:0},dex:a(),con:a(),int:a(),wis:{base:14,customBonus:0},cha:a()}});
 sys._prepareAbilityDerivedData(); return {sys,actor};
}
// Pre-fix defect: NO step penalised the check (dead health.condition).
for(const c of TRACK) assert.equal(abRun(c,{prefix:true}).sys.abilities.str.roll,4,''+c);
// Fixed: sheet roll and @STRROLL carry the penalty, OUT = 0 step; the
// plain modifier and @XMOD never move, so skills/attacks/defenses (which
// add condition themselves) and pack @XMOD changes cannot double-count.
TRACK.forEach((c,i)=>{ const r=abRun(c);
 assert.equal(r.sys.abilities.str.roll,4+NUM[i],''+c);
 assert.equal(r.sys.abilities.str.mod,4);
 assert.equal(r.actor.resolvedVariables.get('@STRMOD'),4);
 assert.equal(r.actor.resolvedVariables.get('@WISMOD'),2);
 assert.equal(r.actor.resolvedVariables.get('@STRSCORE'),18);
 assert.ok(r.actor.resolvedVariables.get('@STRROLL').endsWith(''+(4+NUM[i]))); });
assert.equal(abRun('OUT').sys.abilities.str.roll,abRun(0).sys.abilities.str.roll);
assert.equal(abRun('-5').actor.resolvedVariables.get('@STRROLL'),'1d20 + -1');
assert.equal(abRun('-5',{type:'vehicle'}).sys.abilities.str.roll,-1); // vehicle prepare too
assert.equal(abRun(undefined).sys.abilities.str.roll,4);
// Pack-consumer shapes through the actual expression engine at -5:
// power count MAX(@WISMOD,1), defense-substitution difference and a
// skill-bonus @CHAMOD all read the plain modifier, unchanged from pre-fix.
{ const r=abRun('-5'), pre=abRun('-5',{prefix:true});
  for(const e of ['MAX(@WISMOD,1)','MAX(@STRMOD, @WISMOD) - @WISMOD','@STRMOD'])
    assert.equal(U.resolveExpression(e,r.actor),U.resolveExpression(e,pre.actor),e);
  assert.equal(U.resolveExpression('MAX(@WISMOD,1)',r.actor),2); }

// ---- Grapple (B14): already correct for the regular track, pinned as-is.
// BAB 5 + max(Str 4, Dex 3) + grappleBonus 2 = 11. Actual reduceArray SUM
// returns "OUT" for the single helpless change, so the existing guard fires.
assert.equal(U.reduceArray('SUM',[{value:'OUT',mode:2}],null),'OUT');
assert.equal(U.reduceArray('SUM',[{value:'-5',mode:2}],null),-5);
const actorSrc=src('./swse/module/actor/actor.mjs');
const gtext=seg(actorSrc,'    get grapple() {','\n    get fightingSpace');
function grappleRun(condition){
 const changes={condition:condition===null?[]:[{key:'condition',value:condition,mode:2}],
  grappleBonus:[{value:'2',mode:2}],grappleSizeModifier:[{value:'0',mode:2}]};
 const getInheritableAttribute=({attributeKey,reduce})=>U.reduceArray(reduce,JSON.parse(JSON.stringify(changes[attributeKey]??[])),null);
 const obj=eval('((getInheritableAttribute)=>({'+gtext+'}))')(getInheritableAttribute);
 return Object.assign(obj,{getCached:(k,f)=>f(),baseAttackBonus:5,attributes:{str:{mod:4},dex:{mod:3}}}).grapple;
}
[null,'0','-1','-2','-5','-10','OUT'].forEach((c,i)=>
 assert.equal(grappleRun(c),11+[0,0,-1,-2,-5,-10,0][i],''+c));

// ---- Neighbours already OUT->0, executed, not churned.
// Attack #getConditionModifier (FIRST).
const atk=src('./swse/module/actor/attack/attack.mjs');
const atext=seg(atk,'    #getConditionModifier(operator) {','\n    #resolveAttributeModifier');
function atkRun(c){
 const getInheritableAttribute=({reduce})=>U.reduceArray(reduce,c===null?[]:[{value:c,mode:2}],null);
 return eval('((getInheritableAttribute,toNumber)=>('+atext.replace('#getConditionModifier(operator)','function(operator)')+'))')
  (getInheritableAttribute,U.toNumber)({});
}
[null,'0','-1','-2','-5','-10','OUT'].forEach((c,i)=>
 assert.equal(atkRun(c),[0,0,-1,-2,-5,-10,0][i],''+c));
// Defenses, character and vehicle preparers with the actual maths:
// condition stays the string "-5" in the bonus rows but totals are
// numeric; OUT totals equal condition 0. Fixture shape follows lane I.
const defs=src('./swse/module/actor/data/templates/defenses.mjs');
function defAttrs({entity,attributeKey,reduce}){
 const keys=Array.isArray(attributeKey)?attributeKey:[attributeKey];
 if(Array.isArray(reduce)) return {SUM:entity?._attrs?.[keys[0]]??0,SUMMARY:'',MAPPED:{}};
 const v=entity?._attrs?.[keys[0]];
 if(reduce==='FIRST') return v;
 if(reduce==='SUM'||reduce==='MAX') return v??0;
 if(reduce==='VALUES'||reduce==='NUMERIC_VALUES') return v===undefined?[]:[v];
 if(reduce==='OR'||reduce==='AND') return !!v;
 return [];
}
const damageReductionDisplay=new Function('toNumber','innerJoin','COMMMA_LIST',seg(util,'export function mostBeneficialDamageReduction','\nexport function viewableEntityFromEntityType').replaceAll('export function','function')+';return damageReductionDisplay;')(U.toNumber,(a,b)=>a.filter(x=>b.includes(x)),/, or | or |, /);
const DefenseFunctions=new Function('getInheritableAttribute','equippedItems','resolveValueArray','toNumber','damageReductionDisplay','CONFIG','game',
 seg(defs,'export class DefenseFunctions').replace('export ','')+'\nreturn DefenseFunctions;')(
 defAttrs,a=>a._armor??[],U.resolveValueArray,U.toNumber,damageReductionDisplay,
 {SWSE:{Defense:{defense:{fortitude:{ability:'con',droidAbility:'str'},
  reflex:{ability:'dex',droidAbility:'dex'},will:{ability:'wis',droidAbility:'wis'}}}}},
 {settings:{get:()=>false},user:{name:'GM'}});
function defRun(type,condition){
 const sys=Object.create(DefenseFunctions.prototype);
 sys.defense=type==='vehicle'?{ref:{value:18},fort:{value:14},will:{value:10},reff:{value:16},special:'',dr:9}
  :{damageThreshold:{misc:0}};
 sys.overrides={};
 sys.abilities={str:{mod:0},dex:{mod:2},con:{mod:1},int:{mod:0},wis:{mod:3},cha:{mod:0}};
 const actor={type,system:sys,_attrs:condition===null?{}:{condition},_armor:[],items:[],itemTypes:{armor:[]},
  effects:[],heroicLevel:type==='vehicle'?0:2,isDroid:false,isFollower:false,ignoreCon:()=>false,
  resolved:{},setResolvedVariable(k,v){this.resolved[k]=v;},carriedWeight:0,strainCapacity:50,
  getTraitAttributesByKey:()=>[],async safeUpdate(){}};
 sys.parent=actor;
 type==='vehicle'?sys._prepareVehicleDefenseDerivedData():sys._prepareDefenseDerivedData();
 return sys.defense;
}
for(const type of ['character','vehicle']){
 const base=defRun(type,null), out=defRun(type,'OUT'), m5=defRun(type,'-5');
 for(const d of type==='vehicle'?['fortitude','reflex']:['fortitude','reflex','will']){
  assert.equal(typeof out[d].total,'number',type+d);
  assert.equal(out[d].total,base[d].total,type+d+' OUT=0');
  assert.equal(m5[d].total,base[d].total-5,type+d+' -5'); }
}
console.log('lane AK (OUT numeric state) PASS');
