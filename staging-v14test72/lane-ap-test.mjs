// Lane AP v14test66: vehicle Reflex armor term takes armor or the linked
// Pilot's heroic level, whichever is higher (core p.168; audit I3/T8, slice 6
// first part only). Executes the ACTUAL armorBonus / armorReflexDefenseBonus /
// _selectRefBonus from defenses.mjs, the actual linkedActors / actorLinks /
// heroicLevel getters from actor.mjs, and the actual filterItemsByTypes /
// equippedItems; only fixtures, fromUuidSync, cache (call-through) and
// inheritable-attribute data are stubbed. The unmodified copy was probed
// before the edit: linked Pilot heroicLevel 7 (heroic 4+3, nonheroic 2),
// armor 3 -> armorBonus 3, actor.pilot absent; artificially populating
// actor.pilot still gave 3 (2 heroic class items, not 7 levels). The pre-fix
// build below restores exactly that shipped-before block.
// Parent scope: authoritative route is linkedActors.get("Pilot"), NOT
// crew.crewman -- a crew-quality object has no heroicLevel and its recursion
// is separate (I7). No/unresolved pilot is armor-only; no generic crew
// heroic level is invented. Fortitude/threshold/initiative/crew/DR untouched.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const def=src('./swse/module/actor/data/templates/defenses.mjs'),
      actor=src('./swse/module/actor/actor.mjs'), util=src('./swse/module/common/util.mjs'),
      legacy=src('./swse/module/actor/defense.mjs'),
      crew=src('./swse/module/actor/crewDelegate.mjs'),
      vehicle=src('./swse/module/actor/data/vehicledata.mjs');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};

// Pins: one v14test66 site, exact linked-Pilot read and finite guard, no
// actor.pilot / crewman in the live defenses file, exact crew position name,
// on-demand cached Map filtering unresolved links, heroicLevel summing
// levelsTaken lengths, and vehicle prepare invalidating its own cache first.
assert.equal(def.split('v14test66:').length-1,1);
assert.ok(def.includes('const pilotHeroicLevel = actor.linkedActors?.get?.("Pilot")?.heroicLevel;'));
assert.ok(def.includes('? Math.max(pilotHeroicLevel, armorReflexDefenseBonus)'));
assert.ok(!def.includes('actor.pilot.') && !def.includes('if (actor.pilot)'));
assert.ok(!def.includes('crewman'));
assert.ok(crew.includes("export const crewPositions = ['Pilot', 'Copilot'"));
assert.ok(actor.includes('return new Map(this.actorLinks.map(actorLink => [actorLink.position, fromUuidSync(actorLink.uuid)]).filter(actorLink => !!(actorLink[1])));'));
assert.ok(actor.includes('heroicLevel += co.system.levelsTaken.length;'));
assert.ok(vehicle.indexOf('this.parent.cache?.invalidateAll();')
        < vehicle.indexOf('this._prepareVehicleDefenseDerivedData();'));
// Legacy defense.mjs left untouched, with evidence it is not reachable for
// defenses: its only import anywhere in actor.mjs is generateArmorBlock,
// resolveDefenses (the sole caller chain to its getArmorBonus) has no caller
// -- only its definition, two commented lines, and one comment in the live
// file -- and getArmorBonus itself is unexported.
assert.ok(actor.includes('import {generateArmorBlock} from "./defense.mjs";'));
assert.ok(!actor.includes('resolveDefenses'));
assert.equal(legacy.split('resolveDefenses').length-1,3);
assert.ok(legacy.includes('//     resolveDefenses()'));
assert.ok(legacy.includes('\nfunction getArmorBonus(actor) {'));
assert.ok(legacy.includes('if (actor.pilot) {')); // disclosed, dead, unchanged
// Crew quality shape has no heroicLevel (why none is invented from it).
{ const g=seg(crew,'export function getCrewByQuality','\n}');
  assert.ok(!g.includes('heroicLevel')); }

const filterItemsByTypes=eval('('+seg(util,'export function filterItemsByTypes','\nexport function getBonusString')
  .replace('export function','function')+')');
const equippedItems=eval('('+seg(util,'export function equippedItems','\n/**')
  .replace('export function','function')+')');
const getInheritableAttribute=({entity,attributeKey})=>entity._attrs?.[attributeKey];
let registry=new Map();
const fromUuidSync=u=>registry.get(u)??null;
const ActorCls=eval(`(class { getCached(k,fn){return fn();}
  ${seg(actor,'    get linkedActors(){','\n    get feats')}
  ${seg(actor,'    get heroicLevel() {','\n    get hideForce')} })`);
function build(prefix=false){
  let text=seg(def,'    get armorBonus() {','\n    resolvedFort');
  if(prefix){ // restore exactly the pre-v14test66 vehicle pilot block
    const i=text.indexOf('            // v14test66:');
    const j=text.indexOf('        } else {',i); assert.ok(i>=0&&j>i);
    text=text.slice(0,i)+`            if (actor.pilot) {
                let armorBonus = actor.pilot.items.filter(
                    (i) =>
                        i.type === "class" &&
                        Object.values(i.system.attributes).find(
                            (a) => a.key === "isHeroic"
                        ).value
                ).length;
                return Math.max(armorBonus, armorReflexDefenseBonus);
            } else {
                return armorReflexDefenseBonus;
            }
`+text.slice(j); }
  return eval(`(class { ${text}
    ${seg(def,'    _selectRefBonus(actor, heroicLevel, armorBonus) {','\n    _resolveFFRef')} })`);
}
const Fixed=build(), Pre=build(true);
const cls=(heroic,n)=>({type:'class',_attrs:{isHeroic:heroic},
  system:{levelsTaken:Array.from({length:n},(_,i)=>i+1),
          attributes:{a:{key:'isHeroic',value:heroic}}}});
function person(classes,o={}){ const a=new ActorCls();
  Object.assign(a,{type:'character',items:classes,classes:classes.flatMap(c=>c.system.levelsTaken),
    system:{actorLinks:[]},_attrs:{},itemTypes:{armor:[]},isFollower:false,...o}); return a; }
function vehicleActor(o={}){ const a=new ActorCls();
  Object.assign(a,{type:o.type??'vehicle',items:[],_attrs:{armorReflexDefenseBonus:o.armor??3},
    system:{actorLinks:o.links??[],vehicle:{crewQuality:o.crewQuality}},
    ...(o.crew?{crew:o.crew}:{}),...(o.pilotProp?{pilot:o.pilotProp}:{})}); return a; }
const bonus=(Cls,a)=>{const d=new Cls(); d.parent=a; return d.armorBonus;};
const link=(position,uuid)=>({position,uuid,slot:0});

// Multiclass pilot: heroic 4+3, nonheroic 2. Actual heroicLevel is 7 levels,
// not 2 heroic class items and not 9 total levels.
const pilot=person([cls(true,4),cls(true,3),cls(false,2)]);
assert.equal(pilot.heroicLevel,7);
registry=new Map([['Actor.pilot',pilot]]);
const linked=(o={})=>vehicleActor({links:[link('Pilot','Actor.pilot')],...o});

// Pre-fix defect re-asserted, then the fix.
assert.equal(bonus(Pre,linked()),3);                       // actor.pilot absent
assert.equal(bonus(Pre,linked({pilotProp:pilot})),3);     // 2 items vs armor 3
assert.equal(bonus(Pre,vehicleActor({armor:0,links:[link('Pilot','Actor.pilot')],pilotProp:pilot})),2);
assert.equal(bonus(Fixed,linked()),7);
assert.equal(bonus(Fixed,linked({armor:0})),7);
assert.equal(bonus(Fixed,linked({armor:7})),7);           // equal
assert.equal(bonus(Fixed,linked({armor:10})),10);         // armor higher
assert.equal(bonus(Fixed,linked({type:'npc-vehicle'})),7);
assert.equal(bonus(Fixed,linked({type:'npc-vehicle',armor:12})),12);
// A stray legacy actor.pilot property is ignored either way.
assert.equal(bonus(Fixed,vehicleActor({pilotProp:{heroicLevel:99,items:[]}})),3);
assert.equal(bonus(Fixed,linked({pilotProp:{heroicLevel:99,items:[]}})),7);

// No pilot / unresolved / absent linkedActors: armor-only, never NaN.
assert.equal(bonus(Fixed,vehicleActor()),3);
assert.equal(bonus(Fixed,vehicleActor({links:[link('Pilot','Actor.gone')]})),3);
{ const v=vehicleActor({links:[link('Pilot','Actor.gone')]});
  assert.equal(v.linkedActors.has('Pilot'),false); }      // filtered by real getter
assert.equal(bonus(Fixed,{type:'vehicle',items:[],_attrs:{armorReflexDefenseBonus:3},system:{}}),3);
assert.equal(bonus(Fixed,{type:'vehicle',items:[],_attrs:{armorReflexDefenseBonus:3},
  system:{},linkedActors:{}}),3);                          // no .get
assert.equal(bonus(Fixed,vehicleActor({armor:undefined,links:[]})),3);
{ const v=vehicleActor(); v._attrs={}; assert.equal(bonus(Fixed,v),0); } // no armor change

// Crew-quality only, no link: armor-only, crew.crewman never consulted
// (it throws if called), no generic crew heroic level invented.
assert.equal(bonus(Fixed,vehicleActor({crewQuality:'Expert',
  crew:{crewman(){throw new Error('crewman must not be consulted');}}})),3);

// Exact position only: Copilot / case / whitespace / Gunner links to the
// same heroic actor do not count as the Pilot.
for(const p of ['Copilot','pilot','PILOT','Pilot ',' Pilot','Gunner','Commander','Astromech Droid'])
  assert.equal(bonus(Fixed,vehicleActor({links:[link(p,'Actor.pilot')]})),3,p);
assert.equal(bonus(Fixed,vehicleActor({links:[link('Copilot','Actor.pilot'),
  link('Pilot','Actor.pilot')]})),7);

// Nonheroic pilot: actual heroicLevel 0, so armor stands (and 0 with no armor).
{ const nh=person([cls(false,5)]); assert.equal(nh.heroicLevel,0);
  registry=new Map([['Actor.nh',nh]]);
  assert.equal(bonus(Fixed,vehicleActor({links:[link('Pilot','Actor.nh')]})),3);
  assert.equal(bonus(Fixed,vehicleActor({armor:0,links:[link('Pilot','Actor.nh')]})),0); }
// Classless pilot (classes [] is truthy; no class items) is likewise 0.
{ const c=person([]); assert.equal(c.heroicLevel,0);
  registry=new Map([['Actor.c',c]]);
  assert.equal(bonus(Fixed,vehicleActor({links:[link('Pilot','Actor.c')]})),3); }

// Non-finite / absent / non-numeric heroicLevel guard: armor-only, never NaN.
for(const h of [NaN,undefined,null,Infinity,-Infinity,'7',{},true]){
  registry=new Map([['Actor.x',{heroicLevel:h}]]);
  const r=bonus(Fixed,vehicleActor({links:[link('Pilot','Actor.x')]}));
  assert.equal(r,3,String(h)); assert.ok(Number.isFinite(r)); }
registry=new Map([['Actor.x',{}]]);
assert.equal(bonus(Fixed,vehicleActor({links:[link('Pilot','Actor.x')]})),3);
// A finite negative (not producible by heroicLevel) still loses to armor.
registry=new Map([['Actor.x',{heroicLevel:-2}]]);
assert.equal(bonus(Fixed,vehicleActor({links:[link('Pilot','Actor.x')]})),3);

// Character path unchanged: no armor -> heroic level; equipped armor without
// a talent -> armor; armoredDefense -> higher; improved -> heroic+floor(half)
// when higher; a linked Pilot on a character changes nothing.
registry=new Map([['Actor.pilot',pilot]]);
const suit=n=>({type:'armor',armorReflexDefenseBonus:n,system:{equipped:'equipped'},
  _parentIsProficientWithArmor:()=>true});
function character(o={}){ const a=person([cls(true,5)]);
  if(o.armor){ a.items=[...a.items,suit(o.armor)]; a.itemTypes={armor:[a.items.at(-1)]}; }
  a._attrs=o.attrs??{}; if(o.links)a.system.actorLinks=o.links; return a; }
for(const [o,want] of [[{},5],[{armor:3},3],[{armor:9},9],
    [{armor:3,attrs:{armoredDefense:true}},5],
    [{armor:9,attrs:{armoredDefense:true}},9],
    [{armor:6,attrs:{improvedArmoredDefense:true}},8],
    [{links:[link('Pilot','Actor.pilot')]},5],
    [{armor:3,links:[link('Pilot','Actor.pilot')]},3]]){
  assert.equal(bonus(Fixed,character(o)),want,JSON.stringify(o));
  assert.equal(bonus(Pre,character(o)),want,'pre '+JSON.stringify(o)); }
console.log('lane AP (vehicle linked Pilot heroic level) PASS');
