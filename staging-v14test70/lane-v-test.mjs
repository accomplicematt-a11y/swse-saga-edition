// Lane v (v14test46): change priorities must resolve numerically, not
// lexicographically ("10" before "2"). Executes the actual util.mjs block
// (changeTypeOf through resolveValuesReduce, actual toNumber); only
// resolveExpression (numeric passthrough) and resolveValueArray (unused by
// the tested paths) are stubbed.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const util=src('./swse/module/common/util.mjs');

const toNumber=util.slice(util.indexOf('export function toNumber'),
  util.indexOf('\n}\n',util.indexOf('export function toNumber'))+3).replace('export ','');
let block=util.slice(util.indexOf('export function changeTypeOf'),
  util.indexOf('export function reduceArray')).replaceAll('export function','function');
assert.ok(block.includes('function resolveExpressionReduce'));
assert.ok(block.includes('function resolveValuesReduce'));

function build(variant='fixed'){
  let b=block;
  if(variant!=='fixed'){ // revert the override-clear compare
    b=b.replace('Number(lastPriority) < Number(priority)','lastPriority < priority');
  }
  if(variant==='prefix'){ // and both sorts
    b=b.replaceAll('.sort((a, b) => a - b)','.sort()');
    assert.ok(!b.includes('a - b'));
  }
  return new Function('resolveExpression','resolveValueArray',
    toNumber+b+'; return {resolveExpressionReduce,resolveValuesReduce};')(
    v=>typeof v==='object'?Number(v.value):Number(v), ()=>0);
}
const fixed=build(), prefix=build('prefix'), sortOnly=build('sortOnly');
const ch=(priority,type,value)=>({priority,type,value});
const clone=a=>a.map(x=>({...x}));

// Reproduction, SUM: override 5 at priority 2, add 3 at priority 10.
// Lexicographic order ran 10 first, so the priority-2 override swallowed
// the add; numeric order applies override then add.
const sum=[ch(2,'override',5),ch(10,'add',3)];
assert.equal(Number(prefix.resolveExpressionReduce(clone(sum))),5);
assert.equal(Number(fixed.resolveExpressionReduce(clone(sum))),8);
// Input order does not matter.
assert.equal(Number(fixed.resolveExpressionReduce(clone([...sum].reverse()))),8);
// Multiply after a low priority: (override 5 @2) then +3 @10, x2 @20 = 16.
assert.equal(Number(fixed.resolveExpressionReduce(
  [ch(20,'multiply',2),ch(10,'add',3),ch(2,'override',5)])),16);

// Reproduction, VALUES: a priority-10 override must clear priority-2 values.
const vals=[ch(2,'add','low'),ch(10,'override','high')];
assert.deepEqual(prefix.resolveValuesReduce(clone(vals)),['high','low']);
// Sort alone is not enough: "2" < "10" is false as strings, so the
// override-clear compare must be numeric too.
assert.deepEqual(sortOnly.resolveValuesReduce(clone(vals)),['low','high']);
assert.deepEqual(fixed.resolveValuesReduce(clone(vals)),['high']);
// Values after the override are kept, in numeric priority order.
assert.deepEqual(fixed.resolveValuesReduce(
  [ch(20,'add','later'),ch(2,'add','low'),ch(10,'override','high')]),
  ['high','later']);
// Plain adds come out in numeric priority order.
assert.deepEqual(fixed.resolveValuesReduce(
  [ch(10,'add','c'),ch(20,'add','d'),ch(2,'add','b'),ch(1,'add','a')]),
  ['a','b','c','d']);

// Controls identical before and after: single-digit priorities, same
// priority (mode order add before override), missing priority (=1),
// priority 0 (|| 1, disclosed unchanged), single change, empty.
for(const f of [prefix,fixed]){
  assert.equal(Number(f.resolveExpressionReduce([ch(2,'override',5),ch(3,'add',3)])),8);
  assert.equal(Number(f.resolveExpressionReduce([ch(2,'add',3),ch(2,'override',5)])),5);
  assert.deepEqual(f.resolveValuesReduce([ch(undefined,'add','a'),ch(2,'add','b')]),['a','b']);
  assert.deepEqual(f.resolveValuesReduce([ch(0,'add','a'),ch(2,'add','b')]),['a','b']);
  assert.deepEqual(f.resolveValuesReduce([ch(10,'add','x')]),['x']);
  assert.deepEqual(f.resolveValuesReduce([]),[]);
  assert.equal(Number(f.resolveExpressionReduce([])),0);
}
// Negative, decimal and string priorities order numerically when fixed.
assert.deepEqual(fixed.resolveValuesReduce(
  [ch(10,'add','c'),ch(-1,'add','a'),ch(2,'add','b')]),['a','b','c']);
assert.deepEqual(fixed.resolveValuesReduce(
  [ch(10,'add','c'),ch(2.5,'add','b'),ch(2,'add','a')]),['a','b','c']);
assert.deepEqual(fixed.resolveValuesReduce(
  [ch('10','add','b'),ch('2','add','a')]),['a','b']);

// Reachability: the Changes UI priority is a free number input, and both
// reducers are live reduceArray routes (SUM e.g. fortitudeDefenseBonus).
const hbs=src('./swse/templates/change/change.hbs');
assert.match(hbs,/type="number"[\s\S]*?\.priority"/);
assert.match(util,/case "SUM":\s*\n\s*return resolveExpressionReduce/);
assert.match(util,/case "VALUES":\s*\n\s*return resolveValuesReduce/);
assert.match(src('./swse/module/actor/data/templates/defenses.mjs'),
  /attributeKey: "fortitudeDefenseBonus",\s*\n\s*reduce: \["SUM"/);
console.log('lane v PASS');
