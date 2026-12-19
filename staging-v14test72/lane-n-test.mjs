// Lane N v14test38: crew links carry no futile cached name/skills.
// Executes the ACTUAL handleActorLinks/getCachedLinkData/addActorLink text
// and the same text with the cache restored, so the prepare write is
// reproduced from shipped code, not a model.
import assert from 'node:assert'; import fs from 'node:fs';
const src = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const actor = src('./swse/module/actor/actor.mjs');
const crew = src('./swse/module/actor/crewDelegate.mjs');
const schema = src('./swse/module/actor/data/commondata.mjs');
const seg = (x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j);};
const slotEquals = eval('('+seg(crew,'export function slotEquals(a, b) {','\n}\n').replace('export function','function')+'\n})');

const FIXED = `    getCachedLinkData(type, position, actor, existingLink = {}) {
        // v14test38: actorLinks declare only id/uuid/position/slot, so
        // cached name/system.skills could never persist; adding them in
        // prepare made the link look changed and wrote the linked actor
        // on every prepare. Readers resolve the actor live by uuid/id.
        return existingLink;
    }`;
const PREFIX = `    getCachedLinkData(type, position, actor, existingLink = {}) {
        if (["character", "npc"].includes(type)) {
            let skills = {};
            for (let [key, value] of Object.entries(actor.system.skills)) {
                skills[key] = {value: value.value}
            }
            existingLink.name = actor.name;
            existingLink.system = existingLink.system || {}
            existingLink.system.skills = skills;
        }
        return existingLink;
    }`;
assert.ok(actor.includes(FIXED), 'fixed text present');
assert.equal(actor.split('v14test38:').length-1, 1);

function methods(code, byUuid) {
  const make = (a,b,from,to) => new Function('fromUuidSync','slotEquals','canvas',
    'return ('+seg(code,a,b).replace(from,to).trim()+')')(u=>byUuid[u], slotEquals, undefined);
  return {
    handleActorLinks: make('    handleActorLinks(system) {','\n    handleTokenupdates()','handleActorLinks(system)','function(system)'),
    getCachedLinkData: make('    getCachedLinkData(type, position, actor, existingLink = {}) {','\n    async scrapeExternal','getCachedLinkData(type, position, actor, existingLink = {})','function(type, position, actor, existingLink = {})'),
    addActorLink: make('    async addActorLink(actor, position, slot, context = {}) {','\n    /**\n     * Prepare Computer','async addActorLink(actor, position, slot, context = {})','async function(actor, position, slot, context = {})'),
  };
}
function world(code) {
  const byUuid = {}, writes = [];
  const m = methods(code, byUuid);
  const mk = (id,name,type,links) => {
    const a = { id, name, type, uuid:'Actor.'+id, isToken:false, pack:null,
      prototypeToken:{actorLink:true},
      system:{ actorLinks:links, settings:{isNPC:false},
        skills:{ pilot:{value:9}, mechanics:{value:4} } },
      get actorLinks(){ return this.system.actorLinks; },
      safeUpdate(d){ writes.push([this.id, JSON.parse(JSON.stringify(d))]); return true; },
      ...m };
    byUuid[a.uuid]=a; return a;
  };
  // Links exactly as the SchemaField stores them.
  const pilot = mk('p1','Test Pilot','character',[{id:'v1',uuid:'Actor.v1',position:'Pilot',slot:'0'}]);
  const ship  = mk('v1','Test Ship','vehicle',[{id:'p1',uuid:'Actor.p1',position:'Pilot',slot:'0'}]);
  return { pilot, ship, writes, byUuid, mk };
}
const clean = a => a.system.actorLinks = a.system.actorLinks.map(({id,uuid,position,slot})=>({id,uuid,position,slot}));

// Reproduction: pilot prepare mutates the ship's schema-form link with
// name+skills, JSON differs, and the ship is written; once the link is
// back in schema form (update/reload cleaning), the next prepare writes
// again. Vehicle prepare never did (type not character/npc).
let w = world(actor.replace(FIXED, PREFIX));
w.pilot.handleActorLinks(w.pilot.system);
assert.equal(w.writes.length, 1, 'pre-fix prepare writes linked ship');
assert.equal(w.writes[0][0], 'v1');
assert.equal(w.writes[0][1]['system.actorLinks'][0].name, 'Test Pilot');
assert.deepEqual(w.writes[0][1]['system.actorLinks'][0].system.skills, {pilot:{value:9},mechanics:{value:4}});
clean(w.ship); w.pilot.handleActorLinks(w.pilot.system);
assert.equal(w.writes.length, 2, 'pre-fix repeats after schema cleaning');
clean(w.ship); w.ship.handleActorLinks(w.ship.system);
assert.equal(w.writes.length, 2, 'vehicle side was already a no-op');

// Fixed: no mutation, no write, either side, repeated; a renamed pilot
// and changed skills still cause no link write (readers are live).
w = world(actor);
for (let i=0;i<3;i++){ w.pilot.handleActorLinks(w.pilot.system); w.ship.handleActorLinks(w.ship.system); }
assert.deepEqual(w.writes, []);
assert.deepEqual(w.ship.system.actorLinks, [{id:'p1',uuid:'Actor.p1',position:'Pilot',slot:'0'}]);
w.pilot.name='Renamed Pilot'; w.pilot.system.skills.pilot.value=12;
w.pilot.handleActorLinks(w.pilot.system);
assert.deepEqual(w.writes, []);
// Missing / non-reciprocal links stay skipped.
w.pilot.system.actorLinks.push({id:'gone',uuid:'Actor.gone',position:'Gunner',slot:'0'});
const other = w.mk('x1','Other','character',[]);
w.pilot.system.actorLinks.push({id:'x1',uuid:'Actor.x1',position:'follower',slot:'item1'});
w.pilot.handleActorLinks(w.pilot.system); assert.deepEqual(w.writes, []);

// addActorLink (actual): reciprocal crew link stores only declared
// fields on both sides; follower-style item-id slot preserved.
w = world(actor); w.pilot.system.actorLinks=[]; w.ship.system.actorLinks=[];
await w.ship.addActorLink(w.pilot, 'Pilot', 0);
assert.equal(w.writes.length, 2, 'one write each side on add');
for (const [,d] of w.writes) {
  assert.deepEqual(Object.keys(d['system.actorLinks'][0]).sort(), ['id','position','slot','uuid']);
}
const w2 = world(actor); w2.pilot.system.actorLinks=[];
const fol = w2.mk('f1','Follower','character',[]);
await w2.pilot.addActorLink(fol, 'follower', 'itemABC', {skipReciprocal:true});
assert.deepEqual(w2.writes[0][1]['system.actorLinks'][0],
  {id:'f1', uuid:'Actor.f1', position:'follower', slot:'itemABC'});
// Legacy in-memory extras are left untouched, not refreshed or written.
assert.deepEqual(w.pilot.getCachedLinkData('character','Pilot',w.pilot,{id:'p1',name:'Stale'}),
  {id:'p1',name:'Stale'});

// Schema/reader pins: links declare four fields; crew and slot readers
// resolve the live actor; follower actions use the link id.
const linkSchema = seg(schema,'actorLinks: new fields.ArrayField','label: "Actor Links"');
for (const f of ['id:','uuid:','position:','slot:']) assert.ok(linkSchema.includes(f), f);
assert.doesNotMatch(linkSchema, /name:|skills:|system:/);
assert.match(crew, /let crewman = link \? fromUuidSync\(link\.uuid\)/);
assert.match(crew, /let actor = link \? fromUuidSync\(link\.uuid\)/);
assert.match(crew, /slot\.name = actor\?\.name/);
assert.match(src('./swse/module/item/item.mjs'), /game\.actors\.get\(actorLink\.id\)/);
assert.match(actor, /this\.handleActorLinks\(this\.system\);/); // prepare wiring
console.log('lane N (crew-link futile prepare write) PASS');
