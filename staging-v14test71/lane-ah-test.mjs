// Lane ah (v14test58): the prerequisite editor stores children keyed
// from 1 ({1:...,2:...}, never 0); ensureArray only exploded a non-array
// when !!array[0], so editor children became one typeless prerequisite,
// prereq.type.toUpperCase() threw, meetsPrerequisites swallowed it, and
// an editor-built AND silently passed (live test57 leg 6: root AND
// [AND level 0, AND level 99] landed with no dialog/warning). Lane ac
// used clean arrays only. Executes actual prerequisite.mjs +
// SimpleCache + toNumber, and the actual item-sheet editor handler.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const pr=src('./swse/module/prerequisite.mjs'), cache=src('./swse/module/common/simple-cache.mjs'),
      util=src('./swse/module/common/util.mjs'), sheet=src('./swse/module/item/item-sheet.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=b?x.indexOf(b,i):x.length;assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
function build(prefix=false){
  let code=seg(pr,'function ensureArray').replaceAll('export function','function');
  if(prefix){
    const j=code.indexOf('function filterEquippedItemsByCriteria'); assert.ok(j>0);
    code='function ensureArray(array) {\n    if (Array.isArray(array)) {\n        return array;\n'
      +'    } else if (!!array[0]) {\n        return Object.values(array)\n    }\n    return [array];\n}\n\n'+code.slice(j);
    assert.ok(!code.includes('v14test58'));
  }
  const body=cache.replace('export class','class')+'\n'
    +seg(util,'export function toNumber','\n// v14test61:').replace('export function','function')+'\n'
    +code+'\nreturn {meetsPrerequisites,toNumber};';
  return eval('((equippedItems,filterItemsByTypes,inheritableItems,resolveExpression,resolveValueArray,sizeArray,weaponGroup,getInheritableAttribute,getResolvedSize,SWSEActor,SWSEItem)=>{'+body+'})')
    (()=>[],(i,t)=>i.filter(x=>t.includes(x.type)),()=>[],()=>false,()=>[0],{}, {},()=>[],()=>'Medium',{},{});
}
const fixed=build(), pre=build(true);
const target=(lvl=5)=>({characterLevel:lvl,system:{age:20}});
const L=(n,t)=>({type:'CHARACTER LEVEL',requirement:String(n),text:t||('Level '+n)});
// meetsPrerequisites console.errors the swallowed throw; capture it
function run(engine,lvl,p){ const errors=[],orig=console.error;
  console.error=(...a)=>errors.push(String(a[0]?.message||a[0]));
  try{ return {r:engine.meetsPrerequisites(target(lvl),p),errors}; }
  finally{ console.error=orig; } }
const messages=list=>list.flatMap(f=>[f.message,...messages(f.children||[])]);

// Actual editor handler: first child key 1, second 2, never 0. With no
// children yet the path walk stays on the prerequisite object itself
// (keys type/text; toNumber returns the string on NaN, Math.max NaN,
// maxKey 1) and the no-break loop keeps the LAST undefined index.
const handler=eval('(($,toNumber)=>('
  +seg(sheet,'    _onPrerequisiteControl(event){','\n    _onModifierControl(event){')
     .replace('_onPrerequisiteControl(event)','function(event)')+'))')
  (el=>({data:k=>el[k]}),fixed.toNumber);
function editor(system,path,type='add-child-prerequisite'){ let update=null;
  handler.call({item:{system,safeUpdate:u=>update=u}},{currentTarget:{path,type}}); return update; }
assert.deepEqual(editor({prerequisite:{type:'AND',text:''}},'system.prerequisite.children'),
  {'system.prerequisite.children.1':{}});
assert.deepEqual(editor({prerequisite:{type:'AND',text:'',children:{1:{type:'AND',text:''}}}},
  'system.prerequisite.children'),{'system.prerequisite.children.2':{}});
assert.deepEqual(editor({prerequisite:{type:'AND',children:{1:{type:'AND',text:''},2:{type:'AND',text:''}}}},
  'system.prerequisite.children'),{'system.prerequisite.children.3':{}});
// Inner AND likewise starts at 1; NOT child is a single object; remove stores null
assert.deepEqual(editor({prerequisite:{type:'AND',children:{1:{type:'AND',text:''}}}},
  'system.prerequisite.children.1.children'),{'system.prerequisite.children.1.children.1':{}});
assert.deepEqual(editor({prerequisite:{type:'NOT',text:''}},'system.prerequisite.child'),
  {'system.prerequisite.child':{}});
assert.deepEqual(editor({prerequisite:{type:'AND',children:{1:{},2:{}}}},
  'system.prerequisite.children.1','remove-this-prerequisite'),
  {'system.prerequisite.children.1':null});

// Live test57 leg 6 shape exactly as the editor stores it
const live=()=>({type:'AND',text:'',children:{
  1:{type:'AND',text:'',children:{1:L(0,'Test53 level 0')}},
  2:{type:'AND',text:'',children:{1:L(99,'Test53 level 99')}}}});
let x=run(pre,0,live());
assert.equal(x.r.doesFail,false); assert.deepEqual(x.r.failureList,[]);
assert.match(x.errors.join(' '),/toUpperCase/);          // typeless, swallowed
x=run(fixed,0,live());
assert.equal(x.r.doesFail,true); assert.deepEqual(x.errors,[]);
assert.deepEqual(messages(x.r.failureList),['Test53 level 99']);
// Already-saved editor data is rescued in place, and a passing editor
// tree still passes (level 99 child edited to 0, the recipe control)
const passing=live(); passing.children[2].children[1]=L(0,'Test53 level 0');
assert.equal(run(fixed,0,passing).r.doesFail,false);
assert.equal(run(fixed,5,{type:'AND',children:{1:L(3),2:L(4)}}).r.doesFail,false);
assert.equal(run(fixed,5,{1:L(3),2:L(99)}).r.doesFail,true); // numeric top level too

// OR/NOT editor shapes: pre-fix OR counted no successes (always failed),
// NOT of a failing AND failed because the AND silently passed
const or=(count,children)=>({type:'OR',count,text:'or'+count,children});
assert.equal(run(pre,5,or(1,{1:L(9),2:L(3)})).r.doesFail,true);
assert.equal(run(fixed,5,or(1,{1:L(9),2:L(3)})).r.doesFail,false);
assert.equal(run(fixed,5,or(2,{1:L(9),2:L(3)})).r.doesFail,true);
assert.equal(run(fixed,5,or(2,{1:L(3),2:L(4)})).r.doesFail,false);
const not=child=>({type:'NOT',text:'not',child});
assert.equal(run(pre,5,not({type:'AND',children:{1:L(9)}})).r.doesFail,true);
assert.equal(run(fixed,5,not({type:'AND',children:{1:L(9)}})).r.doesFail,false);
assert.equal(run(fixed,5,not({type:'AND',children:{1:L(3),2:L(4)}})).r.doesFail,true);
assert.equal(run(fixed,5,not(L(9))).r.doesFail,false);   // single child, as before
assert.equal(run(fixed,5,not(L(3))).r.doesFail,true);

// Controls identical pre/post: clean arrays, non-null {0,1}, single root
for(const p of [
  {type:'AND',children:[{type:'AND',children:[L(0,'Test53 level 0')]},
                        {type:'AND',children:[L(99,'Test53 level 99')]}]},
  {type:'AND',children:[L(3),L(4)]}, {type:'AND',children:{0:L(3),1:L(99)}},
  {type:'AND',children:{0:L(3),1:L(4)}}, L(99), L(3), [L(3),L(99)],
  or(1,[L(9),L(3)]), or(2,{0:L(9),1:L(3)}),
]){ const a=run(pre,5,structuredClone(p)).r, b=run(fixed,5,structuredClone(p)).r;
    assert.equal(b.doesFail,a.doesFail,JSON.stringify(p));
    assert.deepEqual(messages(b.failureList),messages(a.failureList),JSON.stringify(p)); }
// A root/leaf is never exploded, even carrying a stray numeric key
x=run(fixed,5,{...L(99,'Test53 level 99'),1:L(0)});
assert.equal(x.r.doesFail,true); assert.deepEqual(messages(x.r.failureList),['Test53 level 99']);

// Numeric key order, not literal or lexicographic order
x=run(fixed,5,{type:'AND',children:{10:L(9,'ten'),2:L(8,'two'),1:L(7,'one')}});
assert.deepEqual(messages(x.r.failureList),['all of:','one','two','ten']);
// Null/undefined entries dropped (editor remove stores null), including
// in a {0,...} object, where pre-fix the null throw hid everything after it
assert.equal(run(fixed,5,{type:'AND',children:{1:null,2:L(99)}}).r.doesFail,true);
assert.equal(run(fixed,5,{type:'AND',children:{1:L(3),2:null,3:L(4)}}).r.doesFail,false);
assert.equal(run(fixed,5,{type:'AND',children:{1:undefined,2:L(99)}}).r.doesFail,true);
assert.equal(run(pre,5,{type:'AND',children:{0:L(3),1:null,2:L(99)}}).r.doesFail,false);
assert.equal(run(fixed,5,{type:'AND',children:{0:L(3),1:null,2:L(99)}}).r.doesFail,true);

// Disclosed unchanged: empty {} and mixed keys keep the old paths (a
// typeless object still throws and is swallowed, doesFail false; a
// mixed object with a truthy 0 still Object.values), and arrays are
// untouched, null entry included
for(const p of [{type:'AND',children:{}},{type:'AND',children:{1:L(99),note:'x'}},
                {type:'AND',children:[L(3),null,L(99)]}]){
  const a=run(pre,5,structuredClone(p)), b=run(fixed,5,structuredClone(p));
  assert.equal(b.r.doesFail,false,JSON.stringify(p)); assert.equal(a.r.doesFail,false);
  assert.ok(b.errors.length>0,JSON.stringify(p)); }
// A blank editor child left typeless ({}) is not dropped: it still
// throws and is swallowed, hiding later siblings (disclosed, not bundled)
x=run(fixed,5,{type:'AND',children:{1:{},2:L(99)}});
assert.equal(x.r.doesFail,false); assert.match(x.errors.join(' '),/toUpperCase/);
assert.equal(run(fixed,5,{type:'AND',children:{0:L(3),extra:L(99)}}).r.doesFail,true);
assert.equal(run(pre,5,{type:'AND',children:{0:L(3),extra:L(99)}}).r.doesFail,true);

// Reachability: editor template posts .children, prerequisite is a
// plain ObjectField, drop/sheet callers go through meetsPrerequisites
assert.match(src('./swse/templates/item/parts/prerequisite.hbs'),
  /add-child-prerequisite"\s*\n\s*data-path="\{\{path\}\}\.children"/);
assert.match(src('./swse/module/item/data/itemdata.mjs'),
  /prerequisite: new fields\.ObjectField/);
console.log('lane ah PASS');
