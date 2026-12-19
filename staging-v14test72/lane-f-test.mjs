// v14test30: bare .disabled off effect rows; level Dialog render verified.
import assert from 'node:assert'; import fs from 'node:fs';
import {levelEffectEditorContent, levelEffectUpdate} from './swse/module/common/level-effect-editor.mjs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
for (const f of ['templates/item/parts/levels.hbs','templates/item/item-sheet.hbs',
 'templates/actor/actor-sheet.hbs','templates/actor/character-sheet.hbs','templates/actor/vehicle-sheet.hbs']) {
  const t=src('./swse/'+f);
  assert.doesNotMatch(t,/\{\{#if \w+\.isDisabled\}\} disabled\{\{\/if\}\}/,f);
  assert.match(t,/swse-inactive/,f);
}
const css=src('./swse/css/swse.css');
assert.match(css,/\.swse \.swse-inactive\{color:#7a7971\}/);
assert.match(css,/item-controls a,[^{]*item-controls input\{pointer-events:auto/);
assert.doesNotMatch(levelEffectEditorContent({name:'Level 2',level:2,changes:[],types:['add']}),/<form/);
// Execute actual handler: Dialog that never renders must toast, not silence.
const lis=src('./swse/module/common/listeners.mjs');
const seg=lis.slice(lis.indexOf('async function openEffectEditor'),lis.indexOf('\nexport function _adjustPropertyBySpan'))
 .replace('export async function onEffectControl','async function onEffectControl');
function harness(Dialog){
 const seen={errors:[],warns:[]}; class HTMLElement{}
 const fn=new Function('fromUuidSync','ui','addBlankMode','addBlankModificationEffect','swsePlainEffectChanges',
  'levelEffectEditorContent','levelEffectUpdate','Dialog','CONST','game','HTMLElement',
  seg+'\nreturn onEffectControl;')(()=>null,
  {notifications:{warn:m=>seen.warns.push(m),error:m=>seen.errors.push(m)}},
  ()=>{},()=>{},d=>d._changes??[],levelEffectEditorContent,levelEffectUpdate,
  Dialog,{ACTIVE_EFFECT_CHANGE_TYPES:{add:20}},{user:{}},HTMLElement);
 return {fn,seen};
}
const ev=d=>({stopPropagation(){},preventDefault(){},currentTarget:{dataset:d,closest:()=>null}});
const doc={id:'l2',name:'Level 2',flags:{swse:{isLevel:true,level:2}},_changes:[],canUserModify:()=>true,
 safeUpdate:async()=>false};
const parent={effects:new Map([['l2',doc]])}; doc.parent=parent;
{ class D{constructor(d){this.data=d;} render(){this.rendered=false;this._state=-1;this.element=null;}}
  const {fn,seen}=harness(D); await fn.call({object:parent},ev({type:'view',effectId:'l2'}));
  assert.match(seen.errors[0],/level editor did not render/); }
{ // renders late within window: quiet; close has callback; save false toasts
  let dlg; class D{constructor(d){this.data=d;dlg=this;} render(){setTimeout(()=>{this.rendered=true;this.element=[{isConnected:true}];},60);} bringToTop(){this.top=true;}}
  const {fn,seen}=harness(D); await fn.call({object:parent,render(){}},ev({type:'view',effectId:'l2'}));
  assert.equal(seen.errors.length,0); assert.ok(dlg.top); assert.equal(typeof dlg.data.buttons.close.callback,'function');
  const root={querySelectorAll:()=>[],querySelector:()=>({value:'Level 2'})};
  await dlg.data.buttons.save.callback([root]);
  assert.match(seen.errors[0],/could not be saved/); }
console.log('lane-f-test PASS');
