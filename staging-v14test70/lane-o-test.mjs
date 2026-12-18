// Lane O v14test39: auto-size/lighting prepare writes only differences.
// Executes ACTUAL handleTokenupdates + getGridSizeFromSize/mergeColor,
// and same handler with guard removed.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const actor=src('./swse/module/actor/actor.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j);};
const sizeArray=eval(seg(src('./swse/module/common/constants.mjs'),'export const sizeArray = ',';\n').replace('export const sizeArray = ',''));
const _sz=src('./swse/module/actor/size.mjs'); const getGridSizeFromSize=eval('('+_sz.slice(_sz.indexOf('export function getGridSizeFromSize')).replace('export function','function')+')');
const mergeColor=eval('('+seg(src('./swse/module/common/util.mjs'),'export function mergeColor(colors) {','\n}\n').replace('export function','function')+'\n})');
const FIXED=`                        // v14test39: prepareData runs often; write a linked
                        // token only for auto-size/lighting values that
                        // differ from what that token already carries.
                        const changed = Object.fromEntries(Object.entries(tokenUpdates)
                            .filter(([key, value]) => JSON.stringify(foundry.utils.getProperty(tokenDocument, key)) !== JSON.stringify(value)));
                        if (Object.keys(changed).length === 0) continue;
                        try {
                            tokenDocument.update(changed);`;
const PREFIX=`                        try {
                            tokenDocument.update(tokenUpdates);`;
assert.ok(actor.includes(FIXED)); assert.equal(actor.split('v14test39:').length-1,1);
const getProperty=(o,k)=>k.split('.').reduce((x,p)=>x?.[p],o);
function handler(code,attrs,sizeIndex){
 const text=seg(code,'    handleTokenupdates() {','\n\n\n\n\n    /**').trim().replace('handleTokenupdates()','function()');
 return new Function('sizeArray','getResolvedSize','getGridSizeFromSize','getInheritableAttribute','COLORS','mergeColor','game','foundry','return ('+text+')')(
  sizeArray,()=>sizeIndex,getGridSizeFromSize,({attributeKey})=>attrs[attributeKey],{},mergeColor,{},{utils:{getProperty}});
}
function world(code,{attrs={},size=5,settings={autoSizeToken:true,allowSheetLighting:true},type='character'}={}){
 attrs={auraColor:['#102030'],auraLuminosity:0,auraBright:0,auraDim:0,auraAnimationType:undefined,...attrs};
 const writes=[];
 const mk=(id,init={})=>({_id:id,width:1,height:1,light:{},...init,update(d){writes.push([id,{...d}]);
   for(const [k,v] of Object.entries(d)){const p=k.split('.');let o=this;for(const x of p.slice(0,-1))o=o[x]??={};o[p.at(-1)]=v;}}});
 const tokens=[mk('t1'),mk('t2')];
 const a={type,system:{settings},_pendingUpdates:{},getDependentTokens:o=>{assert.deepEqual(o,{linked:true});return tokens;},
  handleTokenupdates:handler(code,attrs,size)};
 return {a,tokens,writes,mk};
}
// Reproduction: after values land, every prepare rewrites both tokens full.
let w=world(actor.replace(FIXED,PREFIX));
w.a.handleTokenupdates(); assert.equal(w.writes.length,2);
assert.equal(w.tokens[0].width,2); assert.equal(w.tokens[0].light.color,'#102030');
w.a.handleTokenupdates(); w.a.handleTokenupdates(); assert.equal(w.writes.length,6,'pre-fix identical rewrites');
assert.deepEqual(Object.keys(w.writes.at(-1)[1]).sort(),['height','light.bright','light.color','light.dim','light.luminosity','width']);
// Fixed: first writes, repeats zero.
w=world(actor); w.a.handleTokenupdates(); assert.equal(w.writes.length,2);
w.a.handleTokenupdates(); w.a.handleTokenupdates(); assert.equal(w.writes.length,2);
// Per-token diff only: one width drift, one light drift.
w.tokens[0].width=1; w.tokens[1].light.dim=9; w.a.handleTokenupdates();
assert.deepEqual(w.writes.slice(2),[['t1',{width:2}],['t2',{'light.dim':0.7}]]);
// Animation object identical after landing.
w=world(actor,{attrs:{auraAnimationType:'pulse',auraAnimationSpeed:3,auraAnimationIntensity:4}});
w.a.handleTokenupdates(); const n=w.writes.length; w.a.handleTokenupdates(); assert.equal(w.writes.length,n);
assert.deepEqual(w.tokens[0].animation,{type:'pulse',speed:3,intensity:4,reverse:false});
// Off / non-character / id-less controls.
w=world(actor,{settings:{autoSizeToken:false,allowSheetLighting:false}}); w.a.handleTokenupdates(); assert.deepEqual(w.writes,[]);
w=world(actor,{type:'vehicle'}); w.a.handleTokenupdates(); assert.deepEqual(w.writes,[]);
w=world(actor); w.tokens[0]._id=null; w.a.handleTokenupdates(); assert.deepEqual(w.writes.map(x=>x[0]),['t2']);
// Disclosed pins, updated v14test69: Small now maps to 1 (core p.159, lane
// AS), so the default 1x1 token is quiet. Updated v14test70 (T28,
// research-settled): Tiny is no longer unmapped — the book's table gives
// Tiny and below a <1-square space, rendered as 0.5, so a 1x1 Tiny token
// is written 0.5 instead of the old undefined. Lighting-only identical
// token is quiet.
assert.equal(getGridSizeFromSize('Small'),1);
w=world(actor,{size:3,settings:{autoSizeToken:true,allowSheetLighting:false}});
w.a.handleTokenupdates(); assert.deepEqual(w.writes,[]);
w=world(actor,{size:2,settings:{autoSizeToken:true,allowSheetLighting:false}});
w.a.handleTokenupdates(); assert.ok('width' in w.writes[0][1] && w.writes[0][1].width===0.5);
w=world(actor,{settings:{autoSizeToken:false,allowSheetLighting:true}});
w.a.handleTokenupdates(); w.a.handleTokenupdates(); assert.equal(w.writes.length,2);
assert.match(actor,/let promise = this\.handleTokenupdates\(\);/);
assert.match(src('./swse/module/actor/data/commondata.mjs'),/autoSizeToken[\s\S]*initial: false/);
console.log('lane O (token prepare-write guard) PASS');
