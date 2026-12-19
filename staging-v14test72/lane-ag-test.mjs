// Lane AG v14test57: empty queue slot falls back to the ammo type name.
// Executes ACTUAL ItemAmmunitionDelegate.current pre/post fix; only
// inheritable attributes stubbed.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const delegateSrc=src('./swse/module/item/ammunition/ammunitionDelegate.mjs');
assert.equal(delegateSrc.split('v14test57:').length-1,1);
let declarations=['Power Pack:100'], capacities=[];
function load(fixed){
 let s=delegateSrc.slice(delegateSrc.indexOf('export class ItemAmmunitionDelegate'),
   delegateSrc.indexOf('export class ActorAmmunitionDelegate')).replace('export class','class');
 if(!fixed){
  s=s.replace('queue[0]?.name','queue[0]');
  assert.ok(!s.includes('queue[0]?.name'));
 }
 return new Function('getInheritableAttribute','selectItemFromArray',
  s+'; return ItemAmmunitionDelegate;')(
  ({attributeKey})=>attributeKey==='ammo'?declarations:
    attributeKey==='ammoCapacity'?capacities:[], async()=>undefined);
}
function run(fixed,{ammunition={'Power Pack':{value:100,queue:[]}},items=new Map()}={}){
 const C=load(fixed);
 const item={id:'weapon',name:'Blaster Pistol',system:{ammunition},
  parent:{items:{get:id=>items.get(id)}}};
 return new C(item).current;
}

// Reproduction: test9 fresh-weapon shape {value:capacity, queue:[]}.
// #buildQueue pads it to [{empty:true}], so pre-fix next was undefined
// (blank in the weapon header); fixed it is the declared type.
let a=run(false)[0];
assert.deepEqual([a.type,a.current,a.capacity,a.queue],[ 'Power Pack',100,'100',[{empty:true}]]);
assert.equal(a.next,undefined);
a=run(true)[0];
assert.deepEqual([a.next,a.current,a.queue],['Power Pack',100,[{empty:true}]]);
// Ejected weapon (queue [], value 0): same fallback, count untouched.
assert.equal(run(false,{ammunition:{'Power Pack':{value:0,queue:[]}}})[0].next,undefined);
a=run(true,{ammunition:{'Power Pack':{value:0,queue:[]}}})[0];
assert.deepEqual([a.next,a.current],['Power Pack',0]);
// Dangling queued id builds an empty slot too.
assert.equal(run(true,{ammunition:{'Power Pack':{value:5,queue:['gone']}}})[0].next,'Power Pack');

// Controls identical pre/post: queued item name wins; no stored entry
// (queue undefined) already fell back to the type.
const queued={ammunition:{'Power Pack':{value:100,queue:['p1']}},
 items:new Map([['p1',{id:'p1',name:'Tibanna Power Pack'}]])};
for(const f of [false,true]){
 a=run(f,queued)[0];
 assert.deepEqual([a.next,a.queue],['Tibanna Power Pack',
  [{empty:false,name:'Tibanna Power Pack',id:'p1'}]]);
 a=run(f,{ammunition:{}})[0];
 assert.deepEqual([a.next,a.current,a.queue],['Power Pack',0,[]]);
}
// Queue capacity 2, head loaded: head name, padded empty tail kept.
capacities=['Power Pack:2'];
a=run(true,queued)[0];
assert.deepEqual([a.next,a.queue.length,a.queue[1]],['Tibanna Power Pack',2,{empty:true}]);
// Capacity 2, nothing queued: type, both slots empty.
a=run(true)[0];
assert.deepEqual([a.next,a.queue],['Power Pack',[{empty:true},{empty:true}]]);
capacities=[];
// Two declared types resolve independently.
declarations=['Power Pack:100','Slug:6'];
let rows=run(true,{ammunition:{'Power Pack':{value:100,queue:[]},
 Slug:{value:6,queue:['s1']}},items:new Map([['s1',{id:'s1',name:'Explosive Slug'}]])});
assert.deepEqual(rows.map(r=>[r.type,r.next,r.current]),
 [['Power Pack','Power Pack',100],['Slug','Explosive Slug',6]]);
declarations=['Power Pack:100'];

// Reachability: fresh weapons store queue [], eject stores queue [],
// and the weapon header renders ammo.next.
assert.match(src('./swse/module/item/item.mjs'),/\{value: capacity, queue: \[\]\}/);
assert.match(delegateSrc,/\{queue: \[\], value: 0\}/);
assert.match(src('./swse/templates/actor/parts/attack/weapon-block.hbs'),/\{\{ammo\.next\}\}/);
console.log('lane AG (blank ammo name) PASS');
