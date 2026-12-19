// Lane ad (v14test54): handleForceItems tested pool availability by
// truthiness, so an overdrawn negative pool (consumes beyond provides in
// actor.availableItems) counted as available, unlike feats/talents (> 0).
// Executes actual handleForceItems + actual viewableEntityFromEntityType.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const val=src('./swse/module/actor/actor-item-validation.js'),
      util=src('./swse/module/common/util.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=b?x.indexOf(b,i):x.length;assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
if(!String.prototype.titleCase) String.prototype.titleCase=function(){return this;}; // Foundry core stub
let dialogs=[];
function build(prefix=false){
  let code=seg(val,'const handleForceItems','\nconst handleClass');
  if(prefix){
    code=code.replace(/ *\/\/ v14test54:[\s\S]*?already require > 0\.\n/,'')
      .replace('context.actor.availableItems[category.value] > 0','!!context.actor.availableItems[category.value]')
      .replace('!(context.actor.availableItems[viewable] > 0)','!context.actor.availableItems[viewable]');
    assert.ok(!code.includes('v14test54')&&code.includes('!!context'),code);
  }
  const body=seg(util,'export function viewableEntityFromEntityType','\nexport function onCollapseToggle')
      .replace('export function','function')+'\n'+code+'\nreturn handleForceItems;';
  return eval('((Dialog)=>{'+body+'})')({prompt:async o=>{dialogs.push(o);}});
}
const fixed=build(), pre=build(true);
const ctx=(availableItems,type='forcePower',categories,activeCategory)=>({
  actor:{availableItems},
  entity:{type,system:{...(categories?{categories:categories.map(value=>({value}))}:{}),
    ...(activeCategory?{activeCategory}:{})}}});
async function run(fn,c){ dialogs=[]; const r=await fn(c);
  return {r,active:c.entity.system.activeCategory,dialogs:dialogs.length,
          title:dialogs[0]?.title}; }

// Reproduction: negative pools were available, category and viewable alike
assert.deepEqual(await run(pre,ctx({'Telekinetic Force Powers':-1},'forcePower',['Telekinetic Force Powers'])),
  {r:true,active:'Telekinetic Force Powers',dialogs:0,title:undefined});
assert.deepEqual(await run(pre,ctx({'Force Powers':-2})),
  {r:true,active:'Force Powers',dialogs:0,title:undefined});
// ...and a negative category shadowed a genuinely available general pool
assert.equal((await run(pre,ctx({'Telekinetic Force Powers':-1,'Force Powers':1},
  'forcePower',['Telekinetic Force Powers']))).active,'Telekinetic Force Powers');

// Fixed: overdrawn is unavailable, with the existing refusal dialog
let x=await run(fixed,ctx({'Telekinetic Force Powers':-1},'forcePower',['Telekinetic Force Powers']));
assert.deepEqual([x.r,x.active,x.dialogs],[false,undefined,1]);
assert.match(x.title,/can't take any more Force Powers/);
x=await run(fixed,ctx({'Force Powers':-2}));
assert.deepEqual([x.r,x.active,x.dialogs],[false,undefined,1]);
x=await run(fixed,ctx({'Force Technique':-1},'forceTechnique'));
assert.deepEqual([x.r,x.dialogs],[false,1]); assert.match(x.title,/Force Technique/);
x=await run(fixed,ctx({'Force Secret':-3},'forceSecret'));
assert.deepEqual([x.r,x.dialogs],[false,1]); assert.match(x.title,/Force Secret/);
// Negative category falls through to the available general pool
assert.deepEqual(await run(fixed,ctx({'Telekinetic Force Powers':-1,'Force Powers':1},
  'forcePower',['Telekinetic Force Powers'])),
  {r:true,active:'Force Powers',dialogs:0,title:undefined});

// Controls identical before/after: positive, zero, missing, order, type
for(const fn of [pre,fixed]){
  assert.equal((await run(fn,ctx({'Force Powers':1}))).r,true);
  assert.equal((await run(fn,ctx({'Force Powers':0}))).r,false);
  assert.equal((await run(fn,ctx({}))).r,false);
  assert.equal((await run(fn,ctx({A:0,B:2},'forcePower',['A','B']))).active,'B');
  assert.equal((await run(fn,ctx({A:2,B:2},'forcePower',['A','B']))).active,'A');
  assert.equal((await run(fn,ctx({},'feat'))).r,true);
  assert.equal((await run(fn,ctx({},'forceRegimen'))).r,true); // not this validator
  // Preset activeCategory kept when general pool is available (unchanged)
  assert.equal((await run(fn,ctx({'Force Powers':1},'forcePower',undefined,'Preset'))).active,'Preset');
}
// Reachability / sibling gates pinned
assert.match(val,/VALIDATORS = \[[\s\S]*handleForceItems,/);
assert.match(val,/availableItems\[provider\] > 0/);
assert.match(val,/item > 0/);
console.log('lane ad PASS');
