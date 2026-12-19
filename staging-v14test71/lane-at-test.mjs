// Lane AT v14test70: the 2026-12-18 SWSE rulings set (TEST59-BOOK-AUDIT
// addenda + GATED-RESEARCH-2026-12-18). Executes the ACTUAL shipped code
// wherever it is extractable; Foundry globals and document fixtures are
// stubbed. T1 Enter-to-attack is Matt's, unchanged (the options dialog
// keeps its top-level attack callback, pinned under T27).
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
const util=src('./swse/module/common/util.mjs'), actorSrc=src('./swse/module/actor/actor.mjs'),
  choiceSrc=src('./swse/module/choice/choice.mjs'), swseSrc=src('./swse/module/swse.mjs'),
  warningsSrc=src('./swse/module/actor/warnings.mjs'), shieldsSrc=src('./swse/module/actor/data/templates/shields.mjs'),
  healthSrc=src('./swse/module/actor/health.mjs'), itemSrc=src('./swse/module/item/item.mjs');

// ---------- T2: centre-to-centre distance, every diagonal counts 2 ----------
const getDistance=eval('('+seg(util,'export function getDistance','\n}\n\nexport function mergeColor')
  .replace('export function getDistance','function getDistance')+'\n})');
assert.equal(getDistance({x:0,y:0},{x:3,y:0}),3);
assert.equal(getDistance({x:0,y:0},{x:1,y:1}),2);   // one diagonal = 2 (book p.158)
assert.equal(getDistance({x:0,y:0},{x:2,y:2}),4);   // two diagonals = 4 (old 1212 gave 3)
assert.equal(getDistance({x:0,y:0},{x:3,y:1}),4);
const getTokenDistanceInSquares=eval('('+seg(util,'export function getTokenDistanceInSquares','\n}\n')
  .replace('export function getTokenDistanceInSquares','function getTokenDistanceInSquares')+'\n})');
const tok=(x,y,w=1,h=1)=>({x,y,document:{width:w,height:h},scene:{dimensions:{size:100}}});
// Target as a token placeable (what game.user.targets yields): x/y in
// pixels, grid size on its document.
const doc=(x,y,w=1,h=1)=>({transform:{},x,y,document:{x,y,width:w,height:h}});
// 1x1 tokens two squares apart, centre to centre.
assert.equal(getTokenDistanceInSquares(tok(0,0),doc(200,0)),2);
// Same square: 0. Diagonal neighbour: 2 (diagonal counts 2).
assert.equal(getTokenDistanceInSquares(tok(0,0),doc(0,0)),0);
assert.equal(getTokenDistanceInSquares(tok(0,0),doc(100,100)),2);
// 2x2 source measures from its footprint centre (100,100), not top-left:
// old top-left Chebyshev read 2 here; centre-to-centre reads dx2+dy1=3.
assert.equal(getTokenDistanceInSquares(tok(0,0,2,2),doc(200,0)),3);
assert.match(util,/v14test70 \(T2, Matt ruling 2026-12-18\)/);

// ---------- T3/T7: uncleared choices recorded, never a block ----------
const recordUnclearedChoice=eval('('+seg(choiceSrc,'export function recordUnclearedChoice','\n}\n')
  .replace('export function recordUnclearedChoice','function recordUnclearedChoice')+'\n})');
const clearUnclearedChoice=eval('('+seg(choiceSrc,'export function clearUnclearedChoice','\n}\n')
  .replace('export function clearUnclearedChoice','function clearUnclearedChoice')+'\n})');
{ const item={system:{}}; const ch={type:'STRING',description:'Pick a skill'};
  recordUnclearedChoice(item,ch); recordUnclearedChoice(item,ch); // deduped
  assert.deepEqual(item.system.unclearedChoices,[{type:'STRING',description:'Pick a skill'}]);
  clearUnclearedChoice(item,ch); assert.deepEqual(item.system.unclearedChoices,[]); }
assert.doesNotMatch(choiceSrc,/return \{success: false/);       // no choice path fails an add any more
assert.match(choiceSrc,/recordUnclearedChoice\(item, choice\);\s*\n\s*continue;/);

// ---------- T7: sheet warnings split shortfall (orange) / overage (blue) ----------
const warningsFromActor=new Function('getInheritableAttribute','getAvailableTrainedSkillCount',
  'XP_REQUIREMENT','meetsPrerequisites','game',
  seg(warningsSrc,'function getAvailableTrainedSkills(actor) {','\n}\n\nexport function warningsFromActor')
  +'\n}\n'
  +seg(warningsSrc,'export function warningsFromActor','\n}\n\nexport function errorsFromActor')
    .replace('export function warningsFromActor','function warningsFromActor')+'\n};return warningsFromActor;')(
  ()=>[],()=>({availableTrainedSkillCount:0,availableTrainedKnowledgeSkillCount:0}),
  {2:999999},()=>({doesFail:false}),{settings:{get:()=>false}});
const charFixture={type:'character',trainedSkills:[],species:{name:'Human'},classes:[{name:'Soldier'}],
  characterLevel:1,system:{attributeGenerationType:'Manual',details:{experience:0},inactiveProvidedFeats:[],skills:{}},
  availableItems:{'General Feats':-2,'Soldier Talents':3},
  items:[{finalName:'Skill Focus',type:'feat',system:{unclearedChoices:[{type:null,description:'Pick a skill'}]}}],
  itemTypes:{feat:[],talent:[],class:[]}};
{ const w=warningsFromActor(charFixture);
  assert.ok(w.some(s=>s.includes('class="overage"')&&s.includes('General Feats')&&s.includes('over by: 2')),w.join('|'));
  assert.ok(w.some(s=>s.includes('Soldier Talents remaining: 3')&&!s.includes('overage')),w.join('|'));
  assert.ok(w.some(s=>s.includes('Skill Focus (feat) has a choice still to make: Pick a skill')),w.join('|')); }
{ const w=warningsFromActor({type:'vehicle',isOverweight:true});
  assert.ok(w.some(s=>s.includes('Ship no longer capable of liftoff — overweight.')),w.join('|'));
  assert.deepEqual(warningsFromActor({type:'vehicle',isOverweight:false}),[]); }
assert.match(src('./swse/css/swse.css'),/\.swse \.overage \{\s*\n\s*background-color: #2456a6;\s*\n\s*color: white;/);

// ---------- T12: one shield only (per-source max, never a sum) ----------
function shieldHarness(text,start,end,strip){
  return eval('('+seg(text,start,end).replace(strip[0],strip[1])+'\n)');
}
const shieldAttrs=(attrs)=>({entity,attributeKey,reduce})=>{
  if(attributeKey==='shieldRating'&&!reduce) return attrs;
  if(attributeKey==='advancedShieldRating') return 0;
  if(attributeKey==='shieldFailureChance') return 0;
  return 0; };
function derivedMax(attrs){
  const prepare=shieldHarness(shieldsSrc,'    _prepareShieldsDerivedData() {','\n}\n',
    ['_prepareShieldsDerivedData()','function()']);
  const sh={shields:{value:0,max:null,override:null},overrides:{},
    parent:{effects:[],_shieldAttrs:attrs}};
  // route the stub through the fixture's parent
  const gai=shieldAttrs(attrs);
  const fn=new Function('getInheritableAttribute','return ('+prepare.toString()+')')(gai);
  fn.call(sh); return sh.shields.max;
}
assert.equal(derivedMax([{value:10,source:'a'},{value:20,source:'b'}]),20); // two sources: strongest only, NOT 30
assert.equal(derivedMax([{value:10,source:'a'},{value:5,source:'a'}]),15);  // one source's own changes total
assert.equal(derivedMax([{value:25,source:'a'}]),25);
{ const resolveShield=shieldHarness(healthSrc,'export function resolveShield(actor) {','\n/**\n *\n * @param actor',
    ['export function resolveShield','function resolveShield']);
  const fn=new Function('getInheritableAttribute','SWSEActor','return ('+resolveShield.toString()+')')(
    shieldAttrs([{value:10,source:'a'},{value:20,source:'b'}]),class{});
  const out=fn({system:{shields:{value:0,override:null}},effects:[]});
  assert.equal(out.max,20); }

// ---------- T12: SR drop trigger (exceeds generally; equals for droid / S&V generator) ----------
// Same harness pattern as lane AJ: the ACTUAL applyDamage, reduceCondition
// and changeShields, with inheritable-attribute data stubbed per fixture.
const condSrc=src('./swse/module/common/conditionalHelpers.mjs'), cfgSrc=src('./swse/module/common/config.mjs');
const toNumber=eval('('+seg(util,'export function toNumber','\n// v14test61:')
  .replace('export function toNumber','function toNumber')+')');
const innerJoin=eval('('+seg(util,'export function innerJoin','\n/**')
  .replace('export function innerJoin','function innerJoin')+')');
const COMMMA_LIST=eval(util.match(/export const COMMMA_LIST = (\/.*\/);/)[1]);
const bypassShields=eval('('+condSrc.slice(condSrc.indexOf('export function bypassShields'))
  .replace('export function bypassShields','function bypassShields').trim()+')');
const SWSE={conditionTrack:eval(cfgSrc.match(/SWSE\.conditionTrack = (\[.*\])/)[1])};
const mostBeneficialDamageReduction=new Function('toNumber','innerJoin','COMMMA_LIST',
  seg(util,'export function mostBeneficialDamageReduction','\n// v14test62: the displayed')
    .replace('export function','function')+';return mostBeneficialDamageReduction;')(toNumber,innerJoin,COMMMA_LIST);
const getInheritableAttribute=({entity,attributeKey})=>
  entity._attrs?.[attributeKey]??(attributeKey==='damageReduction'?[]:false);
let chatCards=[];
const toChat=async(content,x,t,o)=>chatCards.push({content,damage:o.flags.swse.context.damage});
const reduceCondition=eval('('+seg(actorSrc,'    async reduceCondition(number = 1) {','\n    ///end condition')
  .replace('async reduceCondition(number = 1)','async function(number = 1)')+')');
const changeShields=eval('('+seg(actorSrc,'    changeShields(number) {','\n    async activateStatusEffect')
  .replace('changeShields(number)','function(number)')+')');
const applyDamage=eval('('+seg(actorSrc,'    async applyDamage(options) {','\n    async resolveDamage')
  .replace('async applyDamage(options)','async function(options)')+')');
function dmgActor(o={}){const a={name:'T',uuid:'u',isDroid:o.droid??false,
  effects:[{statuses:new Set(['shield']),disabled:false}],
  _attrs:o.attrs??{},_condition:'0',takesFullDamageFromIon:false,isEffectedByStun:true,
  items:{get:id=>o.items?.[id]},
  system:{shields:{value:o.sr??0},health:{value:100},defense:{damageThreshold:{total:15}}},
  reduceCondition,changeShields,
  async setCondition(v){this._condition=v;},
  async safeUpdate(d){if('system.shields.value' in d)this.system.shields.value=d['system.shields.value'];return true;}};
  Object.defineProperty(a,'condition',{get(){return this._condition;}});return a;}
async function dmg(o,opts){chatCards=[];const a=dmgActor(o);
  await applyDamage.call(a,{affectDamageThreshold:true,...opts});
  return {shields:a.system.shields.value,damage:chatCards[0]?.damage};}
// General shield: damage EQUAL to SR does not drop it; exceeding does.
assert.deepEqual(await dmg({sr:5},{damage:5,damageType:'Energy'}),{shields:5,damage:0});
assert.deepEqual(await dmg({sr:5},{damage:6,damageType:'Energy'}),{shields:0,damage:1});
// Droid shield (p.197): an exact match drops SR 5 too.
assert.deepEqual(await dmg({sr:5,droid:true},{damage:5,damageType:'Energy'}),{shields:0,damage:0});
// S&V armor Shield Generator as the counting source: exact match drops.
assert.deepEqual(await dmg({sr:5,attrs:{shieldRating:[{value:5,source:'gen1'}]},
  items:{gen1:{name:'Shield Generator'}}},{damage:5,damageType:'Energy'}),{shields:0,damage:0});
// A different counting source (personal energy shield): exceeds only.
assert.deepEqual(await dmg({sr:5,attrs:{shieldRating:[{value:5,source:'es1'}]},
  items:{es1:{name:'Energy Shield, Medium'}}},{damage:5,damageType:'Energy'}),{shields:5,damage:0});

// ---------- T9: settled points pinned in the shipped text ----------
assert.match(actorSrc,/takesFullDamageFromIon/);
{ const ion=seg(actorSrc,'if(damageTypes.includes("Energy (Ion)")){','} else if(damageTypes.includes("Energy (Stun)")');
  assert.match(ion,/Math\.floor\(totalDamage \/ 2\)/); }        // halved ion rounds DOWN
assert.ok(actorSrc.indexOf('shields.value') < actorSrc.indexOf('mostBeneficialDamageReduction(damageReductions')); // SR before DR

// ---------- T16: combined class-skill list (union of all classes held) ----------
{ const i=actorSrc.indexOf('    _getClassSkills() {');
  const j=actorSrc.indexOf('\n    }\n',i); assert.ok(i>=0&&j>i);
  const text=actorSrc.slice(i,j+7).replace('_getClassSkills()','function _getClassSkills()');
  const stub=({entity})=>entity._classSkillValues??[];
  const _getClassSkills=new Function('getInheritableAttribute',text+';return _getClassSkills;')(stub);
  // Two classes held (Soldier + Scout): the list is the union of both.
  const fake={_classSkillValues:['Climb','Pilot','Survival','Knowledge (All Skills, Taken Individually)']};
  const skills=_getClassSkills.call(fake);
  for(const s of ['climb','pilot','survival','knowledge (tactics)','knowledge (galactic lore)'])
    assert.ok(skills.has(s),s); }
// Conditional bonus feats: traits are conditionally inheritable, evaluated
// on every prepare — automatic and bidirectional by construction (T16).
assert.match(util,/CONDITIONALLY_INHERITABLE_TYPES = \[ "trait"\]/);
assert.match(util,/meetsPrerequisites\(actor, possible\.system\.prerequisite/);
assert.match(util,/v14test70 \(T16, Matt ruling 2026-12-18\)/);

// ---------- T20: item hotbar macros removed ----------
assert.doesNotMatch(swseSrc,/createItemMacro/);
assert.doesNotMatch(swseSrc,/type === "item"\) \{\s*\n\s*await createItemMacro/);
assert.match(swseSrc,/v14test70 \(T20, Matt ruling 2026-12-18\)/);

// ---------- T27: right-click gives an options menu ----------
const attackOptions=new Function('Dialog','createAttackMacro','makeAttack','Attack',
  seg(util,'function performAttack(actor, type, attackKey, macro) {','\nexport function numericOverrideOptions')
    .replace('export function attackOptions','function attackOptions')
  +';return attackOptions;')(
  {},async()=>{},async()=>{},{TYPES:{SINGLE_ATTACK:'single',FULL_ATTACK:'full'}});
{ const opts=attackOptions({name:'A',attack:{attacks:[]}});
  assert.deepEqual(opts.map(o=>o.name),['Attack with options','Full Attack with options','Save Macro']); }

// ---------- T19: deleting a parent does NOT cascade-delete supplied items ----------
{ const i=actorSrc.indexOf('    async removeItems(itemIds) {');
  const j=actorSrc.indexOf('\n    async removeClassLevel',i); assert.ok(i>=0&&j>i);
  const text=actorSrc.slice(i,j);
  const cls=eval('(class {'+text+'})');
  const {removeItems,removeItem,releaseSuppliedItems}=cls.prototype;
  const gi=actorSrc.indexOf('    async getSuppliedItems(id) {');
  const gj=actorSrc.indexOf('\n    }\n',gi); assert.ok(gi>=0&&gj>gi);
  const getSuppliedItems=eval('('+actorSrc.slice(gi,gj+7)
    .replace('async getSuppliedItems(id)','async function(id)')+')');
  const deleted=[]; const updates=[];
  const blaster={id:'blaster',system:{items:[]}};
  const ammo={id:'ammo',system:{supplier:{id:'blaster',name:'Blaster'}},async safeUpdate(d){updates.push(d);this.system.supplier=d['system.supplier'];return true;}};
  const actor={items:{get:id=>({blaster,ammo})[id],filter:fn=>[blaster,ammo].filter(fn)},
    linkedActors:new Map(),async deleteEmbeddedDocuments(kind,ids){deleted.push(...ids);},
    removeItems,removeItem,releaseSuppliedItems,getSuppliedItems,
    async removeChildItems(){}};
  await actor.removeItem('blaster');
  assert.deepEqual(deleted,['blaster']);                 // only the parent is deleted
  assert.equal(ammo.system.supplier,null);                // the supplied piece stays, detached
  assert.deepEqual(updates,[{"system.supplier":null}]); }

// ---------- T21: overweight flag (crossing capacity warns; loading allowed) ----------
{ const i=actorSrc.indexOf('    get isOverweight() {');
  const j=actorSrc.indexOf('\n    }\n',i); assert.ok(i>=0&&j>i);
  const text=actorSrc.slice(i,j+7).replace('get isOverweight()','function isOverweight()');
  const isOverweight=new Function(text+';return isOverweight;')();
  const ship=(type,value,capacity)=>({type,cargoCapacity:{value,capacity}});
  assert.equal(isOverweight.call(ship('vehicle',60,'50')),true);
  assert.equal(isOverweight.call(ship('vehicle',50,'50')),false);  // at capacity: not over
  assert.equal(isOverweight.call(ship('vehicle',40,'50')),false);
  assert.equal(isOverweight.call(ship('character',60,'50')),false); }

// ---------- T24: flat-footed duration + GM-only toggle ----------
{ const ff=await import('./swse/module/module-support/flat-footed.mjs');
  assert.deepEqual(ff.flatFootedClearsOnAdvance({previousId:'a',currentId:'b',round:1}),['a']); // acted in surprise round
  assert.deepEqual(ff.flatFootedClearsOnAdvance({previousId:null,currentId:'b',round:1}),[]);   // still waiting in round 1
  assert.deepEqual(ff.flatFootedClearsOnAdvance({previousId:null,currentId:'b',round:2}),['b']); // first regular turn starts
  assert.deepEqual(ff.flatFootedClearsOnAdvance({previousId:'a',currentId:'a',round:2}),['a']); // deduped
  assert.equal(ff.isFlatFooted({flags:{swse:{flatFooted:true}}}),true);
  assert.equal(ff.isFlatFooted({flags:{swse:{}}}),false);
  globalThis.game={user:{isGM:false}};
  assert.equal(await ff.toggleFlatFooted({async update(){throw new Error('must not update');}}),false); // non-GM refused
  assert.match(src('./swse/module/module-support/flat-footed.mjs'),/GM only: Flat-Footed/); }

// ---------- T25: macro bank ----------
{ const mb=await import('./swse/module/module-support/macro-bank.mjs');
  const actor={id:'actor1',uuid:'Actor.actor1',name:'Test Hero',
    testUserPermission:(user,perm)=>user._ownsActor===true};
  const attackMacro={id:'m1',name:'Test Hero: Blaster',command:'game.swse.makeAttack({"actorId":"actor1","actorUUID":"Actor.actor1"});'};
  const varMacro={id:'m2',name:'Test Hero: Pilot',command:'game.swse.rollVariable("actor1", "pilot");'};
  const otherMacro={id:'m3',name:'Other',command:'game.swse.makeAttack({"actorId":"someoneElse"});'};
  assert.equal(mb.macroReferencesActor(attackMacro,actor),true);
  assert.equal(mb.macroReferencesActor(varMacro,actor),true);
  assert.equal(mb.macroReferencesActor(otherMacro,actor),false);
  const owner={id:'u1',isGM:false,_ownsActor:true,hotbar:{}};
  const hotbarUser={id:'u2',isGM:false,_ownsActor:false,hotbar:{1:'m1'}};
  const gm={id:'u3',isGM:true,_ownsActor:false,hotbar:{}};
  const bystander={id:'u4',isGM:false,_ownsActor:false,hotbar:{}};
  assert.deepEqual(mb.macroBankRecipients(attackMacro,actor,[owner,hotbarUser,gm,bystander]).map(u=>u.id),['u1','u2']);
  assert.match(src('./swse/module/module-support/macro-bank.mjs'),/Macro Bank/);
  assert.match(swseSrc,/initializeMacroBank\(\);/); }

// ---------- T28: full fighting-space table ----------
{ const {getGridSizeFromSize}=await import('./swse/module/actor/size.mjs');
  const {sizeArray}=await import('./swse/module/common/constants.mjs');
  assert.deepEqual(sizeArray.map(s=>getGridSizeFromSize(s)),
    [0.5,0.5,0.5,1,1,2,3,4,6,undefined,undefined,undefined]); }

// ---------- T32: the group ladder is stripping-only ----------
assert.match(itemSrc,/if \(this\.getStripping\("reduceRange"\)\?\.value\) \{\s*\n\s*resolvedSubtype = this\.reduceRange\(resolvedSubtype\);/);
assert.match(src('./swse/module/actor/attack/attack.mjs'),/if \(item\.stripping\["reduceRange"\]\?\.value\) \{\s*\n\s*resolvedSubtype = reduceWeaponRange\(resolvedSubtype\);/);
{ const root=new URL('./swse/module/',import.meta.url).pathname; const hits=[];
  for(const f of fs.readdirSync(root,{recursive:true}))
    if(/\.(mjs|js)$/.test(f))
      for(const l of fs.readFileSync(root+f,'utf8').split('\n'))
        if(/reduceWeaponRange\(|reduceRange\(/.test(l)&&!l.trim().startsWith('//')) hits.push(f+': '+l.trim());
  // Exactly 4: the two definitions (item.mjs) + the two call sites, both
  // of which sit directly under a stripping gate (asserted above).
  assert.equal(hits.length,4,hits.join('\n')); }
console.log('lane AT (2026-12-18 rulings set) PASS');
