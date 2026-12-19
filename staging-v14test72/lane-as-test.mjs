// Lane AS v14test69: Small token autosize (core p.159; audit E7/T28 core
// case). Imports the ACTUAL getGridSizeFromSize and sizeArray, and executes
// the ACTUAL actor handleTokenupdates method; only size resolution (a fixture
// index), inheritable lighting attributes (lighting off), Foundry globals and
// token fixtures are stubbed. The unmodified copy was probed before the edit:
// Small undefined, Medium 1, Large 2, Huge 3, Gargantuan 4, Colossal 6, and
// Fine/Diminutive/Tiny plus the Colossal grades undefined.
// Scope: the Small case only. Tiny-and-smaller (book-silent), Gargantuan/
// Colossal (unnumbered in the book; existing code values kept, not endorsed),
// reach, squeezing, diagonal counting and token distance geometry (Matt's
// T2) are held.
import assert from 'node:assert'; import fs from 'node:fs';
import {getGridSizeFromSize} from './swse/module/actor/size.mjs';
import {sizeArray} from './swse/module/common/constants.mjs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const sizeSrc=src('./swse/module/actor/size.mjs'), actorSrc=src('./swse/module/actor/actor.mjs');

// Pins: one v14test69 site, Small sharing Medium's return, and exactly one
// definition / one import / one call of getGridSizeFromSize in the module tree.
assert.equal(sizeSrc.split('v14test69:').length-1,1);
assert.ok(sizeSrc.includes('case "Small":\n        case "Medium":\n            return 1;'));
{ const root=new URL('./swse/module/',import.meta.url).pathname; const hits=[];
  for(const f of fs.readdirSync(root,{recursive:true}))
    if(/\.(mjs|js)$/.test(f))
      for(const l of fs.readFileSync(root+f,'utf8').split('\n'))
        if(l.includes('getGridSizeFromSize')) hits.push(f+': '+l.trim());
  assert.equal(hits.length,3,hits.join('\n'));
  assert.equal(hits.filter(h=>h.includes('export function getGridSizeFromSize')).length,1);
  assert.equal(hits.filter(h=>h.startsWith('actor/actor.mjs')).length,2);
  assert.ok(actorSrc.includes('if (!!this.system.settings.autoSizeToken)'));
  assert.ok(actorSrc.includes('const newSize = sizeArray[getResolvedSize(this)]'));
}

// Pre-fix build: the actual function with exactly the new Small case removed.
const preSrc=sizeSrc.slice(sizeSrc.indexOf('export function getGridSizeFromSize'))
  .replace('export function','function').replace('        case "Small":\n','');
assert.ok(!preSrc.includes('case "Small"'));
const preGrid=eval('(()=>{'+preSrc+';return getGridSizeFromSize;})()');
assert.equal(preGrid('Small'),undefined);                  // the defect
assert.equal(preGrid('Medium'),1);

// The fix, and every other size exactly as found.
// Updated v14test70 (T28, research-settled 2026-12-18): the book's size
// table numbers Tiny and below at <1 square, so Fine/Diminutive/Tiny now
// map to 0.5 and no longer read undefined; Gargantuan 4 and Colossal 6
// are now the book's own numbers. The Colossal grades stay unmapped.
assert.equal(getGridSizeFromSize('Small'),1);
assert.equal(getGridSizeFromSize('Small'),getGridSizeFromSize('Medium'));
assert.deepEqual(sizeArray.map(s=>getGridSizeFromSize(s)),
  [0.5,0.5,0.5,1,1,2,3,4,6,undefined,undefined,undefined]);
for(const s of sizeArray.filter(s=>!['Small','Fine','Diminutive','Tiny'].includes(s)))
  assert.equal(getGridSizeFromSize(s),preGrid(s),s);        // nothing else moved
for(const s of ['small',' Small ','',undefined,null,1])
  assert.equal(getGridSizeFromSize(s),undefined,String(s)); // no guard invented

// Actual handleTokenupdates, extracted whole from actor.mjs.
function buildHandler(grid){
  const i=actorSrc.indexOf('    handleTokenupdates() {');
  const j=actorSrc.indexOf('\n    /**',i);
  assert.ok(i>=0&&j>i);
  const method=actorSrc.slice(i,j).trim()
    .replace('handleTokenupdates()','function handleTokenupdates()');
  return new Function('sizeArray','getResolvedSize','getGridSizeFromSize',
    'getInheritableAttribute','COLORS','mergeColor','game','foundry',
    method+'; return handleTokenupdates;')(
    sizeArray, a=>a._sizeIndex, grid,
    ()=>[], {}, ()=>undefined, {},
    {utils:{getProperty:(o,k)=>k.split('.').reduce((x,p)=>x?.[p],o)}});
}
const fixed=buildHandler(getGridSizeFromSize), pre=buildHandler(preGrid);
function run(handler,{size='Small',width=2,height=2,auto=true,type='character',tokens}={}){
  const updates=[];
  const token={_id:'t1',width,height,update(u){updates.push(u);Object.assign(this,u);}};
  const actor={type,_sizeIndex:sizeArray.indexOf(size),_pendingUpdates:{},
    system:{size:undefined,settings:{autoSizeToken:auto,allowSheetLighting:false}},
    getDependentTokens:({linked})=>{assert.equal(linked,true);return tokens??[token];}};
  handler.call(actor);
  return {actor,token,updates};
}

// Pre-fix defect in the real token path: a 2x2 Small token was sent an
// update whose width and height were both undefined.
{ const r=run(pre);
  assert.equal(r.actor.system.size,'Small');
  assert.equal(r.updates.length,1);
  assert.deepEqual(Object.keys(r.updates[0]),['width','height']);
  assert.equal(r.updates[0].width,undefined);
  assert.equal(r.updates[0].height,undefined); }

// Fixed: Small autosizes to 1x1, records the resolved size, and an
// already-1x1 Small token is not rewritten (the test39 changed-only gate).
{ const r=run(fixed);
  assert.deepEqual(r.updates,[{width:1,height:1}]);
  assert.equal(r.token.width,1); assert.equal(r.token.height,1);
  assert.equal(r.actor.system.size,'Small');
  assert.equal(r.actor._pendingUpdates['system.size'],'Small'); }
assert.deepEqual(run(fixed,{width:1,height:1}).updates,[]);
assert.deepEqual(run(fixed,{width:3,height:1}).updates,[{width:1}]);

// Neighbours and gates unchanged.
assert.deepEqual(run(fixed,{size:'Medium'}).updates,[{width:1,height:1}]);
assert.deepEqual(run(fixed,{size:'Large',width:1,height:1}).updates,[{width:2,height:2}]);
assert.deepEqual(run(fixed,{size:'Huge',width:1,height:1}).updates,[{width:3,height:3}]);
assert.deepEqual(run(fixed,{size:'Gargantuan',width:1,height:1}).updates,[{width:4,height:4}]);
assert.deepEqual(run(fixed,{size:'Colossal',width:1,height:1}).updates,[{width:6,height:6}]);
assert.deepEqual(run(fixed,{auto:false}).updates,[]);      // setting off: no write
assert.deepEqual(run(fixed,{type:'vehicle'}).updates,[]);  // characters only, as found
{ const r=run(fixed,{size:'Tiny'});                          // v14test70 (T28): <1 square, rendered 0.5
  assert.equal(r.updates[0].width,0.5); }
{ // Multiple linked tokens: each changed one written, correct one skipped.
  const seen=[];
  const mk=(id,w)=>({_id:id,width:w,height:w,update(u){seen.push([id,u]);}});
  run(fixed,{tokens:[mk('a',2),mk('b',1),mk('c',3)]});
  assert.deepEqual(seen,[['a',{width:1,height:1}],['c',{width:1,height:1}]]); }
console.log('lane AS (Small autosize) PASS');
