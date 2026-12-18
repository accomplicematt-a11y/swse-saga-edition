// Lane Q v14test41: ability click-roll carries its modifier.
// Executes the ACTUAL AbilityFunctions._prepareAbilityDerivedData and
// actor-sheet getRollFromDataSet (and actual getLongKey); only Foundry
// globals plus inheritable-attribute/resolve inputs stubbed, as lane P did.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const abilities=src('./swse/module/actor/data/templates/abilities.mjs');
const sheet=src('./swse/module/actor/actor-sheet.mjs');
assert.equal(abilities.split('v14test41:').length-1,1);
assert.equal(abilities.split('ability.roll = totalModifiers;').length-1,1);
// Fix sits beside ability.label, after totalModifiers is computed.
assert.ok(abilities.indexOf('let totalModifiers') < abilities.indexOf('ability.label ='));
assert.ok(abilities.indexOf('ability.label =') < abilities.indexOf('ability.roll = totalModifiers;'));
// Tree-wide pins: this is the only ability.roll setter, and
// health.condition (read here, set nowhere) was removed in v14test61;
// the real track is read numerically instead (lane AK).
function walk(d){return fs.readdirSync(new URL(d,import.meta.url),{withFileTypes:true})
 .flatMap(e=>e.isDirectory()?walk(d+e.name+'/'):/\.(mjs|js)$/.test(e.name)?[src(d+e.name)]:[]);}
const moduleCode=walk('./swse/module/').join('\n');
assert.equal(moduleCode.split('ability.roll =').length-1,1);
assert.equal(moduleCode.split('health.condition').length-1,0);
assert.match(abilities,/conditionModifier\(actor\.condition\)/);
// Actual getLongKey from util.mjs.
const util=src('./swse/module/common/util.mjs');
const gi=util.indexOf('export function getLongKey(key) {');
const conditionModifier=eval('(()=>{'+util.slice(util.indexOf('export function toNumber'),util.indexOf('\nexport function resolveAttackRange')).replaceAll('export function','function')+';return conditionModifier;})()');
const getLongKey=new Function(util.slice(gi,util.indexOf('\n}\n',gi)+2)
 .replace('export function','function')+'; return getLongKey;')();
// Actual AbilityFunctions class, optionally with the one fix line removed.
function makeClass(fixed,bonuses={}){
 let cls=abilities.slice(abilities.indexOf('export class AbilityFunctions'))
  .replace('export class','class');
 if(!fixed) cls=cls.replace('            ability.roll = totalModifiers;\n','');
 assert.equal(cls.includes('ability.roll = totalModifiers;'),fixed);
 return new Function('getInheritableAttribute','getLongKey','resolveValueArray','conditionModifier','CONFIG','game',
  cls+'; return AbilityFunctions;')(
  ({attributeKey,reduce})=>reduce==='SUM'?0:(bonuses[attributeKey]??[]),
  getLongKey,
  vs=>vs.reduce((a,b)=>a+Number(b||0),0),conditionModifier,
  {SWSE:{Abilities:{abilitiesShort:{str:'Str',dex:'Dex',con:'Con',int:'Int',wis:'Wis',cha:'Cha'}}}},
  {settings:{get:()=>'Manual'}});
}
function run(fixed,{str={},type='character',gen='Manual',bonuses={}}={}){
 const actor={type,isDroid:false,baseAttackBonus:0,grapple:0,resolvedVariables:new Map(),
  setResolvedVariable(k,v){this.resolvedVariables.set(k,v);}};
 const ability=()=>({base:10,customBonus:0,skip:false});
 const sys=Object.assign(new (makeClass(fixed,bonuses))(),{parent:actor,
  settings:{attributeGeneration:gen},health:{},darkside:{value:0},
  abilities:{str:{...ability(),...str},dex:ability(),con:ability(),
   int:ability(),wis:ability(),cha:ability()}});
 sys._prepareAbilityDerivedData(); return {sys,actor,str:sys.abilities.str};
}
// Template renders attribute.roll (Handlebars undefined -> empty).
const tpl=src('./swse/templates/actor/parts/actor-ability-scores.hbs');
assert.ok(tpl.includes('data-roll="1d20 + {{attribute.roll}}"'));
assert.ok(tpl.includes('title="Roll 1d20 + {{attribute.roll}}"'));
assert.ok(tpl.includes('data-variable="@{{attribute.label}}ROLL"'));
assert.match(tpl,/class="input rollable draggable"/);
const formula=a=>`1d20 + ${a.roll ?? ''}`;
// Actual getRollFromDataSet: dataset.roll outranks key/variable.
const si=sheet.indexOf('function getRollFromDataSet(dataset) {');
const getRoll=new Function(sheet.slice(si,sheet.indexOf('\n}\n',si)+2)
 +'; return getRollFromDataSet;')();
// Reproduction, fix line removed: mod computed, resolved variable correct,
// roll never set, template formula truncated and it shadows @STRROLL.
let r=run(false,{str:{base:18}});
assert.equal(r.str.value,18); assert.equal(r.str.mod,4); assert.equal(r.str.label,'STR');
assert.equal(r.str.roll,undefined); assert.equal(formula(r.str),'1d20 + ');
assert.equal(r.actor.resolvedVariables.get('@STRROLL'),'1d20 + 4');
assert.equal(r.actor.resolvedVariables.get('@STRMOD'),4);
assert.equal(getRoll.call({object:r.actor},{roll:formula(r.str),variable:'@STRROLL'}),'1d20 + ');
assert.equal(getRoll.call({object:r.actor},{variable:'@STRROLL'}),'1d20 + 4');
// Fixed positive: roll = totalModifiers = mod (no condition effect).
r=run(true,{str:{base:18}});
assert.equal(r.str.roll,4); assert.equal(formula(r.str),'1d20 + 4');
assert.equal(formula(r.str),r.actor.resolvedVariables.get('@STRROLL'));
assert.equal(getRoll.call({object:r.actor},{roll:formula(r.str),variable:'@STRROLL'}),'1d20 + 4');
// Fixed zero and negative (negative shape same as skills data-roll).
r=run(true,{str:{base:10}});
assert.equal(r.str.mod,0); assert.equal(r.str.roll,0); assert.equal(formula(r.str),'1d20 + 0');
assert.equal(r.actor.resolvedVariables.get('@STRMOD'),0);
r=run(true,{str:{base:6}});
assert.equal(r.str.mod,-2); assert.equal(r.str.roll,-2); assert.equal(formula(r.str),'1d20 + -2');
assert.equal(formula(r.str),r.actor.resolvedVariables.get('@STRROLL'));
assert.ok(src('./swse/templates/actor/parts/skills/skill-row.hbs')
 .includes('data-roll="1d20 + {{skill.value}}"'));
// Non-Manual inheritable bonus + customBonus flow into value/mod/roll.
r=run(true,{str:{base:12,customBonus:2},gen:'Semi-Manual',bonuses:{strengthBonus:[2]}});
assert.equal(r.str.bonus,2); assert.equal(r.str.value,16);
assert.equal(r.str.mod,3); assert.equal(r.str.roll,3); assert.equal(formula(r.str),'1d20 + 3');
// Every ability gets a roll; vehicle prepare path also sets it.
assert.ok(Object.values(r.sys.abilities).every(a=>Number.isInteger(a.roll)));
r=run(true,{str:{base:18},type:'vehicle'});
assert.equal(r.str.roll,4); assert.equal(r.sys.abilities.cha.skip,true);
// Reachability: character + vehicle prepare call it, both live sheets
// include the partial, .rollable clicks go through getRollFromDataSet.
assert.match(src('./swse/module/actor/data/characterdata.mjs'),/this\._prepareAbilityDerivedData\(\)/);
assert.match(src('./swse/module/actor/data/vehicledata.mjs'),/this\._prepareAbilityDerivedData\(\)/);
for(const p of ['./swse/templates/actor/actor-sheet.hbs','./swse/templates/actor/vehicle-sheet.hbs'])
 assert.ok(src(p).includes("systems/swse/templates/actor/parts/actor-ability-scores.hbs"),p);
assert.match(sheet,/html\.find\('\.rollable'\)\.click\(this\._onRoll\.bind\(this\)\)/);
assert.match(sheet,/const rawFormula = getRollFromDataSet\.call\(this, dataset\)/);
// Manual sheet class stays commented out (not claimed).
assert.match(src('./swse/module/actor/manual-actor-sheet.mjs'),/\/\/ export class SWSEManualActorSheet/);
console.log('lane Q (ability click-roll modifier) PASS');
