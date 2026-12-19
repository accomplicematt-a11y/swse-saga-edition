// Lane S v14test43: Exceptional Skill case match + notes array copy.
// Executes the ACTUAL getRoll/Label/NotesFromDataSet and _onRoll method
// extracted from actor-sheet.mjs; only Foundry globals (Roll, game),
// inheritable attributes, and chat rendering stubbed. The Roll stub models
// the fields the shipped code itself reads/writes (dice faces/total/results,
// _total, total); whether Foundry v14.371 Roll honours the pre-existing
// _total mutation is NOT proved here and is judged in the live recipe.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const sheet=src('./swse/module/actor/actor-sheet.mjs');
assert.equal(sheet.split('v14test43:').length-1,2);
assert.equal(sheet.split('return [...notes];').length-1,1);
assert.equal(sheet.split('exceptionalSkills.includes(label.toLowerCase())').length-1,1);
// Reachability pins: title-case skill ids are the roll label, the reducer
// lowercases, and choice.mjs already lowercases before comparing.
assert.ok(src('./swse/templates/actor/parts/skills/skill-row.hbs')
  .includes('data-label="{{skillId}}" data-roll="1d20 + {{skill.value}}"'));
assert.match(src('./swse/module/common/constants.mjs'),/defaultSkills = \["Acrobatics"/);
assert.match(src('./swse/module/common/util.mjs'),
  /VALUES_TO_LOWERCASE":[\s\S]{0,300}toLowerCase\(\)/);
assert.ok(src('./swse/module/choice/choice.mjs')
  .includes('exceptionalSkillFocuses.includes(attributeKey.toLowerCase())'));
assert.match(sheet,/reduce:"VALUES_TO_LOWERCASE"\}\)/);

function extract(start,end){
  const i=sheet.indexOf(start); assert.ok(i>=0,start);
  return sheet.slice(i,sheet.indexOf(end,i));
}
const helpers=extract('function getRollFromDataSet','\n\n\n\n/**');
// Actual _onRoll method body, dedented name only.
let method=extract('    async _onRoll(event) {','\n    async _onCrewControl')
  .replace('    async _onRoll','async function _onRoll').trimEnd();

function make({caseFix=true,copyFix=true,exceptional=['acrobatics'],die=3}={}){
  let h=helpers, m=method;
  if(!copyFix) h=h.replace('return [...notes];','return notes;');
  if(!caseFix) m=m.replace('!!label && exceptionalSkills.includes(label.toLowerCase())',
    'exceptionalSkills.includes(label)');
  assert.equal(h.includes('return [...notes];'),copyFix);
  assert.equal(m.includes('label.toLowerCase()'),caseFix);
  const chats=[];
  class Roll{
    constructor(formula){ this.formula=formula;
      const mod=Number(formula.split('+').pop().trim())||0;
      this.dice=[{faces:20,results:[{result:die,active:true}],
        get total(){return this.results.reduce((a,r)=>a+r.result,0);}}];
      this._total=die+mod; }
    async roll(){ return this; }
    get total(){ return this._total; }
  }
  const fn=new Function('getInheritableAttribute','game','Roll',
    'buildRollContent','toChat',
    h+'\n'+m+'; return _onRoll;')(
    ({attributeKey,reduce})=>{ assert.equal(attributeKey,'exceptionalSkill');
      assert.equal(reduce,'VALUES_TO_LOWERCASE'); return exceptional; },
    {combat:null}, Roll,
    (formula,roll,notes,itemFlavor)=>({formula,roll,notes,itemFlavor}),
    async(content,object,flavor)=>{ chats.push({content,flavor}); });
  return {fn,chats};
}
async function run(opts={},dataset={}){
  const storedNotes=['[[/roll 1d20 + 12]] reroll source'];
  const actor={name:'Test43',system:{},items:new Map(),
    resolvedVariables:new Map(),resolvedLabels:new Map(),
    resolvedNotes:new Map([['@Acrobatics',storedNotes],
      ['@KnowledgeBureaucracy',storedNotes]])};
  const {fn,chats}=make(opts);
  const ds={roll:'1d20 + 12',label:'Acrobatics',key:'@Acrobatics',...dataset};
  await fn.call({object:actor,actor},
    {preventDefault(){},stopPropagation(){},currentTarget:{dataset:ds}});
  return {chats,storedNotes,chat:chats[0]};
}
// Reproduction, both fix lines reverted: lowercase 'acrobatics' never
// matches title-case label, die 3 stands, no note.
let r=await run({caseFix:false,copyFix:false,die:3});
assert.equal(r.chat.content.roll.total,15);
assert.equal(r.chat.content.roll.dice[0].total,3);
assert.deepEqual(r.chat.content.notes,r.storedNotes);
// Case fix alone would mutate the stored resolvedNotes array (the hazard
// the copy removes): note leaks into the actor's array.
r=await run({caseFix:true,copyFix:false,die:3});
assert.equal(r.chat.content.roll.total,20);
assert.deepEqual(r.storedNotes,
  ['[[/roll 1d20 + 12]] reroll source','Exceptional Skill']);
// Full fix: die 2..7 raised to 8 by the shipped code, total moves by the
// same difference, note on the card only, stored array untouched.
for(const die of [2,3,7]){
  r=await run({die});
  assert.equal(r.chat.content.roll.dice[0].total,8,`die ${die}`);
  assert.equal(r.chat.content.roll.total,20,`die ${die}`);
  assert.deepEqual(r.chat.content.notes,
    ['[[/roll 1d20 + 12]] reroll source','Exceptional Skill']);
  assert.deepEqual(r.storedNotes,['[[/roll 1d20 + 12]] reroll source']);
  assert.equal(r.chat.flavor,'Test43 rolls for Acrobatics!');
}
// Boundaries the shipped code sets: 1, 8 and 20 unchanged, no note.
for(const die of [1,8,20]){
  r=await run({die});
  assert.equal(r.chat.content.roll.dice[0].total,die);
  assert.equal(r.chat.content.roll.total,die+12);
  assert.deepEqual(r.chat.content.notes,r.storedNotes);
}
// Non-exceptional skill and no exceptional values: unchanged.
r=await run({die:3},{label:'Stealth'});
assert.equal(r.chat.content.roll.total,15);
r=await run({die:3,exceptional:[]});
assert.equal(r.chat.content.roll.total,15);
// Multi-word title-case label matches its lowercase value.
r=await run({die:4,exceptional:['knowledge (bureaucracy)']},
  {label:'Knowledge (Bureaucracy)',key:'@KnowledgeBureaucracy'});
assert.equal(r.chat.content.roll.total,20);
assert.ok(r.chat.content.notes.includes('Exceptional Skill'));
// Missing label: no crash, no exceptional change (pre-fix includes(undefined)
// was also false; the !!label guard keeps that).
r=await run({die:3},{label:undefined,key:undefined});
assert.equal(r.chat.content.roll.total,15); assert.equal(r.chat.flavor,'');
// Situational label does not match the base skill (disclosed, untouched).
r=await run({die:3},{label:'Acrobatics (Jump)'});
assert.equal(r.chat.content.roll.total,15);
console.log('lane S (exceptional skill case + notes copy) PASS');
