// v14test29: level effect editor, guarded effect control, vehicle stations.
import assert from 'node:assert'; import fs from 'node:fs';
import {levelEffectEditorContent, levelEffectUpdate, escapeHtml} from './swse/module/common/level-effect-editor.mjs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');

// --- Pure editor: Soldier level shape round-trips, extras/null survive
const changes=[{mode:2,type:'add',value:'Soldier Bonus Feats',key:'provides',priority:null},
 {mode:2,type:'add',value:'1',key:'baseAttackBonus',priority:null,extra:'keep'}];
const rows=changes.map(c=>({key:c.key,type:c.type,value:c.value,priority:'',delete:false}));
assert.deepEqual(levelEffectUpdate({name:'Level 2',originalName:'Level 2',changes,rows:[...rows,{key:'',value:'',type:'add',priority:''}]}),
 {name:'Level 2','system.changes':changes});
{ // edit, delete, add, invalid priority keeps original, unknown type kept
 const out=levelEffectUpdate({name:'  ',originalName:'Level 2',changes,rows:[
  {key:'provides',type:'swse-x',value:'X',priority:'bogus'},
  {key:'baseAttackBonus',type:'add',value:'1',priority:'',delete:true},
  {key:'rolledHp',type:'add',value:'7',priority:'20'}]});
 assert.equal(out.name,'Level 2');
 assert.deepEqual(Object.keys(out).sort(),['name','system.changes']); // nothing else written
 assert.equal(out['system.changes'][0].type,'swse-x'); assert.equal(out['system.changes'][0].priority,null);
 assert.deepEqual(out['system.changes'][1],{key:'rolledHp',type:'add',value:'7',priority:20});
}
const html=levelEffectEditorContent({name:'<b>Level 2</b>',level:2,changes,types:['add','override'],editable:false});
assert.doesNotMatch(html,/<b>Level/); assert.match(html,/&lt;b&gt;/); assert.match(html,/Read-only/);
assert.equal((html.match(/swse-level-change/g)||[]).length,3); // 2 + blank
assert.equal(escapeHtml(`a"&'`),'a&quot;&amp;&#39;');

// --- Execute actual openEffectEditor + onEffectControl with stubs
const lis=src('./swse/module/common/listeners.mjs');
const seg=lis.slice(lis.indexOf('async function openEffectEditor'),lis.indexOf('\nexport function _adjustPropertyBySpan'))
 .replace('export async function onEffectControl','async function onEffectControl');
function harness({fromUuidSync=()=>null,addBlankMode=()=>{},addBlankModificationEffect=()=>{}}={}){
 const seen={errors:[],warns:[],dialogs:[]};
 class Dialog{constructor(data,opts){seen.dialogs.push({data,opts});} render(){seen.rendered=true;this.rendered=true;this.element=[{isConnected:true}];} bringToTop(){seen.top=true;}}
 class HTMLElement{}
 const fn=new Function('fromUuidSync','ui','addBlankMode','addBlankModificationEffect','swsePlainEffectChanges',
  'levelEffectEditorContent','levelEffectUpdate','Dialog','CONST','game','HTMLElement',
  seg+'\nreturn onEffectControl;')(fromUuidSync,
  {notifications:{warn:m=>seen.warns.push(m),error:m=>seen.errors.push(m)}},
  addBlankMode,addBlankModificationEffect,d=>d._changes??[],levelEffectEditorContent,levelEffectUpdate,
  Dialog,{ACTIVE_EFFECT_CHANGE_TYPES:{add:20,override:50}},{user:{}},HTMLElement);
 return {fn,seen};
}
const ev=(dataset,row=null)=>({stopPropagation(){},preventDefault(){},currentTarget:{dataset,closest:()=>row}});
{ // level effect: Dialog, never core sheet (sheet getter throws if touched)
 const {fn,seen}=harness();
 const doc={id:'l2',name:'Level 2',flags:{swse:{isLevel:true,level:2}},_changes:changes,
  canUserModify:()=>true,get sheet(){throw new Error('core sheet touched');}};
 const parent={effects:new Map([['l2',doc]])}; doc.parent=parent;
 await fn.call({object:parent,render(){}},ev({type:'view',effectId:'l2'}));
 assert.equal(seen.dialogs.length,1); assert.equal(seen.errors.length,0);
 assert.ok(seen.dialogs[0].data.buttons.save);
}
{ // read-only level: no save button
 const {fn,seen}=harness();
 const doc={id:'l1',name:'Level 1',flags:{swse:{isLevel:true,level:1}},_changes:[],canUserModify:()=>false};
 await fn.call({object:{effects:new Map([['l1',doc]])}},ev({type:'view',effectId:'l1'}));
 assert.equal(seen.dialogs[0].data.buttons.save,undefined);
}
{ // fromUuidSync throws in resolution -> visible toast with message
 const {fn,seen}=harness({fromUuidSync:()=>{throw new Error('bad uuid');}});
 await fn.call({object:{effects:new Map()}},ev({type:'view',effectId:'x'},{dataset:{uuid:'Actor.a.Item.i.ActiveEffect.x'}}));
 assert.match(seen.errors[0],/bad uuid/);
}
{ // throwing sheet getter -> toast, no re-throw (test28 catch defect)
 const {fn,seen}=harness();
 const doc={id:'m',name:'Mode',flags:{},get sheet(){throw new Error('getter boom');}};
 await fn.call({object:{effects:new Map([['m',doc]])}},ev({type:'view',effectId:'m'}));
 assert.match(seen.errors[0],/getter boom/);
}
{ // render resolves but not rendered -> state-naming toast; connected -> quiet
 const {fn,seen}=harness();
 const doc={id:'m',name:'Mode',flags:{},sheet:{render:async()=>{},rendered:false,state:-3,element:null}};
 await fn.call({object:{effects:new Map([['m',doc]])}},ev({type:'view',effectId:'m'}));
 assert.match(seen.errors[0],/state=-3/);
 doc.sheet={render:async()=>{},rendered:true,element:[{isConnected:true}],bringToFront(){seen.front=true;}};
 await fn.call({object:{effects:new Map([['m',doc]])}},ev({type:'view',effectId:'m'}));
 assert.equal(seen.errors.length,1); assert.ok(seen.front);
}
{ // missing doc warns; add-mode rejection toasts; add-mode success awaited
 const {fn,seen}=harness({addBlankMode:async()=>{throw new Error('create denied');}});
 await fn.call({object:{effects:new Map()}},ev({type:'view',effectId:'gone'}));
 assert.equal(seen.warns.length,1);
 await fn.call({object:{effects:new Map()}},ev({type:'add-mode'}));
 assert.match(seen.errors[0],/create denied/);
}
// Binding: delegation before super, dead tabs gone, no direct view bind
const ish=src('./swse/module/item/item-sheet.mjs');
assert.ok(ish.indexOf('click.swseEffectView')<ish.indexOf('super.activateListeners(html)'));
assert.doesNotMatch(ish,/navSelector: "\.level-tabs"/);
assert.doesNotMatch(lis,/doc\.sheet\?\.constructor/);

// --- Crew: execute slotEquals + delegate segments
const crew=src('./swse/module/actor/crewDelegate.mjs');
const slotEquals=eval('('+crew.slice(crew.indexOf('export function slotEquals'),crew.indexOf('\nexport const crewPositions'))
 .replace('export function slotEquals','function')+')');
assert.ok(slotEquals('0',0)); assert.ok(slotEquals(0,'0')); assert.ok(!slotEquals('1',0));
assert.ok(!slotEquals(null,0)); assert.ok(!slotEquals(undefined,'0')); assert.ok(slotEquals('itemId','itemId'));
assert.match(crew,/slotEquals\(crewMember\.slot, numericSlot\)/);
assert.match(crew,/slotEquals\(c\.slot, index \|\| 0\)/);
assert.match(src('./swse/module/actor/actor.mjs'),/slotEquals\(link\.slot, slot\)/);
assert.match(crew,/system\.vehicle\?\.crewQuality/); assert.doesNotMatch(crew,/system\.crewQuality/);
assert.match(crew,/#crewman\("System Operator"/);
assert.match(crew,/fromUuidSync\(link\.uuid\)/);
// Cover seed order: stored first, changes after (explicit crewCover still first in lookup)
assert.ok(crew.indexOf('coverValues = [storedCover, ...coverValues]')<crew.indexOf('for (let coverValue of coverValues)'));
assert.match(crew,/crewCover\[slotId\] \|\| this\.actor\.system\.crewCover\[position\] \|\| coverMap/);
// Crew quality migration executed
const veh=src('./swse/module/actor/data/vehicledata.mjs');
const migSeg=veh.slice(veh.indexOf('const legacyQuality'),veh.indexOf('// v14test2:'));
const migrate=new Function('source','CREW_QUALITIES',migSeg+'\nreturn source;');
const Q=["Untrained","Normal","Skilled","Expert","Ace"];
assert.deepEqual(migrate({crewQuality:{},vehicle:{crewQuality:'Skilled'}},Q),{vehicle:{crewQuality:'Skilled'}}); // pack kept
assert.equal(migrate({crewQuality:{quality:'Expert'},vehicle:{crewQuality:'Normal'}},Q).vehicle.crewQuality,'Expert');
assert.equal(migrate({crewQuality:'Ace',vehicle:{}},Q).vehicle.crewQuality,'Ace');
assert.equal(migrate({crewQuality:{quantity:'-'},vehicle:{crewQuality:'Normal'}},Q).vehicle.crewQuality,'Normal');
assert.match(src('./swse/templates/actor/vehicle/vehicle-crew.hbs'),/name="system\.vehicle\.crewQuality"/);
assert.match(src('./swse/templates/actor/vehicle/vehicle-stations.hbs'),/No crew stations/);
for(const f of ['vehicle-sheet.hbs','character-sheet.hbs','actor-sheet.hbs'])
 assert.match(src('./swse/templates/actor/'+f),/Add Mode/);
assert.match(src('./swse/templates/item/item-sheet.hbs'),/Add Mode/);
assert.match(src('./swse/module/common/util.mjs'),/return this\.createEmbeddedDocuments\("ActiveEffect", \[foundry\.utils\.deepClone\(DEFAULT_MODE_EFFECT\)\]\)/);
console.log('lane-e-test PASS');
