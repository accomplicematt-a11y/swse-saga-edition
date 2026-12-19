// Lane ac (v14test53): prerequisite cache key {type,requirement,options}
// collapsed distinct prerequisites in one call. AND/OR/NOT have no
// requirement, AGE uses low/high, options stringified "[object Object]"
// in SimpleCache, so the first such result answered for the rest; leaf
// failure text also came from the first same-requirement entry.
// Executes actual prerequisite.mjs + actual SimpleCache + actual toNumber.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const pr=src('./swse/module/prerequisite.mjs'), cache=src('./swse/module/common/simple-cache.mjs'),
      util=src('./swse/module/common/util.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=b?x.indexOf(b,i):x.length;assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
function build(prefix=false){
  let code=seg(pr,'function ensureArray').replaceAll('export function','function');
  if(prefix){
    code=code.replace(/    \/\/ v14test53:[\s\S]*?return cacheKey[^\n]*\n/,
      '    return !!options.prerequisiteCache ? options.prerequisiteCache.getCached({\n        type: prereq.type,\n        requirement: prereq.requirement,\n        options: options\n    }, fn) : fn()\n');
    assert.ok(!code.includes('v14test53'),code.slice(-2000));
  }
  const body=cache.replace('export class','class')+'\n'
    +seg(util,'export function toNumber','\n// v14test61:').replace('export function','function')+'\n'
    +code+'\nreturn meetsPrerequisites;';
  return eval('((equippedItems,filterItemsByTypes,inheritableItems,resolveExpression,resolveValueArray,sizeArray,weaponGroup,getInheritableAttribute,getResolvedSize,SWSEActor,SWSEItem)=>{'+body+'})')
    (()=>[],(i,t)=>i.filter(x=>t.includes(x.type)),()=>[],()=>false,()=>[0],{}, {},()=>[],()=>'Medium',{},{});
}
const fixed=build(), pre=build(true);
const target=()=>({characterLevel:5,system:{age:20},species:null});
const L=(n,t)=>({type:'CHARACTER LEVEL',requirement:String(n),text:t||('Level '+n)});
const and=(...children)=>({type:'AND',text:'and',children});
const or=(count,...children)=>({type:'OR',count,text:'or'+count,children});
const not=child=>({type:'NOT',text:'not',child});
const age=(low,high)=>({type:'AGE',low:String(low),...(high?{high:String(high)}:{}),text:'Age '+low+(high?'-'+high:'+')});

// Reproduction: second distinct composite/AGE answered from the first
assert.equal(pre(target(),[and(L(3)),and(L(9))]).doesFail,false);      // failing AND passed
assert.equal(pre(target(),[or(1,L(3),L(9)),or(2,L(3),L(9))]).doesFail,false);
assert.equal(pre(target(),[not(L(9)),not(L(3))]).doesFail,false);
assert.equal(pre(target(),[age(18,40),age(30)]).doesFail,false);
assert.deepEqual(pre(target(),[L(9,'first text'),L(9,'second text')]).failureList.map(f=>f.message),
  ['first text','first text']);
// ...and the reverse: a passing AND after a failing one was lost
assert.equal(pre(target(),[and(L(9)),and(L(3))]).successList.length,0);

// Fixed: each distinct prerequisite judged on its own, both orders
for(const [list,fail,succ] of [
  [[and(L(3)),and(L(9))],true,1], [[and(L(9)),and(L(3))],true,1],
  [[and(L(3)),and(L(4))],false,2],
  [[or(1,L(3),L(9)),or(2,L(3),L(9))],true,1], [[or(2,L(3),L(9)),or(1,L(3),L(9))],true,1],
  [[not(L(9)),not(L(3))],true,1], [[not(L(3)),not(L(9))],true,1],
  [[age(18,40),age(30)],true,1], [[age(30),age(18,40)],true,1],
  [[age(18,40),age(10,25)],false,2],
  [[and(L(3),age(18,40)),and(L(3),age(30))],true,1],
]){ const r=fixed(target(),list); assert.equal(r.doesFail,fail,JSON.stringify(list));
     assert.equal(r.successList.length,succ,JSON.stringify(list)); }
assert.deepEqual(fixed(target(),[L(9,'first text'),L(9,'second text')]).failureList.map(f=>f.message),
  ['first text','second text']);

// Live-recipe shape: single root AND holding two distinct child ANDs
assert.equal(pre(target(),and(and(L(0)),and(L(99)))).doesFail,false);
assert.equal(fixed(target(),and(and(L(0)),and(L(99)))).doesFail,true);
assert.equal(fixed(target(),and(and(L(0)),and(L(3)))).doesFail,false);

// Identical prerequisite still cached once per call (level getter counted)
let reads=0; const counted={get characterLevel(){reads++;return 5;},system:{age:20}};
assert.equal(fixed(counted,[L(3),L(3)]).successList.length,2); assert.equal(reads,1);
// Property order alone is a cache miss, never a wrong answer (disclosed)
reads=0; assert.equal(fixed(counted,[L(3),{text:'Level 3',requirement:'3',type:'CHARACTER LEVEL'}]).successList.length,2);
assert.equal(reads,2);
// Circular plain-data-impossible prereq falls through uncached, no throw
const circ=L(3); circ.self=circ; assert.equal(fixed(target(),[circ]).doesFail,false);

// Single-prerequisite controls identical before/after
for(const p of [L(3),L(9),and(L(3)),and(L(9)),or(1,L(3),L(9)),or(2,L(3),L(9)),
                not(L(3)),not(L(9)),age(18,40),age(30),age(10,15)])
  assert.equal(fixed(target(),[structuredClone(p)]).doesFail,
               pre(target(),[structuredClone(p)]).doesFail,JSON.stringify(p));
// Disclosed flagged decision untouched: SPECIES records no failure
const sp=fixed(target(),[{type:'SPECIES',requirement:'Human',text:'Human'}]);
assert.equal(sp.doesFail,false); assert.equal(sp.successList.length,0);
// Reachability: cache made per call, recursion same options
assert.match(pr,/options\.prerequisiteCache = new SimpleCache\(\)/);
assert.match(pr,/meetsPrerequisites\(target, prereq\.children, options\)/);
console.log('lane ac PASS');
