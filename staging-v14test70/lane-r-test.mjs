// Lane R v14test42: situational skill does not double-count base manual bonus.
// Executes ACTUAL SkillFunctions._prepareSkillDerivedData pre/post fix;
// only Foundry globals, inheritable attributes and value resolution stubbed.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const skillsSrc=src('./swse/module/actor/data/templates/skills.mjs');
String.prototype.titleCase ??= function(){return this.replace(/\b\w/g,c=>c.toUpperCase())};
Array.prototype.distinct ??= function(){return [...new Set(this)]};
assert.equal(skillsSrc.split('v14test42:').length-1,1);
let bonuses=[];
const _u61=src('./swse/module/common/util.mjs');
const conditionModifier=eval('(()=>{'+_u61.slice(_u61.indexOf('export function toNumber'),_u61.indexOf('\nexport function resolveAttackRange')).replaceAll('export function','function')+';return conditionModifier;})()');
function load(fixed){
 let s=skillsSrc.slice(skillsSrc.indexOf('export class SkillFunctions')).replace('export class','class');
 if(!fixed) s=s.replace(/.*modifiedSkill\.manualBonus = storedSituationalSkill.*\n/,'');
 return new Function('getInheritableAttribute','defaultAttributes','getGroupedSkillMap','NEW_LINE','skillDetails','skills','resolveValueArray','toNumber','conditionModifier','generateArmorCheckPenalties','DEFAULT_SKILL','game',
  s+'; return SkillFunctions;')(
  ({attributeKey})=>attributeKey==='skillBonus'?bonuses:attributeKey==='skillReRoll'?[]:[],
  [],()=>undefined,'\n',
  {Acrobatics:{ability:'dex',uut:true,acp:false},Athletics:{ability:'str',uut:true,acp:false}},
  ()=>['Acrobatics'],vs=>vs.reduce((a,b)=>a+Number(b||0),0),Number,conditionModifier,()=>0,
  {value:0,trained:false,acp:false},{settings:{get:()=>false}});
}
function run(fixed,{manual=7,stored={},bonus=['Acrobatics (Jump):2'],names=['Acrobatics'],grouped=new Map()}={}){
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
// Reproduction: base 2 (half level) + 3 (dex) + 7 (manual) = 12;
// situational +2 was 21 pre-fix (manual 7 counted twice), 14 fixed.
let s=run(false); assert.equal(s.skills.Acrobatics.value,12);
assert.equal(s.skills.Acrobatics.situationalSkills[0].value,21);
assert.equal(s.skills.Acrobatics.situationalSkills[0].manualBonus,7);
s=run(true); assert.equal(s.skills.Acrobatics.value,12);
let sit=s.skills.Acrobatics.situationalSkills[0];
assert.equal(sit.value,14); assert.equal(sit.manualBonus,0);
assert.equal(sit.title.split('Manual Bonus: 7').length-1,1);
// Zero and negative base manual bonuses count exactly once.
s=run(true,{manual:0}); assert.equal(s.skills.Acrobatics.situationalSkills[0].value,7);
s=run(false,{manual:-3}); assert.equal(s.skills.Acrobatics.situationalSkills[0].value,1);
s=run(true,{manual:-3}); assert.equal(s.skills.Acrobatics.value,2);
assert.equal(s.skills.Acrobatics.situationalSkills[0].value,4);
// A stored situational manual bonus is preserved identically pre/post.
for(const f of [false,true]){
 s=run(f,{stored:{'Acrobatics (Jump)':{manualBonus:4,trained:false,value:0}}});
 assert.equal(s.skills.Acrobatics.situationalSkills[0].value,18);
 assert.equal(s.skills.Acrobatics.situationalSkills[0].manualBonus,4);
}
// Grouped/homebrew stored row unchanged: base 12 + stored Climb manual 4.
for(const f of [false,true]){
 s=run(f,{bonus:[],names:['Athletics'],
  stored:{Climb:{ability:'str',manualBonus:4,trained:false,value:0}},
  grouped:new Map([['Athletics',{grouped:['Climb'],classes:[],ability:'str',uut:true}]])});
 assert.equal(s.skills.Athletics.value,12);
 assert.equal(s.skills.Athletics.situationalSkills[0].value,16);
}
// No situational bonus: no situational row, base untouched.
s=run(true,{bonus:[]}); assert.deepEqual(s.skills.Acrobatics.situationalSkills,[]);
assert.equal(s.skills.Acrobatics.value,12);
// Reachability/schema pins: fixed SchemaField skills (situational bonus names
// have no stored entry), character prepare calls it, row renders situational.
assert.match(src('./swse/module/actor/data/characterdata.mjs'),/skills: new fields\.SchemaField/);
assert.match(src('./swse/module/actor/data/characterdata.mjs'),/this\._prepareSkillDerivedData\(\)/);
assert.match(src('./swse/templates/actor/parts/skills/skill-row.hbs'),/skill\.situationalSkills/);
console.log('lane R (situational manual bonus) PASS');
