// Lane y (v14test49): Fortitude breakdown column must include the
// equipment bonus. resolvedFort pushes heroic level and equipment as two
// "Armor" rows, both in the total, but applyBonuses used find() (first
// only) and misc excludes Armor. Executes the actual DefenseFunctions
// (resolvedFort/applyBonuses/_getEquipmentFortBonus) and actual toNumber;
// imports/CONFIG/foundry stubbed, resolveValueArray numeric-sum stub.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const util=src('./swse/module/common/util.mjs');
const toNumber=util.slice(util.indexOf('export function toNumber'),
  util.indexOf('\n}\n',util.indexOf('export function toNumber'))+3).replace('export ','');
let code=src('./swse/module/actor/data/templates/defenses.mjs')
  .replace(/^import.*$/gm,'').replaceAll('export class','class');
const FIXED='defense.armorBonus = bonuses.filter(b => b.type === "Armor").reduce((acc, b) => acc + toNumber(b.value), 0);';
assert.ok(code.includes(FIXED));
function build(prefix=false){
  let c=code;
  if(prefix){ c=c.replace(FIXED,'defense.armorBonus = bonuses.find(b => b.type === "Armor")?.value || 0;');
    assert.ok(!c.includes(FIXED)); }
  return new Function('foundry','CONFIG','getInheritableAttribute','equippedItems','resolveValueArray',
    toNumber+c+'; return DefenseFunctions;')(
    {data:{fields:{}}},
    {SWSE:{Defense:{defense:{fortitude:{ability:'con',droidAbility:'str'}}}}},
    ({entity,attributeKey})=>entity._attrs[attributeKey],
    ()=>[],
    vs=>vs.reduce((a,v)=>a+Number(typeof v==='object'?v.value:v),0));
}
const Fixed=build(), Prefix=build(true);
function fort(Cls,{level=5,equip=2,con=3,cls=1,misc=1,condition=0,override}={}){
  const f=Object.create(Cls.prototype);
  f.defense={}; f.overrides=override===undefined?{}:{fort:override};
  f.parent={heroicLevel:level,isDroid:false,ignoreCon:()=>false,
    items:equip?[{system:{equipped:'equipped'},fortitudeDefenseBonus:equip}]:[],
    system:{abilities:{con:{mod:con},str:{mod:0}}},
    _attrs:{classFortitudeDefenseBonus:cls,fortitudeDefenseBonus:{SUM:misc}},
    setResolvedVariable(){}};
  return f.resolvedFort(condition);
}
const columns=d=>10+d.armorBonus+d.abilityBonus+d.classBonus+d.miscBonus;

// Reproduction: level 5, equipment +2, Con +3, class +1, misc +1 = 22.
const before=fort(Prefix), after=fort(Fixed);
assert.equal(before.total,22); assert.equal(before.armorBonus,5);
assert.equal(columns(before),20); // equipment +2 in no column
assert.equal(after.total,22); assert.equal(after.armorBonus,7);
assert.equal(columns(after),22);
assert.equal(after.abilityBonus,3); assert.equal(after.classBonus,1);
assert.equal(after.miscBonus,1); assert.ok(!after.miscBonusTip.includes('Armor'));
// Total/value/name/override key untouched by the display fix.
for(const k of ['total','value','name','overrideKey','abilityBonus','classBonus','miscBonus','miscBonusTip'])
  assert.equal(after[k],before[k],k);

// Level 0 with equipment: pre-fix find() hit the 0 row (0 || 0).
assert.equal(fort(Prefix,{level:0}).armorBonus,0);
const l0=fort(Fixed,{level:0}); assert.equal(l0.armorBonus,2);
assert.equal(columns(l0),l0.total);
// No equipment: identical before/after.
assert.deepEqual(fort(Fixed,{equip:0}),fort(Prefix,{equip:0}));
assert.equal(fort(Fixed,{equip:0}).armorBonus,5);
// String condition (prepare passes the change value through): columns
// still add to the total.
const cond=fort(Fixed,{condition:'-2'});
assert.equal(cond.total,20); assert.equal(columns(cond),20);
// Override: total is the override, breakdown stays derived (test33).
const ov=fort(Fixed,{override:30});
assert.equal(ov.total,30); assert.equal(ov.armorBonus,7); assert.equal(columns(ov),22);
assert.equal(fort(Fixed,{override:0}).total,0);

// Single-Armor callers (Reflex/Flat-Footed shape) identical before/after.
function apply(Cls,bonuses,total){ const d={}; Object.create(Cls.prototype).applyBonuses(d,total,bonuses); return d; }
const ref=[{value:10,type:'Base'},{value:6,type:'Armor'},{value:2,type:'Ability'},
  {value:1,type:'Class'},{value:1,type:'Dodge'},{value:0,type:'Condition'}];
assert.deepEqual(apply(Fixed,ref,20),apply(Prefix,ref,20));
assert.equal(apply(Fixed,ref,20).armorBonus,6);
const ff=ref.filter(b=>b.type!=='Ability');
assert.deepEqual(apply(Fixed,ff,18),apply(Prefix,ff,18));
// No Armor row at all: 0, as before.
assert.equal(apply(Fixed,[{value:10,type:'Base'}],10).armorBonus,0);
assert.equal(apply(Prefix,[{value:10,type:'Base'}],10).armorBonus,0);

// Reachability: two Armor pushes in resolvedFort, one in resolvedRef,
// sheet renders def.armorBonus, legacy column summed equipment+level.
const def=src('./swse/module/actor/data/templates/defenses.mjs');
const fortBlock=def.slice(def.indexOf('resolvedFort('),def.indexOf('resolvedWill('));
assert.equal((fortBlock.match(/type: "Armor"/g)||[]).length,2);
assert.match(fortBlock,/_getEquipmentFortBonus/);
assert.match(src('./swse/templates/actor/parts/actor-defense-block.hbs'),/\{\{def\.armorBonus\}\}/);
assert.match(src('./swse/module/actor/defense.mjs'),/resolveValueArray\(\[equipmentBonus, heroicLevel\]\)/);
console.log('lane y PASS');
