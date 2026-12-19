// Deterministic offline tests for v14test13. Not a Foundry runtime.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const actor=src('./swse/module/actor/actor.mjs'), atk=src('./swse/module/actor/attack/attack.mjs'),
 del=src('./swse/module/actor/attack/attackDelegate.mjs'),
 acp=src('./swse/module/actor/armor-check-penalty.mjs'), item=src('./swse/module/item/item.mjs');
// Evaluate the actual patched predicate, not a retyped model
const m=actor.match(/const isArmorSuit = [\s\S]*?;\n        await item\.equip/);
assert.ok(m,'isArmorSuit predicate not found');
const isArmorSuit=eval(m[0].replace('const isArmorSuit = ','').replace(/;\n        await item\.equip$/,''));
// Fixtures are the exact classification fields audited in upstream packs/armor
// (115 armor: 93 suits, 6 energy shields, 16 droid armor)
const ch=(key,value)=>({mode:2,key,value});
const suit=(sub)=>({type:'armor',system:{subtype:sub,changes:[ch('armorType',sub)]}});
const shield=(sub,sr)=>({type:'armor',system:{subtype:sub,changes:[ch('actsAsForProficiency','Energy Shield'),ch('shieldRating',sr)]}});
const droid=(w)=>({type:'armor',system:{subtype:'Droid Accessories (Droid Armor)',changes:[ch('armorType',w)]}});
for(const s of ['Light Armor','Medium Armor','Heavy Armor']) assert.equal(isArmorSuit(suit(s)),true,s);
// All six pack shields: SR 5/10 Light, 15/20 Medium, 25/30 Heavy subtype
for(const [s,sr] of [['Light Armor',5],['Light Armor',10],['Medium Armor',15],['Medium Armor',20],['Heavy Armor',25],['Heavy Armor',30]])
 assert.equal(isArmorSuit(shield(s,sr)),false,`SR ${sr}`);
for(const w of ['Light Armor','Medium Armor','Heavy Armor']) assert.equal(isArmorSuit(droid(w)),false,`droid ${w}`);
// Shield marker alone excludes; homebrew suit with subtype only still a suit;
// suit own changes carry no shield marker (a shield mod is a separate item)
assert.equal(isArmorSuit({type:'armor',system:{subtype:'Light Armor',changes:[ch('shieldRating',5)]}}),false);
assert.equal(isArmorSuit({type:'armor',system:{subtype:'Medium Armor',changes:[]}}),true);
assert.equal(isArmorSuit({type:'armor',system:{subtype:'Medium Armor'}}),true);
assert.equal(isArmorSuit({type:'weapon',system:{subtype:'Heavy Armor',changes:[]}}),false);
assert.equal(isArmorSuit(null),false); assert.equal(isArmorSuit({type:'armor',system:{}}),false);
// Equip-flow model using the real predicate: shield/suit/droid coexist both ways
function equip(items,id){const it=items.find(i=>i.id===id); it.eq='equipped';
 if(isArmorSuit(it)) for(const c of items.filter(c=>c.id!==id&&c.eq==='equipped'&&isArmorSuit(c))) c.eq=null;}
let items=[{id:'battle',...suit('Medium Armor'),eq:'equipped'},{id:'heavy',...suit('Heavy Armor'),eq:null},
 {id:'sr5',...shield('Light Armor',5),eq:null},{id:'droid',...droid('Medium Armor'),eq:null}];
equip(items,'sr5'); assert.deepEqual(items.map(i=>i.eq),['equipped',null,'equipped',null]); // live bug fixed
equip(items,'heavy'); assert.deepEqual(items.map(i=>i.eq),[null,'equipped','equipped',null]); // suit replaces suit only
equip(items,'droid'); assert.deepEqual(items.map(i=>i.eq),[null,'equipped','equipped','equipped']);
equip(items,'battle'); assert.deepEqual(items.map(i=>i.eq),['equipped',null,'equipped','equipped']);
assert.match(actor,/candidate\.id !== item\.id/); assert.match(actor,/previous\.unequip\(\)/);
assert.match(actor,/equipType === "equipped" && isArmorSuit\(item\)/);
assert.doesNotMatch(actor,/\["Light", "Medium", "Heavy"\]\.includes\(candidate\.armorType\)/);
// Nonproficiency warning/no block preserved
assert.match(acp,/wearingHeavy && !heavyProficiency/); assert.match(acp,/return -10/);
assert.match(item,/_parentIsProficientWithArmor\(\)/);
assert.match(actor,/nonproficiency penalties apply/);
assert.doesNotMatch(actor,/isArmorSuit\(item\)\) \{\s*if \(!item\._parentIsProficientWithArmor\(\)\) return/);
// Ammo preflight preserved
assert.ok(atk.indexOf('ammunitionShortfall()') < atk.indexOf('await this.targetedActors()'));
assert.match(atk,/Attack not made/); assert.match(atk,/return null;/);
assert.match(del,/if \(!resolvedAttack\) continue;/);
assert.match(del,/if \(!attackRows\.length\) return;/);
assert.match(atk,/ammunitionCost\(count\)/);
assert.equal(JSON.parse(src('./swse/system.json')).version,'13.2.7-v14test72'); // v14test72: version pin moved from v14test71


// v14test12: evaluate the actual patched ACP function with stubbed imports
const acpBody=acp.replace(/^import.*$/gm,'').replace('export function','function');
const equippedItems=a=>a.items.filter(i=>!!i.system.equipped);
const filterItemsByTypes=(items,types)=>items.filter(i=>types.includes(i.type));
const getInheritableAttribute=({entity,attributeKey})=>entity._attrs?.[attributeKey]??[];
const generateArmorCheckPenalties=eval(acpBody+'; generateArmorCheckPenalties');
const eq=o=>({...o,system:{...o.system,equipped:'equipped'}});
const actorWith=(items,{prof=[],active=false,disabled=false,attrs={}}={})=>({items,
 effects:active?[{statuses:new Set(['shield']),disabled}]:[],
 _attrs:{armorProficiency:prof,...attrs}});
const sr5=eq(shield('Light Armor',5)), sr15=eq(shield('Medium Armor',15)), sr25=eq(shield('Heavy Armor',25));
assert.equal(generateArmorCheckPenalties(actorWith([sr5])),0); // inert: no penalty, even nonproficient
assert.equal(generateArmorCheckPenalties(actorWith([sr5],{active:true,disabled:true})),0);
assert.equal(generateArmorCheckPenalties(actorWith([sr5],{active:true})),-2);
assert.equal(generateArmorCheckPenalties(actorWith([sr5],{active:true,prof:['light']})),-2); // regardless of proficiency
assert.equal(generateArmorCheckPenalties(actorWith([sr25],{active:true,prof:['light','medium','heavy']})),-10);
assert.equal(generateArmorCheckPenalties(actorWith([sr25],{prof:['light','medium','heavy']})),0);
assert.equal(generateArmorCheckPenalties(actorWith([eq(suit('Medium Armor'))])),-5); // suit rule unchanged
assert.equal(generateArmorCheckPenalties(actorWith([eq(suit('Medium Armor')),sr5],{active:true})),-5); // worst, not stacked
assert.equal(generateArmorCheckPenalties(actorWith([eq(suit('Medium Armor')),sr5],{active:true,prof:['light','medium']})),-2);
assert.equal(generateArmorCheckPenalties(actorWith([eq(suit('Heavy Armor')),sr15],{active:true,prof:['light','medium','heavy']})),-5);
assert.equal(generateArmorCheckPenalties(actorWith([eq(droid('Heavy Armor'))],{active:true})),0);
assert.equal(generateArmorCheckPenalties(actorWith([],{attrs:{energyShieldArmorType:['Light Armor']}})),-2); // upstream attribute branch preserved

// v14test13: run the actual patched _onShield handler with stubbed globals
const sheet=src('./swse/module/actor/actor-sheet.mjs');
assert.doesNotMatch(sheet,/effect\.icon\?\.includes\("\/shield\.svg"\)/);
assert.match(actor,/if \(!createData\.img && createData\.icon\) createData\.img = createData\.icon;/);
const a=sheet.indexOf('    async _onShield(event) {');
const b=sheet.indexOf('\n    _onDuplicate(event) {',a);
assert.ok(a>=0&&b>a,'_onShield not found');
let method=sheet.slice(a,b).trim();
method=method.replace('async _onShield(event)','async function(event)');
globalThis.$=()=>({data:()=>'toggle'});
globalThis.CONFIG={statusEffects:{shield:{id:'shield',label:'EFFECT.StatusShield',icon:'icons/svg/shield.svg'}}};
const _onShield=eval('('+method+')');
let n=0;
function mock(effects=[]){const o={effects:[...effects],system:{shields:{value:0}},
 async deleteEmbeddedDocuments(t,ids){assert.equal(t,'ActiveEffect');o.effects=o.effects.filter(e=>!ids.includes(e.id));},
 async activateStatusEffect(se){assert.equal(se.id,'shield');
   // what activateStatusEffect creates in v14: statuses set, img (not icon)
   o.effects.push({id:'fx'+(++n),statuses:new Set(['shield']),disabled:false,img:se.icon});},
 changeShields(){throw new Error('toggle must not change Current');}};
 return {object:o};}
const ev={stopPropagation(){},currentTarget:{}};
const acpOf=o=>generateArmorCheckPenalties({items:[sr5],effects:o.effects,_attrs:{armorProficiency:[]}});
// Live test12 sequence: on gives -2, off must restore 0 (was stuck at -2)
let sh=mock(); assert.equal(acpOf(sh.object),0);
await _onShield.call(sh,ev); assert.equal(sh.object.effects.length,1); assert.equal(acpOf(sh.object),-2);
assert.equal(sh.object.system.shields.value,0); // no auto-fill
await _onShield.call(sh,ev); assert.equal(sh.object.effects.length,0); assert.equal(acpOf(sh.object),0);
await _onShield.call(sh,ev); assert.equal(acpOf(sh.object),-2); // on again, exactly one
assert.equal(sh.object.effects.length,1);
// Duplicates stacked by the old handler (no icon, mystery img) all clear on Off;
// unrelated effects survive
sh=mock([{id:'d1',statuses:new Set(['shield']),disabled:false,img:'icons/svg/mystery-man.svg'},
 {id:'d2',statuses:new Set(['shield']),disabled:false},
 {id:'d3',statuses:new Set(['shield']),disabled:true},
 {id:'keep',statuses:new Set(['cover']),disabled:false,img:'icons/svg/shield.svg'}]);
await _onShield.call(sh,ev);
assert.deepEqual(sh.object.effects.map(e=>e.id),['keep']); assert.equal(acpOf(sh.object),0);
// Stale disabled only: On yields exactly one enabled effect
sh=mock([{id:'old',statuses:new Set(['shield']),disabled:true}]);
await _onShield.call(sh,ev);
assert.equal(sh.object.effects.length,1); assert.equal(sh.object.effects[0].disabled,false);
assert.equal(acpOf(sh.object),-2);
// Concurrent double-click: in-flight guard prevents a second create
sh=mock(); const slow=sh.object.activateStatusEffect.bind(sh.object);
sh.object.activateStatusEffect=async se=>{await new Promise(r=>setTimeout(r,20));return slow(se);};
await Promise.all([_onShield.call(sh,ev),_onShield.call(sh,ev)]);
assert.equal(sh.object.effects.length,1);

// v14test14 actual MaxDex method
const defs=src('./swse/module/actor/data/templates/defenses.mjs');
const da=defs.indexOf('    _getEquipmentMaxDexBonus(actor) {'); const db=defs.indexOf('\n    _getEquipmentFortBonus',da);
let dm=defs.slice(da,db).trim().replace('_getEquipmentMaxDexBonus(actor)','function(actor)');
const maxDex=eval('('+dm+')');
const withMax=(i,v)=>({...i,equipped:'equipped',maximumDexterityBonus:v});
const mk=(armor,active=false,disabled=false)=>({itemTypes:{armor},effects:active?[{statuses:new Set(['shield']),disabled}]:[]});
assert.equal(maxDex(mk([withMax(sr5,2)])),1000);
assert.equal(maxDex(mk([withMax(sr5,2)],true,true)),1000);
assert.equal(maxDex(mk([withMax(sr5,2)],true)),2);
assert.equal(maxDex(mk([withMax(eq(suit('Medium Armor')),3),withMax(sr5,2)])),3);
assert.equal(maxDex(mk([withMax(eq(suit('Medium Armor')),3),withMax(sr5,2)],true)),2);


// v14test15: actual heaviestArmorType getter (Medium alone was "")
const ha=actor.indexOf('    get heaviestArmorType() {'); const hb=actor.indexOf('\n    get speed()',ha);
let hm=actor.slice(ha,hb).trim().replace('get heaviestArmorType()','function()');
const heaviest=eval('('+hm+')');
const wear=(...t)=>({equipped:t.map(x=>x==='weapon'?{type:'weapon',armorType:'Heavy'}:{type:'armor',armorType:x})});
assert.equal(heaviest.call(wear()),''); assert.equal(heaviest.call(wear('Light')),'Light');
assert.equal(heaviest.call(wear('Medium')),'Medium'); assert.equal(heaviest.call(wear('Medium','Light')),'Medium');
assert.equal(heaviest.call(wear('Light','Medium')),'Medium'); assert.equal(heaviest.call(wear('Heavy','Light')),'Heavy');
assert.equal(heaviest.call(wear('weapon')),''); assert.equal(heaviest.call(wear(undefined,'Light')),'Light');
const drag=src('./swse/module/module-support/drag-ruler.mjs');
assert.match(drag,/token\.actor\.carriedWeight >= token\.actor\.heavyLoad/);
assert.doesNotMatch(drag,/this\.carriedWeight/);


// v14test16: encumbrance operands/getters, actual speed method
assert.match(actor,/get strainCapacity\(\)\{\s*return this\.weight\.strainCapacity;/);
assert.match(actor,/get maximumCapacity\(\)\{\s*return this\.weight\.maximumCapacity;/);
for(const f of ['./swse/module/actor/data/templates/defenses.mjs','./swse/module/actor/defense.mjs','./swse/module/actor/warnings.mjs','./swse/module/actor/skill-handler.mjs']){
 const x=src(f); assert.doesNotMatch(x,/actor\.weight >= actor\./,f); assert.match(x,/actor\.carriedWeight >= actor\./,f);}
const wa=actor.indexOf('    applyWeightSpeedPenalty(speed) {'); const wb=actor.indexOf('\n    get carriedWeight',wa);
let wm=actor.slice(wa,wb).trim().replace('applyWeightSpeedPenalty(speed)','function(speed)');
globalThis.game={settings:{get:()=>true}};
const weightPenalty=eval('('+wm+')');
const load=(carriedWeight,type='Speed',value=6)=>weightPenalty.call({carriedWeight,heavyLoad:25,strainCapacity:50,maximumCapacity:100},{type,value}).value;
assert.equal(load(0),6); assert.equal(load(24),6); assert.equal(load(25),4);
assert.equal(load(25,'Fly Speed'),0); assert.equal(load(50),1); assert.equal(load(100),0);
globalThis.game={settings:{get:()=>false}}; assert.equal(load(100),6);
// v14test17: encumbrance setting gate in active skills + drag ruler
const skills17=src('./swse/module/actor/data/templates/skills.mjs');
assert.match(skills17,/heavyLoadAffected = game\.settings\.get\("swse", "enableEncumbranceByWeight"\) && actor\.carriedWeight >= actor\.heavyLoad/); // v14test67: equality is heavy (lane AQ)
const drag17=src('./swse/module/module-support/drag-ruler.mjs');
assert.match(drag17,/heaviestArmorType === "Heavy" \|\| \(game\.settings\.get\("swse", "enableEncumbranceByWeight"\) && token\.actor\.carriedWeight >= token\.actor\.heavyLoad\)/);
for(const [on,w,exp] of [[true,26,true],[true,25,true],[true,24.999,false],[false,100,false]]){globalThis.game={settings:{get:()=>on}};const a2={carriedWeight:w,heavyLoad:25};assert.equal(!!(game.settings.get("swse","enableEncumbranceByWeight") && a2.carriedWeight>=a2.heavyLoad),exp);}


// v14test18: actual toChat roll-mode handling with stubbed Foundry globals
const util=src('./swse/module/common/util.mjs');
assert.doesNotMatch(util,/ChatMessage\.applyRollMode\(messageData, "roll"\)/);
const ta=util.indexOf('export function toChat('); const tb=util.indexOf('\nfunction performAttack',ta);
assert.ok(ta>=0&&tb>ta,'toChat not found');
let created=[], mode='gmroll';
globalThis.CONST={CHAT_MESSAGE_STYLES:{IC:2,OOC:1}};
globalThis.CONFIG={sounds:{dice:'dice'}};
globalThis.ChatMessage={getSpeaker:({actor})=>({actor:actor?.id})};
globalThis.getDocumentClass=()=>class Msg{constructor(d){Object.assign(this,d);this.applied=[];}
 applyRollMode(m){this.applied.push(m);} static create(m){created.push(m);return m;}};
const getChatType=c=>c.inCharacter?2:1;
globalThis.game={user:{id:'u1'},settings:{get:(ns,k)=>{assert.deepEqual([ns,k],['core','rollMode']);return mode;}}};
const toChat=eval('('+util.slice(ta,tb).trim().replace('export function toChat','function')+')');
let m1=toChat('skill',{id:'a'},'Perception',{rollResult:{total:17}});
assert.deepEqual(m1.applied,['gmroll']); assert.equal(m1.content,'skill');
mode='blindroll'; assert.deepEqual(toChat('deflect',{id:'a'},'Deflect',{rollResult:{}}).applied,['blindroll']);
mode='publicroll'; assert.deepEqual(toChat('skill',{id:'a'},'',{rollResult:{}}).applied,['publicroll']);
mode='gmroll';
assert.deepEqual(toChat('health',{id:'a'}).applied,[]); // notification stays public
assert.deepEqual(toChat('dmg',{id:'a'},'Damage',{flags:{x:1}}).applied,[]);
assert.deepEqual(toChat('desc',{id:'a'},'Item').applied,[]);
mode=undefined; assert.deepEqual(toChat('skill',{id:'a'},'',{rollResult:{}}).applied,[]);
assert.equal(created.length,7);

// v14test19: actual credit dialogs with stubbed Foundry globals
let credSrc=src('./swse/module/actor/credits.mjs').replace(/^import.*$/m,'').replaceAll('export function','function');
let dialogs=[], warnings=[];
globalThis.Dialog=class{constructor(c){this.c=c;dialogs.push(c);} render(){}};
globalThis.ui={notifications:{warn:m=>warnings.push(m)}};
globalThis.$=el=>({data:()=>el.action});
const {creditAmount,creditBalance,addSubCredits,transferCredits}=eval('(()=>{'+credSrc+';return {creditAmount,creditBalance,addSubCredits,transferCredits};})()');
assert.equal(creditAmount('25'),25); assert.equal(creditAmount(25),25);
for(const v of ['','0','-5','1.5','1e3','abc',0,-1,1.5,NaN,Infinity,null]) assert.equal(creditAmount(v),null,String(v));
assert.equal(creditBalance(0),0); assert.equal(creditBalance('40'),40); assert.equal(creditBalance(-1),null);
const htmlFor=(value,action,sel)=>({find:s=>s==='#credits'?[{value,action}]:[{value:sel}]});
let ca={credits:100,safeUpdate(d){this.credits=d['system.credits'];return true;}};
addSubCredits('add',ca); dialogs.at(-1).buttons.two.callback(htmlFor('25','add')); assert.equal(ca.credits,125);
for(const v of ['-25','','1.5','0']){addSubCredits('sub',ca); dialogs.at(-1).buttons.two.callback(htmlFor(v,'sub')); assert.equal(ca.credits,125,v);}
addSubCredits('sub',ca); dialogs.at(-1).buttons.two.callback(htmlFor('126','sub')); assert.equal(ca.credits,125); // schema min 0
addSubCredits('sub',ca); dialogs.at(-1).buttons.two.callback(htmlFor('125','sub')); assert.equal(ca.credits,0);
// transfer: inherited-only / no item opens no dialog and deducts nothing
let before=dialogs.length;
let inherited={id:'i1',name:'Ghost',_attrs:{credit:[1]},system:{changes:[]}};
let items19=[inherited]; items19.get=id=>items19.find(i=>i.id===id);
let ta19={credits:80,items:items19,safeUpdate(d){this.credits=d['system.credits'];return true;}}; transferCredits(ta19);
assert.equal(dialogs.length,before); assert.equal(ta19.credits,80);
let updates=[];
let chip={id:'c1',name:'Chip',_attrs:{credit:[10]},system:{changes:[{key:'credit',value:'10'},{key:'other',value:1}]},
 async safeUpdate(d){updates.push(d); this.system.changes=d['system.changes']; return true;}};
items19=[inherited,chip]; items19.get=id=>items19.find(i=>i.id===id); ta19.items=items19;
transferCredits(ta19); assert.match(dialogs.at(-1).content,/Chip/); assert.doesNotMatch(dialogs.at(-1).content,/Ghost/);
await dialogs.at(-1).buttons.two.callback(htmlFor('81',undefined,'c1'));
assert.equal(ta19.credits,80); assert.equal(updates.length,0); assert.equal(chip.system.changes[0].value,'10');
await dialogs.at(-1).buttons.two.callback(htmlFor('-5',undefined,'c1'));
assert.equal(ta19.credits,80); assert.equal(updates.length,0);
await dialogs.at(-1).buttons.two.callback(htmlFor('30',undefined,'missing'));
assert.equal(ta19.credits,80); assert.equal(updates.length,0);
await dialogs.at(-1).buttons.two.callback(htmlFor('30',undefined,'c1'));
assert.equal(ta19.credits,50); assert.equal(chip.system.changes[0].value,40); assert.equal(chip.system.changes[1].value,1);
assert.ok(warnings.length>=7);

// v14test20: actual resolveDamage/applyHealing with stubbed chat
{
 const common20=src('./swse/module/actor/data/commondata.mjs');
 assert.match(common20,/lastResolvedMessageTS: new fields\.NumberField\(\{\s*initial: 0,\s*min: 0,\s*integer: true,/);
 const swse20=src('./swse/module/swse.mjs');
 assert.match(swse20,/if\(activeGM && game\.user\.id === activeGM\.id\)/);
 assert.match(swse20,/token\.actor\?\.uuid/);
 // v14test71: the delete is now guarded (collection membership checked,
 // delete awaited) inside resolveDamageResultMessage; the unguarded
 // v14test20-era pattern below was the duplicate-render defect.
 assert.match(swse20,/if \(targetActor && await targetActor\.resolveDamage\(message\.flags\.swse\.context\.damage, message\.timestamp, message.id\)\) \{/);
 assert.match(swse20,/if \(game\.messages\.has\(message\.id\)\) \{\s*try \{\s*await message\.delete\(\);/);
 const na=util.indexOf('export function toNumber(value) {');
 const nb=util.indexOf('\n// v14test61:',na);
 const toNumber=eval('('+util.slice(na,nb).trim().replace('export function toNumber','function toNumber')+')');
 let queued=[];
 const toChat=async(content,actor,title,opts)=>{queued.push({content,flags:opts.flags});};
 const ra=actor.indexOf('    async resolveDamage(damage, timestamp, messageId = null) {');
 const rb=actor.indexOf('\n    async applyHealing',ra);
 const rc=actor.indexOf('\n    get recoveryActions',rb);
 assert.ok(ra>=0&&rb>ra&&rc>rb,'damage methods not found');
 const resolveDamage=eval('('+actor.slice(ra,rb).trim().replace('async resolveDamage(damage, timestamp, messageId = null)','async function(damage, timestamp, messageId = null)')+')');
 const applyHealing=eval('('+actor.slice(rb,rc).trim().replace('async applyHealing(options)','async function(options)')+')');
 const mk20=(value=20,max=20,ts=0)=>{const o={name:'Test',id:'a1',uuid:'Scene.s.Token.t.Actor.a1',writes:0,
   system:{health:{value,max},lastResolvedMessageTS:ts},
   async safeUpdate(d){o.writes++;o.system.health.value=d['system.health.value'];o.system.lastResolvedMessageTS=d['system.lastResolvedMessageTS']; if(d['system.resolvedDamageMessageIds'])o.system.resolvedDamageMessageIds=d['system.resolvedDamageMessageIds']; return true;}};
  return o;};
 let a20=mk20();
 assert.equal(await resolveDamage.call(a20,7,1000),true);
 assert.equal(a20.system.health.value,13); assert.equal(a20.system.lastResolvedMessageTS,1000);
 assert.equal(await resolveDamage.call(a20,7,1000),true); // rerender dedup
 assert.equal(await resolveDamage.call(a20,7,999),true);  // older queued result
 assert.equal(a20.system.health.value,13); assert.equal(a20.writes,1);
 assert.equal(await resolveDamage.call(a20,0,1001),true); // zero still records
 assert.equal(a20.system.health.value,13); assert.equal(a20.system.lastResolvedMessageTS,1001);
 assert.equal(await resolveDamage.call(a20,'5',1002),true); assert.equal(a20.system.health.value,8);
 assert.equal(await resolveDamage.call(a20,999,1003),true); assert.equal(a20.system.health.value,0); // schema min 0
 const writes20=a20.writes;
 for(const [d,t] of [['abc',1004],[1.5,1004],[NaN,1004],[Infinity,1004],[null,1004],[5,0],[5,-1],[5,1.5],[5,'1004']])
   assert.equal(await resolveDamage.call(a20,d,t),false,`${d}/${t}`);
 assert.equal(a20.writes,writes20); assert.equal(a20.system.lastResolvedMessageTS,1003);
 // healing re-capped at resolve time; HP above max is not reduced
 a20=mk20(18,20); assert.equal(await resolveDamage.call(a20,-10,2000),true); assert.equal(a20.system.health.value,20);
 a20=mk20(25,20); assert.equal(await resolveDamage.call(a20,-5,2000),true); assert.equal(a20.system.health.value,25);
 a20=mk20(25,20); assert.equal(await resolveDamage.call(a20,3,2000),true); assert.equal(a20.system.health.value,22);
 // queued healing: uuid target, capped, invalid/negative never damages
 a20=mk20(12,20); await applyHealing.call(a20,{heal:5});
 assert.equal(queued.at(-1).flags.swse.context.damageTarget,'Scene.s.Token.t.Actor.a1');
 assert.equal(queued.at(-1).flags.swse.context.damage,-5);
 await applyHealing.call(a20,{heal:99}); assert.equal(queued.at(-1).flags.swse.context.damage,-8);
 for(const h of [-5,0,'abc',1.5,NaN]){await applyHealing.call(a20,{heal:h});
   assert.equal(queued.at(-1).flags.swse.context.damage,0,String(h));}
 a20=mk20(25,20); await applyHealing.call(a20,{heal:5});
 assert.equal(queued.at(-1).flags.swse.context.damage,0);
 globalThis.__resolve21=resolveDamage; globalThis.__mk21=mk20;
}

// v14test21
{
 const resolveDamage=globalThis.__resolve21, mk=globalThis.__mk21;
 let a=mk(30,30);
 assert.equal(await resolveDamage.call(a,5,1000,'m1'),true);
 assert.equal(await resolveDamage.call(a,7,1000,'m2'),true); // same ms, distinct
 assert.equal(a.system.health.value,18);
 assert.equal(await resolveDamage.call(a,5,1000,'m1'),true); assert.equal(a.system.health.value,18);
 assert.equal(await resolveDamage.call(a,2,900,'m0'),true); assert.equal(a.system.health.value,16); // queued older
 a.safeUpdate=async()=>false; assert.equal(await resolveDamage.call(a,1,1100,'m3'),false); // stays queued
 const sw=src('./swse/module/swse.mjs'), ut=src('./swse/module/common/util.mjs');
 assert.match(sw,/type === "double" \? attackSummary\.damage \* 2/);
 assert.match(sw,/halfDamage: type === "half"/); assert.match(sw,/if \(!targetActor\) \{ skipped\+\+; continue; \}/); // v14test71: unresolved targets are counted and reported, not silently skipped
 assert.match(ut,/whisper: \[\],\s*blind: false/); assert.match(ut,/if \(context\.rollResult\)/);
 assert.match(actor,/this\.isToken \? !!this\.token/); assert.match(actor,/shieldActive = !!this\.effects/);
 assert.match(actor,/await this\.changeShields\(-5\)/);
 assert.match(src('./swse/module/actor/data/vehicledata.mjs'),/_prepareShieldsDerivedData\(\)/);
 assert.match(src('./swse/module/actor/data/commondata.mjs'),/resolvedDamageMessageIds/);
 assert.match(src('./swse/module/actor/credits.mjs'),/the item was restored/);
 // actual applyDamage shield maths with stubs
 const aa=actor.indexOf('    async applyDamage(options) {'), ab=actor.indexOf('\n    async resolveDamage',aa);
 const toNumber=v=>typeof v==='number'?v:Number(v), bypassShields=()=>false, COMMMA_LIST=/\s*,\s*/;
 const getInheritableAttribute=()=>[], innerJoin=(a,b)=>a.filter(x=>b.includes(x)); let cards=[];
 const mostBeneficialDamageReduction=eval('('+ut.slice(ut.indexOf('export function mostBeneficialDamageReduction'),ut.indexOf('\n// v14test62: the displayed')).replace('export function mostBeneficialDamageReduction','function mostBeneficialDamageReduction').trim()+')');
 const toChat=async(c,x,t,o)=>cards.push(o.flags.swse.context.damage);
 const applyDamage=eval('('+actor.slice(aa,ab).trim().replace('async applyDamage(options)','async function(options)')+')');
 const mkd=active=>({name:'T',uuid:'u',effects:active?[{statuses:new Set(['shield']),disabled:false}]:[],
  system:{shields:{value:5,active:false},health:{value:30},defense:{damageThreshold:{total:99}}},
  async changeShields(n){this.system.shields.value=Math.max(0,this.system.shields.value+n);return true;},
  async reduceCondition(){return '';}});
 let d=mkd(true); await applyDamage.call(d,{damage:10,damageType:'Energy',affectDamageThreshold:true});
 assert.equal(cards.at(-1),5); assert.equal(d.system.shields.value,0); // active SR5, overwhelmed -5
 d=mkd(false); await applyDamage.call(d,{damage:10,damageType:'Energy',affectDamageThreshold:true});
 assert.equal(cards.at(-1),10); assert.equal(d.system.shields.value,5); // inactive unchanged
 d=mkd(true); await applyDamage.call(d,{damage:11,damageType:'Energy',halfDamage:true,affectDamageThreshold:true});
 assert.equal(cards.at(-1),0); // floor(11/2)=5, shield absorbs, not overwhelmed
 assert.equal(d.system.shields.value,5);
 assert.equal(await applyDamage.call(d,{damage:-1,damageType:'Energy'}),false);
}


// v14test22
{
 const item22=src('./swse/module/item/item.mjs'), data22=src('./swse/module/item/data/itemdata.mjs');
 assert.doesNotMatch(item22,/let activeEffect = DEFAULT_MODIFICATION_EFFECT/);
 assert.doesNotMatch(item22,/\.\.\.DEFAULT_(MODE|LEVEL)_EFFECT/);
 assert.match(item22,/flags\.swse\.level = level/); assert.match(data22,/selectedChoices:/); assert.match(data22,/items: new fields\.ArrayField/);
 assert.match(data22,/i\?\._id/);
 // actual ownership methods
 const a=item22.indexOf('    async takeOwnership(item) {'), b=item22.indexOf('\n    get canReduceRange',a);
 const body=item22.slice(a,b);
 const take=eval('('+body.slice(0,body.indexOf('\n    async revokeOwnership')).trim().replace('async takeOwnership(item)','async function(item)')+')');
 const revoke=eval('('+body.slice(body.indexOf('    async revokeOwnership')).trim().replace('async revokeOwnership(item)','async function(item)')+')');
 const parent={id:'p',system:{items:['x']},async safeUpdate(d){this.system.items=d['system.items'];return true;}};
 const child={id:'c',system:{},async safeUpdate(d){this.system.hasItemOwner=d['system.hasItemOwner'];return true;}};
 assert.equal(await take.call(parent,child),true); assert.deepEqual(parent.system.items,['x','c']); assert.equal(child.system.hasItemOwner,true);
 await take.call(parent,child); assert.deepEqual(parent.system.items,['x','c']);
 assert.equal(await revoke.call(parent,child),true); assert.deepEqual(parent.system.items,['x']); assert.equal(child.system.hasItemOwner,false);
 child.safeUpdate=async()=>false; assert.equal(await take.call(parent,child),false); assert.deepEqual(parent.system.items,['x']); // rollback
 // actual findContained: 1x3 token hit only in third square
 const atk22=src('./swse/module/actor/attack/attack.mjs');
 const fa=atk22.indexOf('function findContained'), fb=atk22.indexOf('\n/**',fa);
 const findContained=eval('('+atk22.slice(fa,fb).trim()+')');
 const tok={width:1,height:3,x:0,y:0,elevation:0};
 const region={parent:{grid:{size:100},tokens:[tok]},testPoint:({y})=>y===250};
 assert.deepEqual(findContained(region),[tok]);
 assert.match(atk22,/template\.bounds\?\.x \?\? 0\) \/ gridSize\.sizeX/);
 const ae=src('./swse/module/active-effect/active-effect.mjs'), pre=src('./swse/module/prerequisite.mjs');
 assert.match(ae,/getSiblingEffectByName\(link\.name\)/); assert.match(ae,/doc\?\.disable/);
 assert.match(pre,/resolvedItems\.filter\(item => item\.type === "template"\)/);
 assert.match(pre,/weaponGroup\[prereq\.requirement\] \|\| \[\]/);
}

// v14test23
{
 const atk23=src('./swse/module/actor/attack/attack.mjs');
 const ra=atk23.indexOf('    async resolve(changes = []) {'), rb=atk23.indexOf('\n    processDamage',ra);
 const d20Result=()=>12, Attack={TARGET_TYPES:{SINGLE_TARGET:'SINGLE_TARGET'}};
 let seenDamage=[];
 const toTargets=(actors,a,m,h,c,area,dmg)=>{seenDamage.push(dmg);return actors.map(x=>({id:x}));};
 const ui={notifications:{warn(){}}};
 const resolve=eval('('+atk23.slice(ra,rb).trim().replace('async resolve(changes = [])','async function(changes = [])')+')');
 const mk=targets=>{const A={kind:'attack',total:17,async roll(){}},D={kind:'damage',total:6,async roll(){}};
  return {A,D,self:{ammunitionShortfall:()=>null,async targetedActors(){return targets;},
   attackRoll:A,damageRoll:D,isAutomaticMiss:()=>false,isCritical:()=>false,
   targetType:{criticalHitEnabled:true,type:'SINGLE_TARGET'},processDamage:(c,d)=>d,
   makeVariantRoll:r=>r,type:'Bludgeoning',notes:[],actor:{},
   async getDistanceModifier(){return {penalty:0,range:'Melee'};},async reduceAmmunition(){}}};}
 let f=mk([]), r=await resolve.call(f.self);
 assert.equal(r.rangeBreakdown.length,1); assert.equal(r.rangeBreakdown[0].range,'Untargeted');
 assert.equal(r.rangeBreakdown[0].attack.total,17); assert.equal(r.rangeBreakdown[0].damage.total,6);
 assert.deepEqual(r.rangeBreakdown[0].targets,[]); assert.equal(r.attackSummaries,'[]');
 f=mk([{actors:['a'],location:{}},{actors:['b'],location:{}}]); seenDamage=[];
 r=await resolve.call(f.self);
 assert.equal(r.rangeBreakdown.length,1); assert.equal(seenDamage.length,2);
 assert.ok(seenDamage.every(d=>d.kind==='damage')); // 2nd same-range target not attack roll
 assert.match(atk23,/actor\.unarmedAttack\?\.item \?\? new UnarmedAttack\(actor\)/);
 assert.match(src('./swse/module/common/listeners.mjs'),/doc\?\.disable\(!event\.currentTarget\.checked\)/);
}

// v14test23 flagged code-clear guards and executed stale-link/contains proof
{
 const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
 // Actual condition creation hook: persistent and regular coexist
 let hook=seg(actor,'    _onCreateDescendantDocuments','\n    _onUpdate(')
  .replace('_onCreateDescendantDocuments(parent, collection, documents, data, options, userId)','function(parent, collection, documents, data, options, userId)')
  .replace(/super\._onCreateDescendantDocuments\([^\n]*\n/,'');
 const onCreate=eval('('+hook+')');
 const ce=(id,status)=>({id,statuses:new Set([status]),deleted:false,delete(){this.deleted=true;}});
 let old=ce('old','condition--1'), per=ce('per','condition-persistent-poison'), neu=ce('new','condition--2');
 onCreate.call({effects:[old,per,neu]},null,'effects',[neu]);
 assert.equal(old.deleted,true); assert.equal(per.deleted,false); assert.equal(neu.deleted,false);
 old=ce('old','condition--1'); per=ce('per','condition-persistent-poison');
 onCreate.call({effects:[old,per]},null,'effects',[per]);
 assert.equal(old.deleted,false); assert.equal(per.deleted,false);
 // Actual condition getter / grouped-effect crash guards
 const aeSrc23=src('./swse/module/active-effect/active-effect.mjs');
 const swseEffectChanges=eval('('+seg(aeSrc23,'export function swseEffectChanges','\n// v14test26: plain copies')
  .replace('export function swseEffectChanges','function swseEffectChanges')+')');
 const getCondition=eval('('+seg(actor,'    get condition() {','\n    set condition').replace('get condition()','function()')+')');
 assert.equal(getCondition.call({effects:[{statuses:new Set(['condition--1']),changes:[]}]}),0);
 assert.equal(getCondition.call({effects:[{statuses:new Set(['condition--1']),changes:[{key:'condition',value:'-1'}]}]}),'-1');
 globalThis.CONFIG={statusEffects:{}};
 const setGrouped=eval('('+seg(actor,'    async setGroupedEffect','\n    /**\n     * @param {string} effectGrouper\n     */\n    async clearGroupedEffect')
  .replace('async setGroupedEffect(effectGrouper, changeValue, skipRenderOnClear = false)','async function(effectGrouper, changeValue, skipRenderOnClear = false)')+')');
 let grouped=[];
 await setGrouped.call({effects:[{changes:[{key:'condition',value:'0'}]}],
  async clearGroupedEffect(g,skip){grouped.push([g,skip]);},
  async activateStatusEffect(x){grouped.push(x);}},'condition','0',true);
 assert.deepEqual(grouped,[['condition',false],undefined]);
 assert.match(src('./swse/module/actor/data/vehicledata.mjs'),/\.\.\.SkillFields\.vehicle/);
 assert.doesNotMatch(src('./swse/module/actor/data/vehicledata.mjs'),/SkillFields\.npc/);
 // Actual applyDamage: vehicle-shaped defenses have no damageThreshold
 const toNumber=v=>Number(v), bypassShields=()=>false, COMMMA_LIST=/\s*,\s*/;
 const getInheritableAttribute=()=>[], innerJoin=(a,b)=>a.filter(x=>b.includes(x)); let cards=[];
 const ut62=src('./swse/module/common/util.mjs');
 const mostBeneficialDamageReduction=eval('('+seg(ut62,'export function mostBeneficialDamageReduction','\n// v14test62: the displayed').replace('export function mostBeneficialDamageReduction','function mostBeneficialDamageReduction')+')');
 const toChat=async(c,x,t,o)=>cards.push(o.flags.swse.context.damage);
 const applyDamage=eval('('+seg(actor,'    async applyDamage(options) {','\n    async resolveDamage')
  .replace('async applyDamage(options)','async function(options)')+')');
 let reductions=0;
 const vehicle={name:'V',uuid:'v',effects:[],takesFullDamageFromIon:true,
  system:{shields:{value:0},health:{value:30},defense:{fort:{value:12},dr:{value:5}}},
  async reduceCondition(){reductions++;return '';}};
 await applyDamage.call(vehicle,{damage:10,damageType:'Energy',affectDamageThreshold:true});
 assert.equal(cards.at(-1),10); assert.equal(reductions,0); // no invented threshold/DR
 await applyDamage.call(vehicle,{damage:10,damageType:'Energy (Ion)',affectDamageThreshold:true});
 assert.equal(cards.at(-1),10); assert.equal(reductions,0);

 // Actual ActiveEffect link methods with stale/missing targets
 const ae=src('./swse/module/active-effect/active-effect.mjs');
 const fromUuidSync=u=>u==='valid'?{disabled:true}:null;
 const getSiblingEffectByName=eval('('+seg(ae,'    getSiblingEffectByName(name) {','\n    deleteReciprocalLinks').replace('getSiblingEffectByName(name)','function(name)')+')');
 const deleteReciprocalLinks=eval('('+seg(ae,'    deleteReciprocalLinks(name){','\n    async addLinks').replace('deleteReciprocalLinks(name)','function(name)')+')');
 const removeLink=eval('('+seg(ae,'    removeLink(name){','\n    async addLink').replace('removeLink(name)','function(name)')+')');
 const disable=eval('('+seg(ae,'    async disable(disabled = true, affected = []) {','\n    get isDisabled').replace('async disable(disabled = true, affected = [])','async function(disabled = true, affected = [])')+')');
 const isDisabled=eval('('+seg(ae,'    get isDisabled(){','\n    get isMode').replace('get isDisabled()','function()')+')');
 const fx=(id,name,links=[],disabled=false,parent=null)=>{const o={id,name,disabled,parent,flags:{swse:{links}},
   get links(){return this.flags.swse.links;},
   async safeUpdate(d){if('disabled' in d)this.disabled=d.disabled;
    if(d['flags.swse.links'])this.flags.swse.links=d['flags.swse.links'];return true;},
   getSiblingEffectByName,deleteReciprocalLinks,removeLink,disable};
  Object.defineProperty(o,'isDisabled',{get:isDisabled});return o;};
 const parent={effects:[]};
 let e=fx('a','A',[{type:'parent',name:'Gone'}],false,parent); parent.effects=[e];
 assert.equal(e.isDisabled,false); // stale name
 e.flags.swse.links=[{type:'parent',name:'Gone',uuid:'stale'}]; assert.equal(e.isDisabled,false);
 let sib=fx('b','B',[],true,parent); parent.effects=[e,sib];
 e.flags.swse.links=[{type:'parent',name:'B',uuid:'stale'}]; assert.equal(e.isDisabled,true); // name fallback
 e.flags.swse.links=[{type:'parent',name:'Gone',uuid:'valid'}]; assert.equal(e.isDisabled,true);
 assert.equal(fx('x','X',[{type:'parent',name:'Gone'}]).isDisabled,false); // no parent
 e=fx('a','A',[{type:'exclusive',name:'Gone'}],true,parent); await e.disable(false); assert.equal(e.disabled,false);
 e=fx('a','A',[{type:'mirror',name:'Gone'}],false,parent); await e.disable(true); assert.equal(e.disabled,true);
 e=fx('a','A',[{type:'mirror',name:'Gone'}],false,parent); e.deleteReciprocalLinks('Gone'); assert.deepEqual(e.links,[]);

 // Actual findContained beyond the test22 third-square case
 const atk=src('./swse/module/actor/attack/attack.mjs');
 const findContained=eval('('+seg(atk,'function findContained','\n/**')+')');
 const run=(tokens,testPoint,extra={})=>findContained({parent:{grid:{size:100},tokens},testPoint,...extra});
 const tall={width:1,height:3,x:0,y:0,elevation:30};
 assert.deepEqual(run([tall],()=>false),[]);
 assert.deepEqual(run([tall],p=>p.y===250&&p.elevation===30),[tall]); // elevation passed
 const wide={width:3,height:1,x:0,y:0,elevation:0};
 assert.deepEqual(run([wide],p=>p.x===250),[wide]);
 const small={width:.5,height:.5,x:100,y:100,elevation:0};
 assert.deepEqual(run([small],p=>p.x===125&&p.y===125),[small]);
 const shifted={width:1,height:3,x:200,y:300,elevation:0};
 assert.deepEqual(run([shifted],p=>p.x===50&&p.y===250,{x:200,y:300}),[shifted]); // offsets
 assert.deepEqual(findContained({x:0,y:0,parent:{grid:{size:100},tokens:[tall]},
  object:{_computeShape:()=>({contains:(x,y)=>x===50&&y===250})}}),[tall]); // shape branch
 assert.equal(run([tall,wide],()=>true).length,2); // each token once
}

// v14test23 modifications, mode checkbox, shield override
{
 const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
 const defaults=await import('./swse/module/common/classDefaults.mjs');
 assert.deepEqual(defaults.DEFAULT_MODIFICATION_EFFECT.system.changes,[]); // v14test26 native shape
 assert.equal(defaults.DEFAULT_MODIFICATION_EFFECT.flags.swse.itemModifier,true);
 assert.equal(defaults.DEFAULT_MODIFICATION_EFFECT.img,'icons/svg/item-bag.svg');
 assert.equal('icon' in defaults.DEFAULT_MODIFICATION_EFFECT,false);
 let blankA=structuredClone(defaults.DEFAULT_MODIFICATION_EFFECT), blankB=structuredClone(defaults.DEFAULT_MODIFICATION_EFFECT);
 blankA.name='Mod A'; blankB.name='Mod B';
 assert.notEqual(blankA,blankB); assert.deepEqual([blankA.system.changes,blankB.system.changes],[[],[]]); // rename adds no mechanics
 // Actual attribute-helper local-change reader and active-document rule
 const ah=src('./swse/module/attribute-helper.mjs');
 class SWSEActiveEffect {}
 const WEAPON_INCLUSION_LIST=[], sizeArray=[];
 const plainChangeCopy=eval('('+seg(ah,'export function plainChangeCopy','\n/**\n * appends source meta').replace('export function plainChangeCopy','function plainChangeCopy')+')');
 const appendSourceMeta=eval('('+seg(ah,'export function appendSourceMeta','\n/**\n *  get changes from items').replace('export function appendSourceMeta','function appendSourceMeta')+')');
 const getLocalChangesFilter=eval('('+seg(ah,'function getLocalChangesFilter','\nfunction getLocalChangesOnDocument')+')');
 const isActiveDocument=eval('('+seg(ah,'function isActiveDocument','\n/**\n *\n * @param document {SWSEItem|SWSEActor}')+')');
 const getLocal=eval('('+seg(ah,'function getLocalChangesOnDocument','\nfunction isActiveDocument')+')');
 const mod=(name,extra={})=>Object.assign(new SWSEActiveEffect(),{_id:name,name,disabled:false,
  flags:{swse:{itemModifier:true}},...extra});
 let a=mod('A',{changes:[{key:'upgradePointCost',type:'add',value:'1'},{key:'toHitModifier',type:'add',value:'1'}]});
 let b=mod('B',{changes:[],system:{changes:[{key:'upgradePointCost',type:'add',value:'2'}]}});
 assert.deepEqual(getLocal(a).map(c=>[c.key,c.value]),[['upgradePointCost','1'],['toHitModifier','1']]);
 assert.deepEqual(getLocal(b).map(c=>[c.key,c.value]),[['upgradePointCost','2']]); // empty top cannot hide system
 b.disabled=true; assert.equal(getLocal(b).length,1); // item modifiers always active by design
 assert.deepEqual(getLocal(mod('Blank',{changes:[]})),[]);
 let original=[{key:'x',value:'1'}];
 getLocal(mod('Copy',{changes:original,defaultChanges:[{key:'y',value:'2'}]}));
 assert.equal(original.length,1); // reader does not mutate stored changes
 // Actual onEffectControl: id-only mode, UUID mode, missing doc
 const listeners=src('./swse/module/common/listeners.mjs');
 let uuidDoc=null; const fromUuidSync=()=>uuidDoc;
 const addBlankMode=()=>{}, addBlankModificationEffect=()=>{};
 globalThis.$=el=>({data:k=>el.data[k]});
 // v14test29: dataset directly, openEffectEditor sibling included
 const ui={notifications:{warn(){},error(){}}}; const openEffectEditor=async()=>{};
 const onEffect=eval('('+seg(listeners,'export async function onEffectControl','\nexport function _adjustPropertyBySpan')
  .replace('export async function onEffectControl','async function onEffectControl')+')');
 let calls=[]; const doc={disable:v=>calls.push(v)};
 const event=(dataset,checked)=>({stopPropagation(){},preventDefault(){},currentTarget:{dataset,checked,closest:()=>null}});
 await onEffect.call({object:{effects:new Map([['m1',doc]])}},event({effectId:'m1',type:'disable'},false));
 await onEffect.call({object:{effects:new Map([['m1',doc]])}},event({effectId:'m1',type:'disable'},true));
 assert.deepEqual(calls,[true,false]);
 uuidDoc={parent:{},disable:v=>calls.push(['uuid',v])};
 await onEffect.call({object:{effects:new Map()}},event({effectUuid:'Actor.a.ActiveEffect.m2',type:'disable'},false));
 assert.deepEqual(calls.at(-1),['uuid',true]);
 await onEffect.call({object:{effects:new Map()}},event({effectId:'gone',type:'disable'},false)); // no throw
 // Actual shield derivation: rating is derived, Current is not auto-filled
 const shields=src('./swse/module/actor/data/templates/shields.mjs');
 assert.match(shields,/override: new fields\.NumberField/);
 // v14test70 (T12): shieldRating is now read WITHOUT reduce (per-source
 // totals, strongest single source counts), so the stub returns one
 // attribute for it; reduced calls keep returning the plain number.
 const getInheritableAttribute=({entity,attributeKey,reduce})=>reduce?(entity._attrs[attributeKey]??0):[{value:entity._attrs[attributeKey]??0,source:'fixture'}];
 const prepare=eval('('+seg(shields,'    _prepareShieldsDerivedData() {','\n}\n')
  .replace('_prepareShieldsDerivedData()','function()')+')');
 const sys=(rating=5,value=0,override=null,overrides={})=>({shields:{value,max:null,override},overrides,
  parent:{effects:[],_attrs:{shieldRating:rating,advancedShieldRating:0,shieldFailureChance:0}}});
 let sh=sys(); prepare.call(sh); assert.equal(sh.shields.max,5); assert.equal(sh.shields.value,0);
 sh=sys(0); prepare.call(sh); assert.equal(sh.shields.max,0);
 sh=sys(5,0,15); prepare.call(sh); assert.equal(sh.shields.max,15); // sheet path
 sh=sys(5,5,0); prepare.call(sh); assert.equal(sh.shields.max,0); assert.equal(sh.shields.value,0);
 sh=sys(5,0,15,{shields:20}); prepare.call(sh); assert.equal(sh.shields.max,20); // legacy path
 assert.match(src('./swse/module/actor/health.mjs'),/actor\.system\.overrides\?\.shields \?\? shields\.override/);
}


// v14test24: stored-size fallback, damage-type label, native v14 mods
{
 const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
 const constants=await import('./swse/module/common/constants.mjs');
 const {sizeArray,SCALABLE_CHANGES,characterActorTypes}=constants;
 // Actual getResolvedSize with stubbed change collection
 const ah=src('./swse/module/attribute-helper.mjs');
 class SWSEItem {} class UnarmedAttack {}
 const getInheritableAttribute=({entity})=>entity._sizeValues??[];
 const toNumber=v=>Number(v)||0;
 const getResolvedSize=eval('('+seg(ah,'export function getResolvedSize','\n/**\n * This provides filters')
  .replace('export function getResolvedSize','function getResolvedSize')+')');
 const sized=(size,vals=[])=>({system:{size},_sizeValues:vals});
 assert.equal(sizeArray[getResolvedSize(sized('Medium'))],'Medium'); // fresh actor, was Fine
 assert.equal(SCALABLE_CHANGES.unarmedDamageScalable['1d4'][sizeArray[getResolvedSize(sized('Medium'))]][0].value,'1d4');
 assert.equal(SCALABLE_CHANGES.unarmedDamageScalable['1d4'].Fine[0].value,'1'); // live deterministic 1
 assert.equal(sizeArray[getResolvedSize(sized('Medium',[{key:'size',value:'Large'}]))],'Large'); // trait wins
 assert.equal(sizeArray[getResolvedSize(sized('Large',[{key:'size',value:'Small'}]))],'Small');
 assert.equal(sizeArray[getResolvedSize(sized('Medium',[{key:'sizeBonus',value:'1'}]))],'Large'); // bonus on stored base
 assert.equal(sizeArray[getResolvedSize(sized('Medium',[{key:'size',value:'Large'},{key:'sizeBonus',value:'1'}]))],'Huge');
 assert.equal(getResolvedSize(sized(undefined)),0); // no stored size: old behaviour
 assert.equal(getResolvedSize(sized('Bogus')),0);
 assert.match(src('./swse/module/actor/data/templates/traits.mjs'),/initial: "Medium"/);
 // Damage type was passed to roll.hbs and never rendered
 const rollHbs=src('./swse/templates/roll/roll.hbs');
 assert.match(rollHbs,/\{\{#if damageType\}\} \{\{damageType\}\}\{\{\/if\}\}/);
 assert.match(src('./swse/templates/actor/parts/attack/attack-chat-card-individual-attack.hbs'),/damageType=attack\.damageType/);
 assert.match(src('./swse/module/actor/unarmed-attack.mjs'),/"damageType", "value": "Bludgeoning"/);
 // No damage path creates a d20: D20() is attack-roll only
 const atk24=src('./swse/module/actor/attack/attack.mjs');
 assert.equal((atk24.match(/D20\(\)/g)||[]).length,1);
 assert.ok(atk24.indexOf('D20()')<atk24.indexOf('get damageRoll()'));

 // Actual reducers: core-entered numeric values must not throw
 const util24=src('./swse/module/common/util.mjs');
 const reducerCode=[
  seg(util24,'export function unique','\nexport function notEmpty'),
  seg(util24,'export function toBoolean','\nexport function resolveAttackRange'),
  seg(util24,'export function resolveExpression(expression, actor) {','\nexport function getVariableFromActorData'),
  seg(util24,'export function changeTypeOf','\nexport function getEntityFromCompendiums')
 ].join('\n').replaceAll('export function','function');
 const {reduceArray}=eval('(()=>{'+reducerCode+';return {reduceArray};})()');
 const modA=[{key:'upgradePointCost',type:'add',value:1,phase:'initial',priority:20,sourceString:'Mod A'},
             {key:'toHitModifier',type:'add',value:1,phase:'initial',priority:20,sourceString:'Mod A'}];
 const modB=[{key:'upgradePointCost',type:'add',value:2,phase:'initial',priority:20,sourceString:'Mod B'}];
 assert.deepEqual(reduceArray('VALUES_WITH_MODIFIERS',[modA[1]]),[{value:'1',modifiers:[],source:'Mod A'}]);
 assert.deepEqual(reduceArray('VALUES_WITH_MODIFIERS',[{...modA[1],value:'1'}]),[{value:'1',modifiers:[],source:'Mod A'}]);
 assert.equal(reduceArray('VALUES_WITH_MODIFIERS',[{key:'toHitModifier',value:'2|prerequisite:range:Melee',sourceString:'X'}])[0].modifiers.length,1); // syntax preserved
 assert.equal(reduceArray('VALUES_WITH_MODIFIERS',[{key:'bonusDamage',value:3,sourceString:'Y'}])[0].value,'3');
 assert.deepEqual(reduceArray('VALUES_TO_LOWERCASE',[{value:1},{value:'ABC'},{value:null}]),['1','abc','']);
 assert.equal(reduceArray('SUM',structuredClone([modA[0],modB[0]])),3); // baseline 1 -> -2 points
 assert.equal(reduceArray('SUM',[{key:'upgradePointCost',type:'add',value:'1',priority:20},{key:'upgradePointCost',type:'add',value:'2',priority:null}]),3);

 // Actual effect changes reader + transfer getter, native system-only
 const ae24=src('./swse/module/active-effect/active-effect.mjs');
 const swseEffectChanges=eval('('+seg(ae24,'export function swseEffectChanges','\n// v14test26: plain copies')
  .replace('export function swseEffectChanges','function swseEffectChanges')+')');
 const transfer=eval('('+seg(ae24,'    get transfer(){','\n    set transfer').replace('get transfer()','function()')+')');
 assert.equal(transfer.call({system:{changes:modA}}),false); // undefined top-level, was throw
 assert.equal(transfer.call({system:{changes:[{key:'transfer',value:'true'}]}}),true);
 assert.equal(transfer.call({system:{changes:[{key:'transfer',value:true}]}}),true); // JSON-deserialized
 assert.equal(transfer.call({changes:[],system:{changes:[{key:'transfer',value:'true'}]}}),true);
 assert.equal(transfer.call({changes:[{key:'transfer',value:'true'}]}),true); // legacy
 assert.equal(transfer.call({}),false); assert.deepEqual(swseEffectChanges(null),[]);
 assert.deepEqual(swseEffectChanges({system:{changes:modB}}),modB);
 assert.deepEqual(swseEffectChanges({_source:{system:{changes:modB}}}),modB);

 // Actual plainChangeCopy / appendSourceMeta: back-reference stripped
 const plainChangeCopy=eval('('+seg(ah,'export function plainChangeCopy','\n/**\n * appends source meta')
  .replace('export function plainChangeCopy','function plainChangeCopy')+')');
 const appendSourceMeta=eval('('+seg(ah,'export function appendSourceMeta','\n/**\n *  get changes from items')
  .replace('export function appendSourceMeta','function appendSourceMeta')+')');
 const circular={key:'toHitModifier',type:'add',value:1,phase:'initial',priority:20,prerequisite:{x:1}};
 circular.effect={name:'Mod A',system:{changes:[circular]}}; // truly circular
 const copied=appendSourceMeta(circular,'id1','Mod A','Mod A');
 assert.equal('effect' in copied,false); assert.equal(copied.value,1); assert.equal(copied.priority,20);
 assert.deepEqual(copied.prerequisite,{x:1}); assert.equal(copied.sourceString,'Mod A');
 assert.equal(circular.effect.name,'Mod A'); // original not mutated
 assert.deepEqual(plainChangeCopy([circular,modB[0]]).map(c=>c.key),['toHitModifier','upgradePointCost']);
 assert.match(ah,/return reduceArray\(data\.reduce, plainChangeCopy\(values\), data\.entity\);/);
}


// v14test25: character schema had no size at all; actual generated path
{
 const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
 const C=await import('./swse/module/common/constants.mjs');
 const {sizeArray,characterActorTypes,ITEM_ONLY_ATTRIBUTES,SCALABLE_CHANGE_KEYS,
  SCALABLE_CHANGES,UNINHERITABLE_AMMO_CHANGES,WEAPON_INCLUSION_LIST}=C;
 const util=src('./swse/module/common/util.mjs');
 const reducerCode=[
  seg(util,'export function unique','\nexport function notEmpty'),
  seg(util,'export function toBoolean','\nexport function resolveAttackRange'),
  seg(util,'export function resolveValueArray','\nexport function getVariableFromActorData'),
  seg(util,'export function changeTypeOf','\nexport function getEntityFromCompendiums')
 ].join('\n').replaceAll('export function','function');
 const {reduceArray,toNumber}=eval('(()=>{'+reducerCode+';return {reduceArray,toNumber};})()');
 class SWSEItem {} class SWSEActor {} class SWSEActiveEffect {}
 const inheritableItems=e=>e._items??[];
 const meetsPrerequisites=()=>({doesFail:false});
 const ah=src('./swse/module/attribute-helper.mjs');
 const ahBody=ah.slice(ah.indexOf('export function plainChangeCopy')).replaceAll('export function','function');
 const unarmed=src('./swse/module/actor/unarmed-attack.mjs')
  .replace(/^import.*$/m,'').replace('export class','class');
 // Whole actual attribute helper + actual generated UnarmedAttack; only
 // document classes, item collection and prerequisites are stubbed.
 const H=eval('(()=>{'+unarmed+'\n'+ahBody+
  ';return {getResolvedSize,getInheritableAttribute,UnarmedAttack};})()');
 const mk=(type='character',system={},items=[])=>Object.assign(new SWSEActor(),
  {type,system,_items:items,effects:[],id:type+'1',name:type});
 const trait=(name,changes)=>({_id:name,name,type:'trait',changes,system:{}});
 const sizeOf=a=>sizeArray[H.getResolvedSize(a)];
 const die=a=>H.getInheritableAttribute({entity:new H.UnarmedAttack(a),
  attributeKey:['unarmedDamage','unarmedDamageDie'],reduce:'MAX'});
 // Live test24 fresh character: no system.size key, Traits empty
 let fresh=mk('character',{});
 assert.equal('size' in fresh.system,false);
 assert.equal(sizeOf(fresh),'Medium'); assert.equal(die(fresh),'1d4');
 assert.deepEqual(new H.UnarmedAttack(fresh).changes.map(c=>[c.key,c.value]),
  [['damageType','Bludgeoning'],['unarmedDamageScalable','1d4']]);
 for(const bad of ['', '   ', null, undefined, 'Bogus', 4, {}])
  assert.equal(sizeOf(mk('character',{size:bad})),'Medium',String(bad));
 assert.equal(sizeOf(mk('character',{size:' medium '})),'Medium');
 assert.equal(sizeOf(mk('character',{size:'LARGE'})),'Large');
 assert.equal(die(mk('character',{size:'Large'})),'1d6');
 assert.equal(sizeOf(mk('npc',{})),'Medium'); // legacy type
 // Absolute traits/changes win, including Fine at index 0
 assert.equal(die(mk('character',{size:'Medium'},[trait('Small',[{key:'size',value:'Small'}])])),'1d3');
 assert.equal(die(mk('character',{size:'Medium'},[trait('Fine',[{key:'size',value:'Fine'}])])),'1');
 assert.equal(sizeOf(mk('character',{},[trait('T',[{key:'sizeIndex',value:5}])])),'Large');
 assert.equal(sizeOf(mk('character',{},[trait('T',[{key:'sizeIndex',value:'5'}])])),'Large');
 assert.equal(sizeOf(mk('character',{},[trait('T',[{key:'size',value:5}])])),'Large'); // numeric, was startsWith throw
 assert.equal(sizeOf(mk('character',{},[trait('T',[{key:'size',value:'+1'}])])),'Large');
 assert.equal(sizeOf(mk('character',{},[trait('T',[{key:'sizeBonus',value:1}])])),'Large');
 assert.equal(sizeOf(mk('character',{},[trait('T',[{key:'sizeBonus',value:'-1'}])])),'Small');
 assert.equal(sizeOf(mk('character',{size:'Medium'},
  [trait('Large',[{key:'size',value:'Large'},{key:'sizeBonus',value:'1'}])])),'Huge');
 // Blank/bogus/out-of-range changes cannot poison the index with NaN
 assert.equal(sizeOf(mk('character',{},[trait('T',[
  {key:'size',value:''},{key:'size',value:'Bogus'},{key:'sizeIndex',value:''},
  {key:'sizeIndex',value:99},{key:'sizeIndex',value:-3},{key:'sizeBonus',value:'x'}])])),'Medium');
 // Droid is a character: chassis/species size trait still wins
 const droid=items=>mk('character',{},[trait('Droid',[{key:'isDroid',value:'true'}]),...items]);
 assert.equal(sizeOf(droid([])),'Medium');
 assert.equal(sizeOf(droid([trait('Large',[{key:'size',value:'Large'}])])),'Large');
 // Non-characters unchanged: stored vehicle size, else old index 0
 assert.equal(sizeOf(mk('vehicle',{size:'Medium'})),'Medium');
 assert.equal(sizeOf(mk('vehicle',{size:'Colossal'})),'Colossal');
 assert.equal(H.getResolvedSize(mk('vehicle',{})),0);
 assert.equal(H.getResolvedSize(mk('vehicle',{size:''})),0);
 assert.equal(sizeOf(mk('vehicle',{},[trait('Large',[{key:'size',value:'Large'}])])),'Large');
 assert.equal(H.getResolvedSize(mk('computer',{})),0);
 assert.equal(H.getResolvedSize({type:'weapon',system:{},name:'W'}),0);
 // Schema: character field declared now, npc/vehicle field retained
 const traits=src('./swse/module/actor/data/templates/traits.mjs');
 const charFields=seg(traits,'    static get character() {','\n    //Data common for all non-player');
 assert.match(charFields,/size: new fields\.StringField\(\{\s+initial: "Medium",\s+blank: false,/);
 assert.equal((traits.match(/initial: "Medium"/g)||[]).length,2);
 assert.match(src('./swse/module/actor/data/vehicledata.mjs'),/\.\.\.TraitsFields\.npc/);
 assert.match(src('./swse/module/actor/data/characterdata.mjs'),/\.\.\.TraitsFields\.character/);
 // Semaphore: no such code or token create/draw hook in the system;
 // token document only touches health/shields bars. No monkeypatch.
 const walk=d=>fs.readdirSync(new URL(d,import.meta.url),{withFileTypes:true})
  .flatMap(e=>e.isDirectory()?walk(d+e.name+'/'):[d+e.name]);
 const code=walk('./swse/module/').filter(f=>/\.(mjs|js)$/.test(f)).map(f=>src(f)).join('\n');
 assert.doesNotMatch(code,/semaphore/i);
 assert.doesNotMatch(code,/Hooks\.(?:on|once)\(\s*["'](?:preCreateToken|createToken|drawToken|refreshToken)/);
 assert.match(src('./swse/module/token/token-document.mjs'),/getBarAttribute/);
}

// v14test26: effect writers, token candidate, size clamp, share guards
{
 const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
 const ae=src('./swse/module/active-effect/active-effect.mjs');
 const {migrateChangeTypes}=await import('./swse/module/common/change-types.mjs');
 const helpers=seg(ae,'export function swseEffectChanges','\n/**\n * Extend the base ActiveEffect')
  .replaceAll('export function','function');
 const {swseEffectChanges,swsePlainChangeCopies,swsePlainEffectChanges}=
  eval('(()=>{'+helpers+';return {swseEffectChanges,swsePlainChangeCopies,swsePlainEffectChanges};})()');
 const setPayload=eval('('+seg(ae,'    async setPayload(pattern, payload) {','\n    get target()')
  .replace('async setPayload(pattern, payload)','async function(pattern, payload)')+')');
 const fx=(o={})=>{const e={writes:[],async safeUpdate(d){e.writes.push(d);return true;},...o};return e;};
 // system-only: key+value substituted, system.changes only, extras kept
 let e=fx({system:{changes:[{key:'bonus#payload#',type:'add',value:'#payload#',phase:'initial',priority:20,prerequisite:{x:1}}]}});
 await setPayload.call(e,'#payload#','7');
 assert.deepEqual(Object.keys(e.writes[0]),['system.changes']);
 assert.deepEqual(e.writes[0]['system.changes'],
  [{key:'bonus7',type:'add',value:'7',phase:'initial',priority:20,prerequisite:{x:1}}]);
 assert.equal(e.system.changes[0].value,'7'); // in-memory too
 // empty top-level does not shadow populated system
 e=fx({changes:[],system:{changes:[{key:'k',type:'add',value:'#p#'}]}});
 await setPayload.call(e,'#p#','3'); assert.equal(e.writes[0]['system.changes'][0].value,'3');
 // legacy mode 5: copy gains override, original not migrated, 0 counts
 e=fx({changes:[{key:'k#p#',mode:5,value:0}]});
 await setPayload.call(e,'#p#','X');
 assert.equal(e.writes[0]['system.changes'][0].type,'override');
 assert.equal(e.writes[0]['system.changes'][0].key,'kX');
 assert.equal(e.writes[0]['system.changes'][0].value,'0');
 assert.equal('type' in e.changes[0],false);
 // missing/empty: no write at all
 for(const o of [{},{changes:[]},{system:{changes:[]}},{changes:[],system:{}}]){
  e=fx(o); await setPayload.call(e,'#p#','1'); assert.deepEqual(e.writes,[]);}
 // circular back-reference, missing key, null/undefined/array/false
 const circ={key:'a#p#',type:'add',value:null}; circ.effect={system:{changes:[circ]}};
 e=fx({system:{changes:[circ,{value:'#p#'},{key:'b'},{key:'c',value:['#p#',2]},{key:'d',value:false}]}});
 await setPayload.call(e,'#p#','9');
 const w=e.writes[0]['system.changes'];
 assert.equal(w[0].key,'a9'); assert.equal(w[0].value,null); assert.equal('effect' in w[0],false);
 assert.equal(w[1].value,'9'); assert.equal('value' in w[2],false);
 assert.deepEqual(w[3].value,['9','2']); assert.equal(w[4].value,'false');
 // pack/clone: mutated in memory, never written
 e=fx({pack:'swse.x',system:{changes:[{key:'k',value:'#p#'}]}});
 await setPayload.call(e,'#p#','5');
 assert.equal(e.system.changes[0].value,'5'); assert.deepEqual(e.writes,[]);
 assert.deepEqual(swsePlainEffectChanges(null),[]);
 assert.deepEqual(swsePlainChangeCopies([{key:'k',mode:2,value:'1',phase:'f',priority:3,extra:1}]),
  [{key:'k',mode:2,value:'1',phase:'f',priority:3,extra:1,type:'add'}]);

 // Actual level HP edit: Soldier-like native level keeps provides+BAB
 const sheet26=src('./swse/module/actor/actor-sheet.mjs');
 globalThis.game={user:{name:'GM'},settings:{get:()=>false}};
 const toChat=()=>{throw new Error('notifications off');};
 const updateLevel=eval('('+seg(sheet26,'    async updateItemEffectAttribute','\n    _onToChat(event) {')
  .replace(/async updateItemEffectAttribute\([^)]*\)/,'async function(value,itemId,level,attributeKey,context=undefined)')+')');
 const soldier=()=>({system:{changes:[
   {key:'provides',type:'add',value:'Soldier Bonus Feats:1'},
   {key:'baseAttackBonus',type:'add',value:'1',phase:'initial',priority:20}]},
  writes:[],async safeUpdate(d){await Promise.resolve();this.writes.push(d);
   this.system.changes=d['system.changes'];return true;}});
 let lvl=soldier(), order=[];
 const origUpdate=lvl.safeUpdate.bind(lvl);
 lvl.safeUpdate=async d=>{const r=await origUpdate(d);order.push('write');return r;};
 const sheetMock={document:{items:new Map([['c1',{level:n=>n===1?lvl:undefined}]])},
  object:{},_render(){order.push('render');}};
 await updateLevel.call(sheetMock,7,'c1',1,'rolledHp','health');
 assert.deepEqual(order,['write','render']); // awaited before render
 assert.deepEqual(Object.keys(lvl.writes[0]),['system.changes']);
 assert.deepEqual(lvl.system.changes.map(c=>[c.key,c.value]),
  [['provides','Soldier Bonus Feats:1'],['baseAttackBonus','1'],['rolledHp','7']]);
 assert.equal(lvl.system.changes[2].type,'add'); assert.equal(lvl.system.changes[1].priority,20);
 await updateLevel.call(sheetMock,'8','c1',1,'rolledHp','health'); // re-edit, no dup
 assert.equal(lvl.system.changes.filter(c=>c.key==='rolledHp').length,1);
 assert.equal(lvl.system.changes.find(c=>c.key==='rolledHp').value,'8');
 assert.equal(lvl.system.changes.length,3);
 await updateLevel.call(sheetMock,1,'gone',1,'rolledHp'); // missing class
 await updateLevel.call(sheetMock,1,'c1',9,'rolledHp'); // missing level
 assert.equal(lvl.writes.length,2);
 // Existing change fields preserved
 lvl.system.changes[2].priority=20; lvl.system.changes[2].extra='x';
 await updateLevel.call(sheetMock,10,'c1',1,'rolledHp');
 assert.deepEqual(lvl.system.changes[2],{key:'rolledHp',type:'add',value:'10',priority:20,extra:'x'});

 // Creation/copy sites + defaults + status img (changes shape untouched)
 const item26=src('./swse/module/item/item.mjs');
 assert.equal((item26.match(/activeEffect\.system = \{changes: swsePlainChangeCopies\(changes\)\};/g)||[]).length,3);
 assert.equal((item26.match(/activeEffect\.system = \{changes: swsePlainEffectChanges\(effect\)\};/g)||[]).length,2);
 assert.doesNotMatch(item26,/activeEffect\.changes/);
 const defaults=await import('./swse/module/common/classDefaults.mjs');
 for(const d of [defaults.DEFAULT_MODIFICATION_EFFECT,defaults.DEFAULT_MODE_EFFECT,defaults.DEFAULT_LEVEL_EFFECT]){
  assert.deepEqual(d.system.changes,[]); assert.equal('changes' in d,false); assert.ok(d.img);}
 const {initializeStatusEffects}=await import('./swse/module/common/config.mjs');
 const cfg={statusEffects:{}}; initializeStatusEffects(cfg);
 assert.ok(Object.values(cfg.statusEffects).every(s=>s.img&&!('icon' in s)));
 assert.deepEqual(cfg.statusEffects['condition-1'].changes,[{key:'condition',value:'-1'}]); // legacy shape kept
 assert.match(actor,/if \(!createData\.img && createData\.icon\)/); // activation fallback stays
 // Actual condition/gravity getters, native system-only
 const getGravity=eval('('+seg(actor,'    get gravity(){','\n    set gravity').replace('get gravity()','function()')+')');
 const getCondition26=eval('('+seg(actor,'    get condition() {','\n    set condition').replace('get condition()','function()')+')');
 assert.equal(getGravity.call({effects:[{statuses:new Set(['gravityLow']),system:{changes:[{key:'gravity',value:'Low'}]}}]}),'Low');
 assert.equal(getGravity.call({effects:[]}),'Normal');
 assert.equal(getCondition26.call({effects:[{statuses:new Set(['condition--2']),changes:[],system:{changes:[{key:'condition',value:'-2'}]}}]}),'-2');

 // Token candidate: actual _preCreate (super stubbed out) + link guard
 const pre=eval('('+seg(actor,'    async _preCreate(data, options, user) {','\n    async _onCreate(item')
  .replace('async _preCreate(data, options, user)','async function(data, options, user)')
  .replace(/await super\._preCreate\([^;]*;/,'')+')');
 const created=async(data,extra={})=>{const o={type:data.type,system:data.system??{},src:null,
   updateSource(d){o.src=d;},...extra}; await pre.call(o,data,{},{}); return o.src;};
 assert.deepEqual(await created({type:'character'}),{prototypeToken:{actorLink:true}});
 assert.deepEqual(await created({type:'vehicle'}),{prototypeToken:{actorLink:true}});
 assert.deepEqual(await created({type:'character',system:{settings:{isNPC:true}}}),{prototypeToken:{actorLink:false}});
 assert.equal(await created({type:'character',prototypeToken:{actorLink:false}}),null); // explicit kept
 assert.equal(await created({type:'computer'}),null);
 assert.equal(await created({type:'npc'}),null); // legacy conversion path unchanged
 assert.doesNotMatch(actor,/"token\.actorLink"/);
 assert.match(actor,/this\.id && !this\.isToken && !this\.pack/);
 globalThis.game={user:{id:'u'}};
 const setLink=eval('('+seg(actor,'    async setActorLinkOnActorAndTokens','\n    get additionalStatusEffectChoices')
  .replace('async setActorLinkOnActorAndTokens(documents, val)','async function(documents, val)')+')');
 let tokenWrites=0, protoWrites=0, release;
 const gate=new Promise(r=>release=r);
 const tok=(actorLink,slow=false)=>({actorLink,async update(d){tokenWrites++;if(slow)await gate;this.actorLink=d.actorLink;}});
 const linkActor={prototypeToken:{actorLink:false},canUserModify:()=>true,
  async safeUpdate(d){protoWrites++;this.prototypeToken.actorLink=d['prototypeToken.actorLink'];}};
 const t1=tok(false,true), t2=tok(true);
 const first=setLink.call(linkActor,[t1,t2],true);
 await setLink.call(linkActor,[t1,t2],true); // in flight: no duplicate
 assert.equal(tokenWrites,1); release(); await first;
 assert.equal(tokenWrites,1); // already-linked token skipped
 assert.equal(protoWrites,1); assert.equal(linkActor.prototypeToken.actorLink,true);
 await setLink.call(linkActor,[t1,t2],true); // equality: nothing to write
 assert.equal(tokenWrites,1); assert.equal(protoWrites,1);

 // Computer bars: actual resolveShield + token document + HUD
 // v14test70 (T12): as above, shieldRating is read unreduced now.
 const getInheritableAttribute=({entity,attributeKey,reduce})=>reduce?(entity._attrs?.[attributeKey]??0):[{value:entity._attrs?.[attributeKey]??0,source:'fixture'}];
 const resolveShield=eval('('+seg(src('./swse/module/actor/health.mjs'),
  'export function resolveShield(actor) {','\n/**\n *\n * @param actor')
  .replace('export function resolveShield','function resolveShield')+')');
 assert.deepEqual(resolveShield({type:'computer',system:{}}),{max:0,value:0,active:false,failureChance:0});
 assert.deepEqual(resolveShield(null),{max:0,value:0,active:false,failureChance:0});
 assert.equal(resolveShield({system:{shields:{value:5,override:null}},effects:[],
  _attrs:{shieldRating:5}}).max,5);
 globalThis.TokenDocument=class{getBarAttribute(b){return {bar:b,attribute:this[b]?.attribute};}};
 const {SWSETokenDocument}=await import('./swse/module/token/token-document.mjs');
 const td=Object.assign(new SWSETokenDocument(),
  {bar1:{attribute:'health'},bar2:{attribute:'shields'},actor:{system:{},get health(){},get shields(){}}});
 assert.equal(td.getBarAttribute('bar1'),null); assert.equal(td.getBarAttribute('bar2'),null);
 td.actor={system:{health:{value:3,max:9},shields:{value:0,max:5}}};
 assert.equal(td.getBarAttribute('bar1').attribute,'health');
 assert.equal(td.getBarAttribute('bar2').attribute,'shields');
 td.actor=null; assert.equal(td.getBarAttribute('bar1'),null);
 globalThis.foundry={applications:{hud:{TokenHUD:class{_getStatusEffectChoices(){return {core:{id:'core'}};}}}}};
 // HUD module imports the actor; execute its actual method instead
 const hudSrc=src('./swse/module/token/token-hud.mjs');
 const hud=eval('(class extends foundry.applications.hud.TokenHUD {'+
  seg(hudSrc,'    _getStatusEffectChoices() {','\n}')+'})');
 const h=new hud(); h.actor=null;
 assert.deepEqual(Object.keys(h._getStatusEffectChoices()),['core']);
 h.actor={additionalStatusEffectChoices:[{id:'x'}]};
 assert.deepEqual(Object.keys(h._getStatusEffectChoices()),['core','x']);

 // Size clamp: actual resolver, absolute/trait behaviour preserved
 const C=await import('./swse/module/common/constants.mjs');
 const {sizeArray,characterActorTypes}=C;
 const ah=src('./swse/module/attribute-helper.mjs');
 class SWSEItem {} class UnarmedAttack {}
 const getInheritableAttributeSize=({entity})=>entity._sizeValues??[];
 const toNumber=v=>Number(v)||0;
 const getResolvedSize=eval('(()=>{const getInheritableAttribute=getInheritableAttributeSize;return ('+
  seg(ah,'export function getResolvedSize','\n/**\n * This provides filters')
  .replace('export function getResolvedSize','function getResolvedSize')+');})()');
 const sized=(vals=[],system={size:'Medium'},type='character')=>({type,system,_sizeValues:vals});
 assert.equal(sizeArray[getResolvedSize(sized([{key:'sizeBonus',value:'99'}]))],sizeArray.at(-1)); // Colossal (Station), table end
 assert.equal(sizeArray[getResolvedSize(sized([{key:'sizeBonus',value:'-99'}]))],'Fine');
 assert.equal(sizeArray[getResolvedSize(sized([{key:'size',value:'Colossal (Station)'},{key:'sizeBonus',value:'1'}]))],sizeArray.at(-1));
 assert.equal(sizeArray[getResolvedSize(sized([{key:'size',value:'Fine'},{key:'sizeBonus',value:'-1'}]))],'Fine');
 assert.equal(sizeArray[getResolvedSize(sized([{key:'size',value:'Large'}]))],'Large');
 assert.equal(sizeArray[getResolvedSize(sized([]))],'Medium');
 assert.equal(getResolvedSize(sized([],{},'vehicle')),0);

 // Actual toChat with no actor; world-item and vehicle share
 const util26=src('./swse/module/common/util.mjs');
 let speakers=[], createdMsgs=[];
 globalThis.CONST={CHAT_MESSAGE_STYLES:{IC:2,OOC:1}};
 globalThis.CONFIG={sounds:{dice:'dice'},statusEffects:{}};
 globalThis.ChatMessage={getSpeaker:o=>{speakers.push(o);return {actor:o.actor?.id};}};
 globalThis.getDocumentClass=()=>class Msg{constructor(d){Object.assign(this,d);}
  static create(m){createdMsgs.push(m);return m;}};
 globalThis.game={user:{id:'u1'},settings:{get:()=>undefined}};
 const getChatType=c=>c.inCharacter?2:1;
 const toChat26=eval('('+seg(util26,'export function toChat(','\nfunction performAttack')
  .replace('export function toChat','function')+')');
 assert.equal(toChat26('world item desc',undefined,'Blaster').content,'world item desc');
 assert.deepEqual(speakers[0],{}); // no this.object, no actor
 toChat26('x',{id:'a1'}); assert.equal(speakers[1].actor.id,'a1');
 // Item-sheet share: missing compendium no-ops, world item shares
 const itemSheet=src('./swse/module/item/item-sheet.mjs');
 let chats=[];
 const itemToChat=eval('(()=>{const toChat=(c,a,n)=>chats.push([c,a,n]);return ('+
  seg(itemSheet,'    _onToChat(event) {','\n\n\n    /** @override */')
  .replace('_onToChat(event)','function(event)')+');})()');
 globalThis.game={packs:[],items:new Map([['i1',{name:'Blaster',system:{description:'pew'}}]]),
  actors:new Map()};
 const ev26=d=>({preventDefault(){},currentTarget:{dataset:d}});
 itemToChat.call({object:{parent:undefined}},ev26({actionItem:'i1',actionCompendium:'gone.pack'}));
 assert.deepEqual(chats,[]); // undefined compendium, no throw
 itemToChat.call({object:{parent:undefined}},ev26({actionItem:'i1'}));
 assert.deepEqual(chats,[['pew',undefined,'Blaster']]);
 itemToChat.call({object:{}},ev26({actionItem:'gone'})); assert.equal(chats.length,1);
 // Vehicle defenses share: no threshold invented, bonuses optional
 const defenseToTableRow=eval('('+seg(sheet26,'    defenseToTableRow(value) {','\n}\n')
  .replace('defenseToTableRow(value)','function(value)')+')');
 chats=[];
 const actorToChat=eval('(()=>{const toChat=(c,a)=>chats.push(c);return ('+
  seg(sheet26,'    _onToChat(event) {','\n    _onCreateNewItem(event) {')
  .replace('_onToChat(event)','function(event)')+');})()');
 const shareEv={preventDefault(){},stopPropagation(){},currentTarget:{dataset:{actionType:'defense'}}};
 actorToChat.call({actor:{system:{defense:{reflex:{name:'Reflex',total:12},dr:5,none:null}}},
  object:{},defenseToTableRow},shareEv);
 assert.match(chats[0],/Reflex/); assert.doesNotMatch(chats[0],/Damage Threshold|undefined/);
 actorToChat.call({actor:{system:{defense:{reflex:{name:'Reflex',total:15},
  damageThreshold:{total:14},damageReduction:2,situationalBonuses:['<li>cover</li>']}}},
  object:{},defenseToTableRow},shareEv);
 assert.match(chats[1],/Damage Threshold<\/th><td>14/); assert.match(chats[1],/cover/);
 actorToChat.call({actor:{system:{}},object:{},defenseToTableRow},shareEv); // no defense at all

 // Crew drop: actual handler, async uuid, missing/speciesless guards
 const vehicleActorTypes=['vehicle'];
 const characterActorTypesCrew=['character'];
 let dropped=null, container={};
 const getParentByHTMLClass=()=>container;
 globalThis.$=()=>({data:k=>k==='position'?container.position:0});
 const dropActor=eval('(()=>{const characterActorTypes=characterActorTypesCrew;return ('+
  seg(sheet26,'    async _onDropActor(event, data) {','\n    async _onDropItem')
  .replace('async _onDropActor(event, data)','async function(event, data)')+');})()');
 const crewSheet={actor:{isOwner:true,type:'vehicle'},
  object:{async addActorLink(a,p,s){dropped=[a,p,s];}},
  onlyAllowsAstromechsDialog(){dropped='dialog';}};
 const dropEv={preventDefault(){},stopPropagation(){}};
 globalThis.fromUuid=async()=>null;
 await dropActor.call(crewSheet,dropEv,{uuid:'gone'}); assert.equal(dropped,null);
 container={position:'Pilot'};
 globalThis.fromUuid=async()=>({type:'character',name:'Pilot'}); // no species
 await dropActor.call(crewSheet,dropEv,{uuid:'a'}); assert.equal(dropped[1],'Pilot');
 container={position:'Astromech Droid'}; dropped=null;
 await dropActor.call(crewSheet,dropEv,{uuid:'a'}); assert.equal(dropped,'dialog'); // speciesless, no throw
 globalThis.fromUuid=async()=>({type:'character',species:{name:'Astromech Droid'}});
 await dropActor.call(crewSheet,dropEv,{uuid:'a'}); assert.equal(dropped[1],'Astromech Droid');

 // Choice actor-less guard only; flagged ordering untouched
 const choice=src('./swse/module/choice/choice.mjs');
 assert.match(choice,/if\(actor\?\.suppressDialog \|\| context\.suppressDialog\)/);
 assert.doesNotMatch(choice,/[^?]\bactor\.suppressDialog/);
 // Prepare writes deliberately not removed in this bundle
 assert.match(actor,/autoSizeToken/); assert.match(actor,/allowSheetLighting/);
 assert.doesNotMatch(actor,/semaphore/i);
}
await import('./lane-a-test.mjs');
await import('./lane-b-test.mjs');
await import('./lane-c-test.mjs');
await import('./lane-d-test.mjs');
await import('./lane-e-test.mjs');
await import('./lane-f-test.mjs');
await import('./lane-g-test.mjs');
await import('./lane-h-test.mjs');
await import('./lane-i-test.mjs');
await import('./lane-j-test.mjs');
await import('./lane-k-test.mjs');
await import('./lane-l-test.mjs');
await import('./lane-m-test.mjs');
await import('./lane-n-test.mjs');
await import('./lane-o-test.mjs');
await import('./lane-p-test.mjs');
await import('./lane-q-test.mjs');
await import('./lane-r-test.mjs');
await import('./lane-s-test.mjs');
await import('./lane-t-test.mjs');
await import('./lane-u-test.mjs');
await import('./lane-v-test.mjs');
await import('./lane-w-test.mjs');
await import('./lane-x-test.mjs');
await import('./lane-y-test.mjs');
await import('./lane-z-test.mjs');
await import('./lane-aa-test.mjs');
await import('./lane-ab-test.mjs');
await import('./lane-ac-test.mjs');
await import('./lane-ad-test.mjs');
await import('./lane-ae-test.mjs');
await import('./lane-af-test.mjs');
await import('./lane-ag-test.mjs');
await import('./lane-ah-test.mjs');
await import('./lane-ai-test.mjs');
await import('./lane-aj-test.mjs');
await import('./lane-ak-test.mjs');
await import('./lane-al-test.mjs');
await import('./lane-am-test.mjs');
await import('./lane-an-test.mjs');
await import('./lane-ao-test.mjs');
await import('./lane-ap-test.mjs');
await import('./lane-aq-test.mjs');
await import('./lane-ar-test.mjs');
await import('./lane-as-test.mjs');
await import('./lane-at-test.mjs');
await import('./lane-au-test.mjs');
await import('./lane-av-test.mjs');
console.log('v14test72 offline tests PASS');
