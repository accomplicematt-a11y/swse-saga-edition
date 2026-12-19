// Lane AQ v14test67: heavy load at equals or exceeds the threshold
// (core pp.140-141; audit D7/T11). Executes the ACTUAL
// SkillFunctions._prepareSkillDerivedData (whole class from skills.mjs),
// the actual skillDetails from constants.mjs, and the actual util maths
// (toNumber, conditionModifier, resolveValueArray); only Foundry globals,
// fixtures, inheritable-attribute collection (none), the grouped-skill map
// (empty) and generateArmorCheckPenalties (a fixture armor penalty, so
// coexistence is judged without re-testing the ACP function itself) are
// stubbed. The unmodified copy was probed before the edit: setting on,
// Acrobatics 10 before load, heavyLoad 25 -> 24.999: 10, 25: 10 (the
// defect, no penalty at exact equality), 25.001: 0 with one
// "Heavy Load Penalty: -10" breakdown row. The pre-fix build below restores
// exactly the shipped-before strict operator.
// Scope: the one operator only. Setting gate, -10, ACP-only list, the
// encumbrance formula and pack weights are preserved; E9 (lift/strain,
// cost-factor weight) and E11 (speed tiers, armor+load speed stacking) are
// not bundled and no stacking question is decided here.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=b?x.indexOf(b,i):x.length;assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
String.prototype.titleCase ??= function(){return this.replace(/\b\w/g,c=>c.toUpperCase())};
Array.prototype.distinct ??= function(){return [...new Set(this)]};
const skillsSrc=src('./swse/module/actor/data/templates/skills.mjs'),
      util=src('./swse/module/common/util.mjs'), cons=src('./swse/module/common/constants.mjs');

// Pins: one v14test67 site, exact >= with the setting gate intact, no strict
// active-skills site, the -10 still inside the skill.acp block, and every
// other heavy-load comparison in the module tree already >= (actor speed,
// warnings, legacy skill-handler, drag-ruler, and the commented-out traits
// block) -- this was the sole wrong site.
assert.equal(skillsSrc.split('v14test67:').length-1,1);
assert.ok(skillsSrc.includes('let heavyLoadAffected = game.settings.get("swse", "enableEncumbranceByWeight") && actor.carriedWeight >= actor.heavyLoad;'));
assert.ok(!skillsSrc.includes('actor.carriedWeight > actor.heavyLoad'));
assert.ok(skillsSrc.indexOf('if (skill.acp) {') < skillsSrc.indexOf('if (heavyLoadAffected) {'));
assert.ok(skillsSrc.includes('description: `Heavy Load Penalty: -10`,'));
assert.ok(src('./swse/module/actor/actor.mjs').includes('} else if (this.carriedWeight >= this.heavyLoad) {'));
assert.ok(src('./swse/module/actor/warnings.mjs').includes('if (actor.carriedWeight >= actor.heavyLoad) {'));
assert.ok(src('./swse/module/actor/skill-handler.mjs').includes('actor.carriedWeight >= actor.heavyLoad) {'));
assert.ok(src('./swse/module/module-support/drag-ruler.mjs').includes('token.actor.carriedWeight >= token.actor.heavyLoad'));
assert.ok(src('./swse/module/actor/data/templates/traits.mjs').includes('//     actor.weight.carriedWeight >= actor.heavyLoad'));
{ // Whole-tree scan: every module line comparing against heavyLoad is >=.
  const root=new URL('./swse/module/',import.meta.url).pathname;
  const lines=[];
  for(const f of fs.readdirSync(root,{recursive:true}))
    if(/\.(mjs|js)$/.test(f))
      for(const l of fs.readFileSync(root+f,'utf8').split('\n'))
        if(l.includes('heavyLoad') && /[<>]/.test(l)) lines.push(f+': '+l.trim());
  assert.equal(lines.length,6,lines.join('\n'));
  for(const l of lines) assert.ok(l.includes('>='),l);
}
// Setting itself untouched: world scope, config, default true.
{ const c=seg(src('./swse/module/settings/core.mjs'),'game.settings.register("swse", "enableEncumbranceByWeight"','\n    });');
  assert.ok(c.includes('scope: "world"') && c.includes('default: true') && c.includes('type: Boolean')); }
// Formula untouched (E9 held): heavyLoad still the weightDelegate getter.
assert.ok(src('./swse/module/actor/weightDelegate.mjs')
  .includes('Math.pow(this.actor.system.abilities.str.value * 0.5, 2)'));

const code=[seg(util,'export function unique','\nexport function notEmpty'),
 seg(util,'export function toBoolean','\nexport function resolveAttackRange'),
 seg(util,'export function resolveValueArray','\nexport function getVariableFromActorData'),
 seg(util,'export function getVariableFromActorData','\n/**\n *\n * @param types'),
 seg(util,'export function changeTypeOf','\nexport function getEntityFromCompendiums')]
 .join('\n').replaceAll('export function','function');
const U=eval('(()=>{'+code+';return {toNumber,conditionModifier,resolveValueArray};})()');
const skillDetails=eval('('+seg(cons,'export const skillDetails = ','\nexport const HEAVY_LOAD_SKILLS')
  .replace('export const skillDetails = ','')+')');
const ACP=Object.entries(skillDetails).filter(([,v])=>v.acp).map(([k])=>k);
assert.deepEqual(ACP,['Acrobatics','Climb','Endurance','Initiative','Jump','Stealth','Swim']);

let setting=true, armorPenalty=0;
function build(prefix=false){
 let s=skillsSrc.slice(skillsSrc.indexOf('export class SkillFunctions')).replace('export class','class');
 if(prefix){ s=s.replace('actor.carriedWeight >= actor.heavyLoad','actor.carriedWeight > actor.heavyLoad');
   assert.ok(s.includes('actor.carriedWeight > actor.heavyLoad')); }
 return new Function('getInheritableAttribute','defaultAttributes','getGroupedSkillMap','NEW_LINE','skillDetails','skills','resolveValueArray','toNumber','conditionModifier','generateArmorCheckPenalties','DEFAULT_SKILL','game',
  s+'; return SkillFunctions;')(
  ({reduce})=>reduce==='SUM'?0:[],
  ["strength","dexterity","constitution","wisdom","intelligence","charisma"],
  ()=>undefined,'\n',skillDetails,()=>['Acrobatics','Deception'],
  U.resolveValueArray,U.toNumber,U.conditionModifier,()=>armorPenalty,
  {value:0,trained:false,acp:false,manualBonus:0},
  {settings:{get:(n,k)=>k==='enableEncumbranceByWeight'?setting:undefined}});
}
const Fixed=build(), Pre=build(true);
// Level 4 (half 2), Acrobatics trained Dex +3 = 10 before load/armor;
// Deception untrained Cha +1 = 3. Heavy threshold 25 unless stated.
function run(Cls,carried,opts={}){
 const heavy='heavy' in opts?opts.heavy:25, {on=true,acp=0,names=['Acrobatics','Deception']}=opts;
 setting=on; armorPenalty=acp;
 const sys=Object.create(Cls.prototype);
 sys.level={value:4}; sys.classLevel={};
 sys.abilities={dex:{mod:3},cha:{mod:1},str:{mod:2},int:{mod:0},con:{mod:1},wis:{mod:2}};
 sys.skills={Acrobatics:{ability:'dex',trained:true,manualBonus:0,value:0}};
 const actor={type:'character',system:sys,carriedWeight:carried,heavyLoad:heavy,condition:0,
  itemTypes:{class:[]},resolvedVariables:new Map(),resolvedLabels:new Map(),resolvedNotes:new Map(),
  getAbilitySkillBonus:()=>0,cleanSkillName:k=>sys.cleanSkillName(k),isForceSensitive:false};
 sys.parent=actor;
 sys._prepareSkillDerivedData({skills:names,groupedSkillMap:new Map()});
 return sys;
}
const acro=(Cls,w,o)=>run(Cls,w,o).skills.Acrobatics;
const rows=(s,t)=>s.title.split(t).length-1;

// Pre-fix defect re-asserted: equality unpenalised, a hair above penalised.
assert.equal(acro(Pre,24.999).value,10);
assert.equal(acro(Pre,25).value,10);                    // the defect
assert.equal(rows(acro(Pre,25),'Heavy Load Penalty'),0);
assert.equal(acro(Pre,25.001).value,0);
assert.equal(acro(Pre,25,{acp:-5}).value,5);            // armor only at equality
assert.equal(acro(Pre,26,{acp:-5}).value,-5);

// The fix: below none, exact equality and above exactly one -10, however far.
for(const w of [0,1,24,24.999,24.999999]) {
  assert.equal(acro(Fixed,w).value,10,''+w);
  assert.equal(rows(acro(Fixed,w),'Heavy Load Penalty'),0,''+w); }
for(const w of [25,25.001,26,50,1000]) {
  assert.equal(acro(Fixed,w).value,0,''+w);
  assert.equal(rows(acro(Fixed,w),'Heavy Load Penalty: -10'),1,''+w); }
assert.equal(acro(Fixed,25).title,
 'Half character level: 2\nAbility Mod: 3\nTrained Skill Bonus: 5\nHeavy Load Penalty: -10');
assert.equal(acro(Fixed,24.999).title,
 'Half character level: 2\nAbility Mod: 3\nTrained Skill Bonus: 5');
// Fractional threshold behaves the same (e.g. an odd-Strength threshold).
assert.equal(acro(Fixed,12.249,{heavy:12.25}).value,10);
assert.equal(acro(Fixed,12.25,{heavy:12.25}).value,0);
assert.equal(acro(Fixed,12.251,{heavy:12.25}).value,0);
assert.equal(acro(Pre,12.25,{heavy:12.25}).value,10);

// Setting gate preserved: off means no penalty at or above equality.
for(const w of [25,26,1000]) {
  assert.equal(acro(Fixed,w,{on:false}).value,10,''+w);
  assert.equal(rows(acro(Fixed,w,{on:false}),'Heavy Load Penalty'),0,''+w); }

// ACP-only, all seven actual ACP skills: exactly -10 at equality vs just
// below; non-ACP skills identical either side, breakdown included.
{ const names=[...ACP,'Deception','Survival','Use Computer','Perception'];
  const below=run(Fixed,24.999,{names}), equal=run(Fixed,25,{names}), above=run(Fixed,26,{names});
  for(const k of ACP){
    assert.equal(equal.skills[k].value,below.skills[k].value-10,k);
    assert.equal(above.skills[k].value,equal.skills[k].value,k);
    assert.equal(rows(equal.skills[k],'Heavy Load Penalty: -10'),1,k); }
  for(const k of ['Deception','Survival','Use Computer','Perception']){
    assert.equal(skillDetails[k].acp,false,k);
    assert.equal(equal.skills[k].value,below.skills[k].value,k);
    assert.equal(equal.skills[k].title,below.skills[k].title,k);
    assert.equal(rows(above.skills[k],'Heavy Load Penalty'),0,k); }
  assert.equal(equal.skills.Deception.value,3); }

// Armor penalty coexistence unchanged (existing behaviour only, no stacking
// question decided): both rows once on an ACP skill, neither on a non-ACP one.
assert.equal(acro(Fixed,24.999,{acp:-5}).value,5);
{ const s=run(Fixed,25,{acp:-5});
  assert.equal(s.skills.Acrobatics.value,-5);
  assert.equal(s.skills.Acrobatics.title,
   'Half character level: 2\nAbility Mod: 3\nTrained Skill Bonus: 5\nArmor Class Penalty: -5\nHeavy Load Penalty: -10');
  assert.equal(s.skills.Deception.value,3);
  assert.equal(rows(s.skills.Deception,'Penalty'),0); }
assert.equal(acro(Fixed,25,{acp:-2}).value,-2);
assert.equal(acro(Fixed,25,{acp:-5,on:false}).value,5);  // gate drops load only

// Edges, existing behaviour pinned, no guard invented: 0 >= 0 is heavy (a
// zero threshold penalises an unladen actor -- disclosed, formula held);
// NaN/undefined on either side compare false, so no penalty and no NaN total.
assert.equal(acro(Fixed,0,{heavy:0}).value,0);
assert.equal(acro(Pre,0,{heavy:0}).value,10);
assert.equal(acro(Fixed,0,{heavy:0.001}).value,10);
assert.equal(acro(Fixed,-1,{heavy:0}).value,10);
assert.equal(acro(Fixed,NaN).value,10);
for(const heavy of [NaN,undefined,Infinity])
  assert.equal(acro(Fixed,25,{heavy}).value,10,''+heavy);
assert.equal(acro(Fixed,undefined).value,10);
assert.equal(acro(Fixed,Infinity).value,0);
console.log('lane AQ (heavy load equality) PASS');
