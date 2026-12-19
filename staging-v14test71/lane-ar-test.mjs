// Lane AR v14test68: flat-footed Reflex loses dodge bonuses
// (core pp.84,86,145; audit C9/T24 core case). Executes the ACTUAL
// DefenseFunctions.resolvedRef/_resolveFFRef/applyBonuses (whole class from
// defenses.mjs) and the actual util maths (toNumber, resolveValueArray);
// only Foundry globals, fixtures, inheritable-attribute collection (fixture
// values by key) and equipped items (none) are stubbed. The unmodified copy
// was probed before the edit: Reflex 23 (Dex +3, Dodge +2) -> flat-footed
// 20, keeping the Dodge +2 row (the defect); Dex -2 -> 18/18. The pre-fix
// build below restores exactly the shipped-before filter.
// Scope: the one filter only. Flat-footed duration wording, any manual
// override, strain Dex handling (C5), cover and vehicle terms are held.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=b?x.indexOf(b,i):x.length;assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
const defSrc=src('./swse/module/actor/data/templates/defenses.mjs'),
      util=src('./swse/module/common/util.mjs');
const FIXED='bonuses = bonuses.filter(b => !(((b.type === "Ability" || b.type === "Dodge") && b.value > -1) || b.type === "Encumbrance"));';
const OLD='bonuses = bonuses.filter(b => !((b.type === "Ability" && b.value > -1) || b.type === "Encumbrance"));';

// Pins: one v14test68 site, exact filter, Dodge row still pushed into normal
// Reflex from bonusDodgeReflexDefense SUM, and the legacy defense.mjs copy
// is dead (resolveDefenses is exported but imported nowhere; actor.mjs
// imports only generateArmorBlock) and left alone.
assert.equal(defSrc.split('v14test68:').length-1,1);
assert.ok(defSrc.includes(FIXED));
assert.ok(!defSrc.includes(OLD));
assert.ok(defSrc.includes('bonuses.push({value: bonusDodgeReflexDefense["SUM"], type: "Dodge"});'));
assert.ok(defSrc.includes('attributeKey: "bonusDodgeReflexDefense"'));
{ const root=new URL('./swse/module/',import.meta.url).pathname; const hits=[];
  for(const f of fs.readdirSync(root,{recursive:true}))
    if(/\.(mjs|js)$/.test(f))
      for(const l of fs.readFileSync(root+f,'utf8').split('\n'))
        if(l.includes('_resolveFFRef')) hits.push(f+': '+l.trim());
  // Active template (call + definition) and dead legacy (call + definition).
  assert.equal(hits.length,4,hits.join('\n'));
  assert.equal(hits.filter(h=>h.startsWith('actor/data/templates/defenses.mjs')).length,2);
  assert.equal(hits.filter(h=>h.startsWith('actor/defense.mjs')).length,2);
  const imports=[];
  for(const f of fs.readdirSync(root,{recursive:true}))
    if(/\.(mjs|js)$/.test(f))
      for(const l of fs.readFileSync(root+f,'utf8').split('\n'))
        if(/import.*resolveDefenses/.test(l)) imports.push(f+': '+l.trim());
  assert.deepEqual(imports,[]);
  assert.ok(src('./swse/module/actor/actor.mjs').includes('import {generateArmorBlock} from "./defense.mjs";'));
}

const code=[seg(util,'export function unique','\nexport function notEmpty'),
 seg(util,'export function toBoolean','\nexport function resolveAttackRange'),
 seg(util,'export function resolveValueArray','\nexport function getVariableFromActorData'),
 seg(util,'export function getVariableFromActorData','\n/**\n *\n * @param types'),
 seg(util,'export function changeTypeOf','\nexport function getEntityFromCompendiums')]
 .join('\n').replaceAll('export function','function');
const U=eval('(()=>{'+code+';return {toNumber,resolveValueArray};})()');
let F={};
function build(prefix=false){
 let s=defSrc.slice(defSrc.indexOf('export class DefenseFunctions')).replace('export class','class');
 if(prefix){ s=s.replace(FIXED,OLD); assert.ok(s.includes(OLD)); }
 return new Function('getInheritableAttribute','damageReductionDisplay','equippedItems','resolveValueArray','toNumber','CONFIG','game',
  s+'; return DefenseFunctions;')(
  ({attributeKey})=>({classReflexDefenseBonus:F.class??1,reflexDefenseBonus:{SUM:F.misc??2},
    naturalArmorReflexDefenseBonus:F.natural??1,bonusDodgeReflexDefense:{SUM:F.dodge??2}})[attributeKey] ?? 0,
  ()=>0,()=>[],U.resolveValueArray,U.toNumber,
  {SWSE:{Defense:{defense:{reflex:{ability:'dex',droidAbility:'dex'}}}}},
  {settings:{get:(n,k)=>k==='enableEncumbranceByWeight'?(F.setting??true):undefined}});
}
const Fixed=build(), Pre=build(true);
// Level 4 (armor/level term 4, no armor), Dex +3, class +1, misc +2,
// dodge +2, natural +1: Reflex 23 unless stated.
function run(Cls,opts={}){
 F=opts; const sys=Object.create(Cls.prototype);
 sys.defense={ref:{}}; sys.overrides=opts.overrides??{}; sys.abilities={dex:{mod:opts.dex??3}};
 const actor={type:'character',system:sys,heroicLevel:opts.level??4,isDroid:!!opts.droid,
  itemTypes:{armor:[]},effects:[],carriedWeight:opts.carried??0,strainCapacity:opts.strain??100,
  vars:{},setResolvedVariable(k,v){this.vars[k]=v}};
 sys.parent=actor;
 const ref=sys.resolvedRef(opts.condition??0);
 return {ref,ff:ref.defenseModifiers[0],actor,sys};
}

// Pre-fix defect re-asserted: dodge kept flat-footed, row and all.
assert.equal(run(Pre).ref.total,23);
assert.equal(run(Pre).ff.total,20);                       // the defect
assert.ok(run(Pre).ff.miscBonusTip.includes('Dodge Bonus: 2'));
assert.equal(run(Pre,{dex:-2}).ff.total,18);
assert.equal(run(Pre,{dodge:5}).ff.total,23);
assert.equal(run(Pre).actor.vars['@RefFFDef'],20);

// The fix: normal Reflex unchanged; flat-footed loses Dex bonus AND dodge,
// keeps everything else, breakdown row gone, resolved variable agrees.
{ const r=run(Fixed);
  assert.equal(r.ref.total,23);
  assert.ok(r.ref.miscBonusTip.includes('Dodge Bonus: 2'));
  assert.equal(r.ff.total,18);
  assert.equal(r.ff.name,'Reflex (Flat-Footed)');
  assert.equal(r.ff.miscBonusTip,'Miscellaneous Bonus: 2\nCondition Bonus: 0\nNatural Bonus: 1');
  assert.equal(r.ff.miscBonus,3);
  assert.equal(r.ff.armorBonus,4); assert.equal(r.ff.classBonus,1);
  assert.equal(r.ff.abilityBonus,0);
  assert.equal(r.actor.vars['@RefFFDef'],18);
  assert.equal(r.actor.vars['@RefDef'],23); }
for(const dodge of [1,2,5,10]){
  assert.equal(run(Fixed,{dodge}).ref.total,21+dodge,''+dodge);
  assert.equal(run(Fixed,{dodge}).ff.total,18,''+dodge);   // all of it, once
  assert.ok(!run(Fixed,{dodge}).ff.miscBonusTip.includes('Dodge'),''+dodge); }
assert.equal(run(Fixed,{dodge:0}).ff.total,18);            // no dodge: unchanged
assert.equal(run(Fixed,{dodge:0}).ff.total,run(Pre,{dodge:0}).ff.total);

// Dex penalty kept, dodge still lost (audit C9); Dex 0 alike.
{ const r=run(Fixed,{dex:-2});
  assert.equal(r.ref.total,18); assert.equal(r.ff.total,16);
  assert.equal(r.ff.abilityBonus,-2); }
assert.equal(run(Fixed,{dex:-1}).ff.total,17);
assert.equal(run(Fixed,{dex:0}).ff.total,18);
assert.equal(run(Fixed,{dex:0}).ref.total,20);

// Other terms untouched: condition, class, misc, natural, level, droid path.
assert.equal(run(Fixed,{condition:-5}).ff.total,13);
assert.equal(run(Fixed,{condition:-5}).ref.total,18);
assert.ok(run(Fixed,{condition:-5}).ff.miscBonusTip.includes('Condition Modifier: -5'));
assert.equal(run(Fixed,{class:0,misc:0,natural:0}).ff.total,14);
assert.equal(run(Fixed,{level:10}).ff.total,24);
assert.equal(run(Fixed,{droid:true}).ff.total,18);

// Strain/encumbrance existing behaviour only (C5 held, not decided): the
// Encumbrance row is still dropped flat-footed, so strained and unstrained
// flat-footed agree; the strained Dex-penalty Reflex quirk is unchanged.
assert.equal(run(Fixed,{carried:100}).ref.total,20);
assert.equal(run(Fixed,{carried:100}).ff.total,18);
assert.equal(run(Fixed,{carried:100,dex:-2}).ref.total,20); // C5 as found
assert.equal(run(Fixed,{carried:100,dex:-2}).ff.total,16);
assert.equal(run(Fixed,{carried:100,setting:false}).ref.total,23);

// Edges pinned, no guard invented: a Dodge penalty row (-1 or lower, the
// existing Ability convention) is kept flat-footed; a normal-Reflex
// override does not rewrite the derived flat-footed row (existing behaviour,
// override UX held with T24).
assert.equal(run(Fixed,{dodge:-2}).ff.total,16);
assert.ok(run(Fixed,{dodge:-2}).ff.miscBonusTip.includes('Dodge Modifier: -2'));
assert.equal(run(Fixed,{dodge:-1}).ff.total,17);
{ const r=run(Fixed,{overrides:{ref:30}});
  assert.equal(r.ref.total,30); assert.equal(r.ff.total,18); }
console.log('lane AR (flat-footed dodge) PASS');
