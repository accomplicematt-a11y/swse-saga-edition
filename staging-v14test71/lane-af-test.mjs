// Lane AF v14test56: one situational row per resolved name.
// Executes ACTUAL SkillFunctions._prepareSkillDerivedData pre/post fix;
// only Foundry globals, inheritable attributes and value resolution stubbed.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const skillsSrc=src('./swse/module/actor/data/templates/skills.mjs');
String.prototype.titleCase ??= function(){return this.replace(/\b\w/g,c=>c.toUpperCase())};
Array.prototype.distinct ??= function(){return [...new Set(this)]};
assert.equal(skillsSrc.split('v14test56:').length-1,2);
let bonuses=[];
const _u61=src('./swse/module/common/util.mjs');
const conditionModifier=eval('(()=>{'+_u61.slice(_u61.indexOf('export function toNumber'),_u61.indexOf('\nexport function resolveAttackRange')).replaceAll('export function','function')+';return conditionModifier;})()');
function load(fixed){
 let s=skillsSrc.slice(skillsSrc.indexOf('export class SkillFunctions')).replace('export class','class');
 if(!fixed){
  s=s.replace('[...(customSkill?.grouped || [])]','customSkill?.grouped || []');
  s=s.replace(/ *const seenSituational = new Set\(\);[\s\S]*?\n *\}\);\n/,'');
  assert.ok(!s.includes('seenSituational'));
 }
 return new Function('getInheritableAttribute','defaultAttributes','getGroupedSkillMap','NEW_LINE','skillDetails','skills','resolveValueArray','toNumber','conditionModifier','generateArmorCheckPenalties','DEFAULT_SKILL','game',
  s+'; return SkillFunctions;')(
  ({attributeKey})=>attributeKey==='skillBonus'?bonuses:attributeKey==='skillReRoll'?[]:[],
  [],()=>undefined,'\n',
  {Acrobatics:{ability:'dex',uut:true,acp:false},Athletics:{ability:'str',uut:true,acp:false}},
  ()=>['Acrobatics'],vs=>vs.reduce((a,b)=>a+Number(b||0),0),Number,conditionModifier,()=>0,
  {value:0,trained:false,acp:false},{settings:{get:()=>false}});
}
function run(fixed,{manual=7,stored={},bonus=['Acrobatics (Jump):2','Acrobatics (Jump):3'],names=['Acrobatics'],grouped=new Map()}={}){
 bonuses=bonus;
 const C=load(fixed), sys=Object.create(C.prototype);
 sys.level={value:4}; sys.classLevel={};
 sys.abilities={dex:{mod:3},str:{mod:3},int:{mod:0}};
 sys.skills={Acrobatics:{ability:'dex',manualBonus:manual,trained:false,value:0},
  Athletics:{ability:'str',manualBonus:manual,trained:false,value:0},...stored};
 const actor={type:'character',system:sys,carriedWeight:0,heavyLoad:10,itemTypes:{class:[]},
  resolvedVariables:new Map(),resolvedLabels:new Map(),resolvedNotes:new Map(),
  getAbilitySkillBonus:()=>0,cleanSkillName:k=>sys.cleanSkillName(k),isForceSensitive:false};
 sys.parent=actor;
 sys._prepareSkillDerivedData({skills:names,groupedSkillMap:grouped});
 return sys;
}
const rows=(s,k='Acrobatics')=>s.skills[k].situationalSkills;

// Reproduction: base 2+3+7=12; Jump +2 and +3 built two identical rows,
// each already summing both bonuses (17). Fixed: one row, same total.
let s=run(false); assert.equal(s.skills.Acrobatics.value,12);
assert.deepEqual(rows(s).map(r=>[r.label,r.value]),
 [['Acrobatics (Jump)',17],['Acrobatics (Jump)',17]]);
s=run(true); assert.equal(s.skills.Acrobatics.value,12);
assert.deepEqual(rows(s).map(r=>[r.label,r.value,r.sitKey]),
 [['Acrobatics (Jump)',17,'Acrobatics (Jump)']]);

// Interleaved distinct name: first-seen order, each name once, sums kept.
s=run(true,{bonus:['Acrobatics (Jump):2','Acrobatics (Tumble):1','Acrobatics (Jump):3']});
assert.deepEqual(rows(s).map(r=>[r.label,r.value]),
 [['Acrobatics (Jump)',17],['Acrobatics (Tumble)',13]]);
// Negative and base bonuses still sum exactly as before.
s=run(true,{bonus:['Acrobatics (Jump):2','Acrobatics (Jump):-1']});
assert.deepEqual(rows(s).map(r=>r.value),[13]);
s=run(true,{bonus:['Acrobatics:4','Acrobatics (Jump):2','Acrobatics (Jump):3']});
assert.equal(s.skills.Acrobatics.value,16);
assert.deepEqual(rows(s).map(r=>r.value),[21]);
// Stored situational manual bonus kept on the single row.
s=run(true,{stored:{'Acrobatics (Jump)':{manualBonus:4,trained:false,value:0}}});
assert.deepEqual(rows(s).map(r=>[r.value,r.manualBonus]),[[21,4]]);

// Controls identical pre/post: single bonus, none, distinct only.
for(const f of [false,true]){
 assert.deepEqual(rows(run(f,{bonus:['Acrobatics (Jump):2']})).map(r=>r.value),[14]);
 assert.deepEqual(rows(run(f,{bonus:[]})),[]);
 assert.deepEqual(rows(run(f,{bonus:['Acrobatics (Jump):2','Acrobatics (Tumble):1']}))
  .map(r=>[r.label,r.value]),[['Acrobatics (Jump)',14],['Acrobatics (Tumble)',13]]);
}

// Grouped short name plus its full bonus name resolve to the same row.
// Pre: Climb row 18 (stored manual 4 + bonus 2) and a second 14, and the
// shared grouped list itself gained the bonus name. Fixed: one 18 row
// keeping the stored Climb skill, grouped list untouched.
const groupedMap=()=>new Map([['Athletics',{grouped:['Climb','Swim'],classes:[],ability:'str',uut:true}]]);
const groupedArgs=m=>({bonus:['Athletics (Climb):2'],names:[],
 stored:{Climb:{ability:'str',manualBonus:4,trained:false,value:0}},grouped:m});
let m=groupedMap(); s=run(false,groupedArgs(m));
assert.deepEqual(rows(s,'Athletics').map(r=>[r.label,r.value]),
 [['Athletics (Climb)',18],['Athletics (Swim)',12],['Athletics (Climb)',14]]);
assert.deepEqual(m.get('Athletics').grouped,['Climb','Swim','Athletics (Climb)']);
// Leak: a later prepare with no bonus still carried the pushed name.
s=run(false,{...groupedArgs(m),bonus:[]});
assert.equal(rows(s,'Athletics').length,3);
m=groupedMap(); s=run(true,groupedArgs(m));
assert.deepEqual(rows(s,'Athletics').map(r=>[r.label,r.value,r.sitKey]),
 [['Athletics (Climb)',18,'Climb'],['Athletics (Swim)',12,'Swim']]);
assert.deepEqual(m.get('Athletics').grouped,['Climb','Swim']);
s=run(true,{...groupedArgs(m),bonus:[]});
assert.deepEqual(rows(s,'Athletics').map(r=>[r.label,r.value]),
 [['Athletics (Climb)',16],['Athletics (Swim)',12]]);

// Reachability: character prepare calls it, row renders situational rows,
// homebrew grouped maps are shared module constants.
assert.match(src('./swse/module/actor/data/characterdata.mjs'),/this\._prepareSkillDerivedData\(\)/);
assert.match(src('./swse/templates/actor/parts/skills/skill-row.hbs'),/skill\.situationalSkills/);
assert.match(src('./swse/module/common/constants.mjs'),/export const HOMEBREW_LILLITERALIST_SKILLS = new Map/);
console.log('lane AF (duplicate situational rows) PASS');
