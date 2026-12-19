// Lane ae (v14test55): resolvedWill pushed the -2 implant penalty
// straight into bonuses, so it counted in the total but the misc column
// and tooltip never showed it. Executes actual resolvedWill +
// implantInterference + actual resolveValueArray block; attribute reads
// and CONFIG are harness stubs.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const def=src('./swse/module/actor/data/templates/defenses.mjs'),
      util=src('./swse/module/common/util.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=b?x.indexOf(b,i):x.length;assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
globalThis.CONFIG={SWSE:{Defense:{defense:{will:{ability:'wis',droidAbility:'wis'}}}}};
const resolveCode=[
  seg(util,'export function unique','\nexport function notEmpty'),
  seg(util,'export function toBoolean','\nexport function resolveAttackRange'),
  seg(util,'export function resolveValueArray','\nexport function getVariableFromActorData')
].join('\n').replaceAll('export function','function');
function build(prefix=false){
  let methods=seg(def,'resolvedWill(condition)','\n    resolvedRef(condition)');
  if(prefix){
    methods=methods
      .replace(/ *\/\/ v14test55:[\s\S]*?const implantPenalty = this\.implantInterference\(actor\);\n/,
               '        bonuses.push(...this.implantInterference(actor))\n')
      .replace('let miscBonuses = [otherBonus, condition, ...implantPenalty];',
               'let miscBonuses = [otherBonus, condition];')
      .replace(/ *if \(implantPenalty\.length\)[^\n]*\n/,'');
    assert.ok(!methods.includes('implantPenalty')&&methods.includes('bonuses.push(...this.implantInterference'),methods);
  }
  const body=resolveCode+'\nclass C{'+methods+'}\nreturn C;';
  return eval('((getInheritableAttribute)=>{'+body+'})')(
    ({entity,attributeKey})=>entity._attrs[attributeKey]);
}
const Fixed=build(), Pre=build(true);
function run(Cls,attrs={},condition=0,overrides={}){
  const actor={type:'character',heroicLevel:5,isDroid:false,
    system:{abilities:{wis:{mod:2}}},setResolvedVariable(){},
    _attrs:{classWillDefenseBonus:2,
      willDefenseBonus:{SUM:3,SUMMARY:'Will Bonus: 3;  '},
      applyBonusTo:[],implantDisruption:false,implantTraining:false,...attrs}};
  const o=new Cls(); o.parent=actor; o.defense={}; o.overrides=overrides;
  return o.resolvedWill(condition);
}
const breakdown=w=>10+w.armorBonus+w.abilityBonus+w.classBonus+w.miscBonus;

// Reproduction: total includes -2, breakdown/misc/tip do not
let w=run(Pre,{implantDisruption:true});
assert.deepEqual([w.total,w.miscBonus,breakdown(w)],[20,3,22]);
assert.ok(!w.miscBonusTip.includes('Implant'));

// Fixed: same total, misc and tip carry it, breakdown adds up
w=run(Fixed,{implantDisruption:true});
assert.deepEqual([w.total,w.miscBonus,breakdown(w)],[20,1,20]);
assert.match(w.miscBonusTip,/Implant Interference: -2;  Condition: 0;/);

// Condition and applyBonusTo still in misc alongside it
w=run(Fixed,{implantDisruption:true,applyBonusTo:['customBonus:will'],
  customBonus:{SUM:4,SUMMARY:'Custom: 4;  '}},-1);
assert.deepEqual([w.total,w.miscBonus,breakdown(w)],[23,4,23]);
assert.match(w.miscBonusTip,/Custom: 4;  Implant Interference: -2;  Condition: -1;/);

// Controls identical before/after: none, training alone, both, override total
for(const Cls of [Pre,Fixed]){
  for(const attrs of [{},{implantTraining:true},
                      {implantDisruption:true,implantTraining:true}]){
    const x=run(Cls,attrs);
    assert.deepEqual([x.total,x.miscBonus,breakdown(x)],[22,3,22]);
    assert.ok(!x.miscBonusTip.includes('Implant'));
  }
  assert.equal(run(Cls,{implantDisruption:true},0,{will:99}).total,99);
}
// Override breakdown stays derived, now including the penalty in misc
assert.equal(run(Fixed,{implantDisruption:true},0,{will:99}).miscBonus,1);

// Reachability: characters prepare Will, vehicles do not
assert.match(def,/system\.defense\.will = this\.resolvedWill\(condition\);/);
const veh=seg(def,'_prepareVehicleDefenseDerivedData()','\n    _getEquipmentMaxDexBonus');
assert.ok(!veh.includes('resolvedWill'));
console.log('lane ae PASS');
