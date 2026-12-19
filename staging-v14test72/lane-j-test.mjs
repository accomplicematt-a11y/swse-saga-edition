// Lane J v14test34: attack macros carry actorUUID from both broken producers.
// Executes the actual patched full-attack dialog Save Macro, sheet
// _onDragStart, createAttackMacro writer, context-menu performAttack, and
// getAttacks/makeAttack consumer, stubbing only Foundry globals/Dialog/DOM.
// Resolve spies return null (blocked) so execution proves it reaches the
// right attack without chat plumbing. What core super._onDragStart writes
// in v14 and whether getData reads it during dragstart is unproved offline;
// the typed-core-payload case is pinned and the live recipe decides it.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
function setup(root){
const src=p=>fs.readFileSync(path.join(root,p),'utf8');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=b?x.indexOf(b,i):x.length;assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
const del=src('module/actor/attack/attackDelegate.mjs'), sheet=src('module/actor/actor-sheet.mjs'),
 swse=src('module/swse.mjs'), util=src('module/common/util.mjs');
const macros=[], assigned=[];
const game={macros:{find:f=>macros.find(f)},user:{id:'u',assignHotbarMacro:async(m,s)=>assigned.push([m.name,s])},settings:{get:()=>'public'}};
const Macro={create:async d=>{macros.push(d);return d;}};
const createAttackMacro=new Function('game','Macro','getAvailableMacroSlot',
 seg(swse,'export async function createAttackMacro','\nexport async function createEffectToggleMacro').replace('export ','')+'\nreturn createAttackMacro;')(game,Macro,()=>1);
let dialogCfg;
const Dialog={wait:async c=>{dialogCfg=c;}};
const Delegate=new Function('Dialog','createAttackMacro','handleAttackSelect',
 `class D{constructor(actor){this.actor=actor;}
  getAttackDetails(){return {doubleAttack:false,tripleAttack:false,attackCount:1};}
  async getAttackDialogueContent(){return '';}\n`+
 seg(del,'async getAttacksFromUserSelection() {','\n}\n\nfunction getHands')+`\n}\nreturn D;`)(Dialog,createAttackMacro,()=>{});
class Base{_onDragStart(e){if(this._core)e.dataTransfer.setData('text/plain',JSON.stringify(this._core));}}
const Sheet=new Function('Base','getParentByHTMLClass','canvas',
 `class S extends Base{\n`+seg(sheet,'_onDragStart(event) {','\n    _onDragOver')+`\n}\nreturn S;`)(Base,()=>'c',{scene:{id:'s'}});
const actors=new Map();
class Attack{static fromJSON(i){return i;} static TYPES={FULL_ATTACK:'full',SINGLE_ATTACK:'single'};}
const consumer=new Function('Attack','fromUuidSync','generateAttackCard','getSound','game',
 seg(del,'async function getAttacks(attack, data) {').replace('export async function makeAttack','async function makeAttack')+'\nreturn {getAttacks,makeAttack};')(
 Attack,u=>actors.get(u)??null,async()=>'',()=>null,game);
const performAttack=new Function('createAttackMacro','makeAttack','Attack',
 seg(util,'function performAttack(actor, type, attackKey, macro) {','\nexport function attackOptions')+'\nreturn performAttack;')(createAttackMacro,consumer.makeAttack,Attack);
function makeActor(uuid,id,name,keys){
 const calls=[];
 const a={id,uuid,name,isToken:uuid.startsWith('Scene.'),token:{id:'t'},
  attack:{attacks:keys.map(k=>({attackKey:k,resolve:async c=>{calls.push([k,c]);return null;}})),
   getAttacksFromUserSelection:async()=>{calls.push(['DIALOG']);return undefined;}}};
 actors.set(uuid,a); return {a,calls};
}
const htmlSelects=rows=>({find:()=>rows});
async function dialogMacro(actor,rows){const d=new Delegate(actor);await d.getAttacksFromUserSelection();
 await dialogCfg.buttons.saveMacro.callback(htmlSelects(rows));return macros.at(-1);}
function drag(actor,dataset,core){const s=new Sheet();s.actor=actor;s._core=core;const store={};
 const e={currentTarget:{dataset},target:{id:'x'},dataTransfer:{getData:k=>store[k]||'',setData:(k,v)=>store[k]=v}};
 s._onDragStart(e);return JSON.parse(store['text/plain']);}
const parseCmd=m=>JSON.parse(m.command.slice('game.swse.makeAttack('.length,-2));
return {macros,assigned,createAttackMacro,consumer,performAttack,makeActor,dialogMacro,drag,parseCmd,del,sheet,swse,util};
}

const here=path.dirname(fileURLToPath(import.meta.url));
const h=setup(path.join(here,'swse'));
const {a,calls}=h.makeActor('Actor.a','a','Test',['Actor.a.Item.w']);
// Full-attack dialog macro: exact command, executes the right attack once
let m=await h.dialogMacro(a,[{value:'Actor.a.Item.w',selectedOptions:[{label:'Blaster Pistol'}]}]);
assert.equal(m.name,'Test: Full Attack: Blaster Pistol');
assert.equal(m.command,'game.swse.makeAttack({"actorId":"a","actorUUID":"Actor.a","attackKeys":["Actor.a.Item.w"]});');
await h.consumer.makeAttack(h.parseCmd(m));
assert.deepEqual(calls,[['Actor.a.Item.w',undefined]]);
// Drag macro: payload and saved command carry it; empty attacks falls through to keys
const p=h.drag(a,{attackKey:'Actor.a.Item.w',type:'attack',label:'Blaster Pistol',img:'i'});
assert.equal(p.actorUUID,'Actor.a'); assert.equal(p.type,'attack');
await h.createAttackMacro(p,2); m=h.macros.at(-1);
assert.equal(m.command,'game.swse.makeAttack({"actorId":"a","actorUUID":"Actor.a","attackKeys":["Actor.a.Item.w"],"attacks":[]});');
await h.consumer.makeAttack(h.parseCmd(m)); assert.equal(calls.length,2);
// Context-menu control unchanged (already had actorUUID + changes)
await h.performAttack(a,'single','Actor.a.Item.w',true)({find:s=>s==='#macro-name'?[{value:'Ctx'}]:[{value:'0'}]});
m=h.macros.at(-1); assert.equal(h.parseCmd(m).actorUUID,'Actor.a');
await h.consumer.makeAttack(h.parseCmd(m));
assert.deepEqual(calls[2],['Actor.a.Item.w',[{key:'toHitModifier',value:'0'},{key:'damage',value:'0'}]]);
// Unlinked token: UUID and keys stay in the token space, world actor untouched
const tk=h.makeActor('Scene.s.Token.t.Actor.a','a','Test',['Scene.s.Token.t.Actor.a.Item.w']);
const tp=h.drag(tk.a,{attackKey:'Scene.s.Token.t.Actor.a.Item.w',type:'attack',label:'Token Blaster'});
assert.equal(tp.actorUUID,'Scene.s.Token.t.Actor.a'); assert.equal(tp.sceneId,'s'); assert.equal(tp.tokenId,'t');
await h.createAttackMacro(tp,3); await h.consumer.makeAttack(h.parseCmd(h.macros.at(-1)));
assert.equal(tk.calls.length,1); assert.equal(calls.length,3);
// Pre-existing multiplicity collapse pinned, not fixed: same key twice = one resolve
m=await h.dialogMacro(a,[{value:'Actor.a.Item.w',selectedOptions:[{label:'Blaster Pistol'}]},{value:'Actor.a.Item.w',selectedOptions:[{label:'Blaster Pistol'}]}]);
await h.consumer.makeAttack(h.parseCmd(m)); assert.equal(calls.length,4);
// '--' selection still reopens the selection dialog on execution
m=await h.dialogMacro(a,[{value:'--',selectedOptions:[{label:'--'}]}]);
await h.consumer.makeAttack(h.parseCmd(m)); assert.deepEqual(calls.at(-1),['DIALOG']);
// Dedupe: a broken same-name macro does not block re-creation; identical does
const b=h.makeActor('Actor.b','b','B',['Actor.b.Item.w']);
h.macros.push({name:'B: Blaster Pistol',command:'game.swse.makeAttack({"actorId":"b","attackKeys":["Actor.b.Item.w"],"attacks":[]});'});
const bp=h.drag(b.a,{attackKey:'Actor.b.Item.w',type:'attack',label:'Blaster Pistol'});
let n=h.macros.length; await h.createAttackMacro(bp,4); assert.equal(h.macros.length,n+1);
n=h.macros.length; const an=h.assigned.length; await h.createAttackMacro(bp,5);
assert.equal(h.macros.length,n); assert.equal(h.assigned.length,an);
// Known live risk pinned: a typed core payload would keep its type
assert.equal(h.drag(a,{attackKey:'Actor.a.Item.w',type:'attack',label:'X'},{type:'Item'}).type,'Item');
// Non-attack drags gain only the inert field
const sk=h.drag(a,{type:'skill',variable:'acrobatics',label:'Acrobatics'});
assert.equal(sk.type,'skill'); assert.equal(sk.actorUUID,'Actor.a'); assert.equal(sk.variable,'acrobatics');
// Static pins: writer, consumer, routing
assert.match(h.swse,/actorUUID: data\.actorUUID/);
assert.match(h.swse,/type === "attack"[\s\S]{0,80}createAttackMacro\(data, slot\)/);
assert.match(h.del,/fromUuidSync\(data\.actorUUID\)/);
assert.equal((h.del.match(/actorUUID: this\.actor\.uuid/g)||[]).length,1);
assert.equal((h.sheet.match(/dragData\.actorUUID = this\.actor\.uuid/g)||[]).length,1);
console.log('lane-j-test PASS');
