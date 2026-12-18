// Lane aa (v14test51): Reduce Range stripping used non-canonical names.
// The ladder held bare 'Thrown' (not a SWSE.Combat.range grid key) and
// the alias matched only the singular 'Simple Ranged Weapon', while the
// canonical weapon subtype is the plural. So a stripped Simple Ranged
// Weapons attack reduced to undefined and crashed in
// #mapToStandardRanges, and a stripped Pistol reduced to 'Thrown' and
// threw in rangePenalty (Object.entries of a missing grid). Executes
// the actual reduceWeaponRange, SWSEItem.reduceRange,
// #mapToStandardRanges, rangePenalty and the actual config range grids;
// only game.settings and Foundry's String#titleCase are stubbed.
// Limits: no Foundry runtime; canReduceRange/stripping UI pinned by
// source; non-canonical 'Ranged Weapons' subtype still reduces to
// undefined (disclosed, untouched).
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const item=src('./swse/module/item/item.mjs');
const atk=src('./swse/module/actor/attack/attack.mjs');
const cfg=src('./swse/module/common/config.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};

if(!String.prototype.titleCase)
  String.prototype.titleCase=function(){return this.replace(/\b\w/g,c=>c.toUpperCase());};

// Actual config grids (vanilla and halfRange both exercised below).
let rangeType='vanilla';
const game={settings:{get:()=>rangeType}};
const SWSE=eval('((game)=>{'+
  seg(cfg,'export const SWSE','\nSWSE.Abilities').replace('export const','const')+
  ';return SWSE;})')(game);
const CONFIG={SWSE};
const outOfRange='out of range';
assert.match(atk,/export const outOfRange = "out of range";/);

const mapCode=seg(atk,'#mapToStandardRanges(range) {','\n    get attackKey')
  .replace('#mapToStandardRanges','function mapToStandardRanges');
const penaltyCode=seg(atk,'    rangePenalty(distance) {','\n    get meleeRange').trim();

function revert(code,varName){
  let c=code
    .replace('["Melee", "Thrown Weapons",','["Melee", "Thrown",')
    .replace(`(${varName} === 'Simple Ranged Weapon' || ${varName} === 'Simple Ranged Weapons')`,
             `${varName} === 'Simple Ranged Weapon'`)
    .replace(`((${varName} === 'Grenades' || ${varName} === 'Thrown') ? "Thrown Weapons"`,
             `(${varName} === 'Grenades' ? "Thrown"`);
  assert.ok(!c.includes("'Simple Ranged Weapons') ?")&&!c.includes('"Thrown Weapons", "Pistols"'),c);
  return c;
}
function build(prefix=false){
  let fn=seg(item,'export function reduceWeaponRange','\n}').replace('export function','function')+'\n}';
  let method=seg(item,'    reduceRange(finalWeaponRange) {','\n    reduceDamage').trim();
  if(prefix){ fn=revert(fn,'range'); method=revert(method,'finalWeaponRange'); }
  return eval('((SWSE,CONFIG,outOfRange)=>{'+fn+'\n'+mapCode+
    '\nconst holder={'+method+',\n'+penaltyCode+'};'+
    'return {reduceWeaponRange,mapToStandardRanges,holder};})')(SWSE,CONFIG,outOfRange);
}
const fixed=build(), prefix=build(true);
const penalty=(b,range,distance,isInaccurate=false)=>{
  const r=b.holder.rangePenalty.call({range,isInaccurate},distance);
  return {penalty:r.penalty,range:r.range.toLowerCase()}; // titleCase stub varies by lane
};

// Pre-fix reproduction.
assert.equal(prefix.reduceWeaponRange('Simple Ranged Weapons'),undefined);
assert.throws(()=>prefix.mapToStandardRanges(prefix.reduceWeaponRange('Simple Ranged Weapons')),TypeError);
assert.equal(prefix.reduceWeaponRange('Pistols'),'Thrown');
assert.equal(prefix.mapToStandardRanges('Thrown'),'Thrown');
assert.equal(SWSE.Combat.range['Thrown'],undefined);
assert.throws(()=>penalty(prefix,'Thrown',5),TypeError);
assert.equal(prefix.holder.reduceRange('Simple Ranged Weapons'),undefined);
assert.equal(prefix.holder.reduceRange('Pistols'),'Thrown');

// Fixed ladder, both duplicate reducers identical on every input.
const cases={
  'Heavy Weapons':'Rifles','Rifles':'Pistols','Pistols':'Thrown Weapons',
  'Simple Ranged Weapons':'Thrown Weapons','Simple Ranged Weapon':'Thrown Weapons',
  'Grenades':'Melee','Thrown':'Melee','Thrown Weapons':'Melee','Melee':undefined};
for(const [input,expected] of Object.entries(cases)){
  assert.equal(fixed.reduceWeaponRange(input),expected,input);
  assert.equal(fixed.holder.reduceRange(input),expected,'method '+input);
}
// Already-correct reductions identical before/after.
for(const input of ['Heavy Weapons','Rifles','Grenades'])
  assert.equal(fixed.reduceWeaponRange(input),prefix.reduceWeaponRange(input),input);
// Disclosed, untouched: non-canonical 'Ranged Weapons' (canReduceRange
// lists it, no canonical subtype/grid) still falls off the ladder.
assert.equal(fixed.reduceWeaponRange('Ranged Weapons'),undefined);
assert.equal(fixed.reduceWeaponRange('Exotic Ranged Weapons'),undefined);

// Every fixed reduction maps onto a real grid, vanilla and halfRange,
// and rangePenalty resolves instead of throwing.
for(const type of ['vanilla','halfRange']){
  rangeType=type;
  for(const input of ['Heavy Weapons','Rifles','Pistols','Simple Ranged Weapons','Grenades','Thrown Weapons']){
    const mapped=fixed.mapToStandardRanges(fixed.reduceWeaponRange(input));
    assert.ok(SWSE.Combat.range[mapped],type+' '+input+' -> '+mapped);
  }
}
rangeType='vanilla';
assert.equal(fixed.mapToStandardRanges(fixed.reduceWeaponRange('Grenades')),'Melee Weapons');
// Stripped pistol / simple ranged: Thrown Weapons grid bands.
for(const input of ['Pistols','Simple Ranged Weapons']){
  const r=fixed.mapToStandardRanges(fixed.reduceWeaponRange(input));
  assert.deepEqual(penalty(fixed,r,6),{penalty:0,range:'point-blank'});
  assert.deepEqual(penalty(fixed,r,8),{penalty:-2,range:'short'});
  assert.deepEqual(penalty(fixed,r,10),{penalty:-5,range:'medium'});
  assert.deepEqual(penalty(fixed,r,12),{penalty:-10,range:'long'});
  assert.equal(penalty(fixed,r,13).range,'out of range');
  assert.equal(penalty(fixed,r,12,true).range,'out of range'); // inaccurate, test32 intact
}
// Unstripped controls unchanged.
assert.equal(fixed.mapToStandardRanges('Grenades'),'Thrown Weapons');
assert.equal(fixed.mapToStandardRanges('Lightsabers'),'Melee Weapons');
assert.deepEqual(penalty(fixed,'Pistols',20),{penalty:0,range:'point-blank'});

// Reachability pins: canonical plural subtype and grid key, stripping
// gate, both attack and item consumers.
const constants=src('./swse/module/common/constants.mjs');
assert.match(constants,/"weapon": \[[^\]]*"Simple Ranged Weapons"/);
assert.ok(!constants.includes("'Simple Ranged Weapon'"));
assert.match(item,/let subtypes = \["pistols", "rifles", "ranged weapons", "grenades", "heavy weapons", "simple ranged weapons", "thrown"\]/);
assert.match(item,/createStripping\('reduceRange', "Reduce Range", this\.canReduceRange\)/);
assert.match(atk,/item\.stripping\["reduceRange"\]\?\.value\) \{\s+resolvedSubtype = reduceWeaponRange\(resolvedSubtype\);/);
assert.match(item,/this\.getStripping\("reduceRange"\)\?\.value\) \{\s+resolvedSubtype = this\.reduceRange\(resolvedSubtype\);/);
console.log('lane aa PASS');
