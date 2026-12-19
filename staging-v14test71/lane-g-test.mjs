// v14test31: cumulative Force Power DC lines were built and discarded
// (response.concat(...) without assignment; strings are immutable).
// Executes the ACTUAL getRollFlavor extracted from item.mjs; only the
// attribute reader is stubbed, returning the shapes reduceArray produces
// (VALUES -> string array, OR -> boolean). No DC maths/text/order change.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const itemSrc=src('./swse/module/item/item.mjs');
// Reachability pins: rollable Force Powers -> _onRoll -> chat flavor
assert.match(src('./swse/templates/actor/actor-sheet.hbs'),/bigLabel="Force Powers"[^}]*rollable="@UseTheForce"/);
assert.match(src('./swse/module/actor/actor-sheet.mjs'),/itemFlavor = activeItem\.getRollFlavor\(roll\.total\)/);
assert.match(src('./swse/module/actor/actor-sheet.mjs'),/buildRollContent\(formula, roll, notes, itemFlavor\)/);
// Static pin: both branches assign; no bare discarded concat remains
assert.match(itemSrc,/response = response\.concat\(`<div><div><b>DC \$\{overcomeCheck\}<\/b>/);
assert.match(itemSrc,/response = response\.concat\(`<div><div><b>DC \$\{topCheck\}<\/b>/);
assert.doesNotMatch(itemSrc,/^\s*response\.concat\(/m);
const a=itemSrc.indexOf('    getRollFlavor(roll){');
const b=itemSrc.indexOf('\n    static getItemDialogue',a);
assert.ok(a>=0&&b>a,'getRollFlavor not found');
const method=itemSrc.slice(a,b).trim().replace('getRollFlavor(roll)','function(roll)');
function flavor(attrs){
 const getInheritableAttribute=({attributeKey})=>{
  if(Array.isArray(attributeKey)) return attrs.description??[];
  if(attributeKey==='cumulativeChecks') return !!attrs.cumulative;
  if(attributeKey==='check') return attrs.checks??[];
  throw new Error('unexpected '+attributeKey);};
 return eval('('+method+')');
}
const item={type:'forcePower',system:{description:'FULL'}};
const checks=['15:Alpha effect','20:Beta effect','25:Gamma effect'];
const cum=flavor({description:['Short desc.'],cumulative:true,checks});
const non=flavor({description:['Short desc.'],cumulative:false,checks});
// The bug: test30 returned only "<div>Short desc.</div>" for every cumulative roll
assert.equal(cum.call(item,22),
 '<div>Short desc.</div><div><div><b>DC 15</b> Alpha effect</div></div><div><div><b>DC 20</b> Beta effect</div></div>');
assert.equal(cum.call(item,30),
 '<div>Short desc.</div><div><div><b>DC 15</b> Alpha effect</div></div><div><div><b>DC 20</b> Beta effect</div></div><div><div><b>DC 25</b> Gamma effect</div></div>');
assert.match(cum.call(item,20),/DC 20/); assert.doesNotMatch(cum.call(item,20),/DC 25/); // >= boundary unchanged
assert.equal(cum.call(item,15),'<div>Short desc.</div><div><div><b>DC 15</b> Alpha effect</div></div>');
assert.equal(cum.call(item,14),'<div>Short desc.</div>'); // none overcome: unchanged
// Non-cumulative branch untouched: top check only
assert.equal(non.call(item,22),'<div>Short desc.</div><div><div><b>DC 20</b> Beta effect</div></div>');
assert.equal(non.call(item,14),'<div>Short desc.</div>');
// Fallbacks untouched
assert.equal(flavor({description:[],cumulative:true,checks}).call(item,22),'<div>FULL</div>');
assert.equal(flavor({}).call({type:'weapon',system:{}},22),'');
assert.equal(flavor({description:['S'],cumulative:true,checks:[]}).call(item,99),'<div>S</div>');
console.log('lane-g-test PASS');
