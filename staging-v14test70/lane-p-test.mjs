// Lane P v14test40: skill reroll notes carry the computed total.
// Executes ACTUAL configureSkill + _addSkillRerollNotes in both orders;
// resolveValueArray stubbed as a numeric sum (its maths unchanged here).
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const skills=src('./swse/module/actor/data/templates/skills.mjs');
String.prototype.titleCase ??= function(){return this.replace(/\b\w/g,c=>c.toUpperCase())};
// Ordering in shipped prepare: configure before reroll notes, exactly once.
assert.equal(skills.split('v14test40:').length-1,1);
const prep=skills.slice(skills.indexOf('_prepareSkillDerivedData'),skills.indexOf('configureSkill(skill, nonZeroBonuses, actor, label'));
assert.ok(prep.indexOf('this.configureSkill(skill, nonZeroBonuses') < prep.indexOf('system._addSkillRerollNotes'));
assert.equal(prep.split('_addSkillRerollNotes(reRollSkills').length-1,1);
// Extract actual methods (last configureSkill definition wins in the class).
function method(name,end){
 const i=skills.lastIndexOf(name), j=skills.indexOf(end,i); assert.ok(i>=0&&j>i,name);
 return skills.slice(i,j).trim();
}
const body = method('configureSkill(skill, nonZeroBonuses, actor, label, skillAttributeMod) {','\n     standardizedAttribute')
 + ',\n' + method('_addSkillRerollNotes(reRollSkills, key, notes, skill) {','\n    _prepareRemainingSkills');
const sys=new Function('resolveValueArray','NEW_LINE','return ({'+body+'})')(
 (vs)=>vs.reduce((a,b)=>a+Number(b||0),0), '\n');
function run(order,{stored=0,bonuses=[{value:2,description:'Ability Mod: 2'},{value:5,description:'Trained: 5'},{value:7,description:'Manual: 7'}],
 rerolls=[{value:'acrobatics',sourceDescription:'Test Trait'}],key='acrobatics',label='Acrobatics'}={}){
 const skill={value:stored}; const notes=[];
 const actor={resolvedVariables:new Map(),resolvedLabels:new Map(),cleanSkillName:s=>s.replace(/ /g,'')};
 const cfg=()=>sys.configureSkill(skill,bonuses,actor,label,2);
 const rr=()=>sys._addSkillRerollNotes(rerolls,key,notes,skill);
 if(order==='pre'){rr();cfg();}else{cfg();rr();}
 return {skill,notes,actor};
}
// Reproduction: stored schema initial 0, displayed total 14, note said +0.
let r=run('pre'); assert.equal(r.skill.value,14);
assert.deepEqual(r.notes,['[[/roll 1d20 + 0]] Test Trait']);
// Stale non-zero stored value was likewise embedded.
r=run('pre',{stored:3}); assert.match(r.notes[0],/1d20 \+ 3/);
// Fixed order: note equals computed/displayed total and roll variable.
r=run('fixed'); assert.equal(r.skill.value,14);
assert.deepEqual(r.notes,['[[/roll 1d20 + 14]] Test Trait']);
assert.equal(r.actor.resolvedVariables.get('@Acrobatics'),'1d20 + 14');
// Any + matching both note, nonmatching does not; negative total preserved.
r=run('fixed',{bonuses:[{value:-2,description:'Condition'}],
 rerolls:[{value:'any',sourceDescription:'Any'},{value:'stealth',sourceDescription:'No'},{value:'Acrobatics',sourceDescription:'Yes'}]});
assert.deepEqual(r.notes,['[[/roll 1d20 + -2]] Any','[[/roll 1d20 + -2]] Yes']);
// No rerolls: no notes, value unchanged.
r=run('fixed',{rerolls:[]}); assert.deepEqual(r.notes,[]); assert.equal(r.skill.value,14);
// Reachability pins: character prepare calls it; schema value initial 0;
// notes are stored for roll data and rendered in chat content.
assert.match(src('./swse/module/actor/data/characterdata.mjs'),/this\._prepareSkillDerivedData\(\)/);
assert.match(skills,/value: new fields\.NumberField\(\{\s*initial: 0,/);
assert.match(skills,/actor\.resolvedNotes\.set\(variable, notes\)/);
assert.match(src('./swse/module/common/chatMessageHelpers.mjs'),/notes\.map/);
console.log('lane P (reroll note total) PASS');
