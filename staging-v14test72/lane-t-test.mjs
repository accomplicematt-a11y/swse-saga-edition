// Lane T v14test44: plain (advanced-browser-off) compendium filter
// derivation. Executes the ACTUAL viewCompendiumItemsByFilter extracted
// from compendium-directory.mjs against the real 47 pack names in
// system.json; only $, game, the advanced browser, and console stubbed.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const dir=src('./swse/module/compendium/compendium-directory.mjs');
assert.equal(dir.split('v14test44:').length-1,1);
// Reachability pins: live sheet buttons and the handler binding.
const summary=src('./swse/templates/actor/parts/actor-summary.hbs');
assert.ok(summary.includes('data-filter="-type:destiny"'));
const vehicle=src('./swse/templates/actor/vehicle/vehicle-summary.hbs');
assert.equal(vehicle.split('data-filter="-type:vehicleSystem hyperdrive"').length-1,2);
assert.equal(vehicle.split('Add Drive').length-1,2);
assert.ok(src('./swse/module/actor/actor-sheet.mjs').includes(
  `html.find('[data-action="compendium"]').click(SWSECompendiumDirectory.viewCompendiumItemsByFilter.bind(this));`));
const packNames=JSON.parse(src('./swse/system.json')).packs.map(p=>p.name);
assert.equal(packNames.length,47);
assert.ok(packNames.includes('destinies')&&!packNames.some(n=>n.includes('destiny')));
assert.ok(packNames.includes('vehicle-systems'));

let method=dir.slice(dir.indexOf('    static viewCompendiumItemsByFilter(event){'))
  .replace('    static viewCompendiumItemsByFilter','function viewCompendiumItemsByFilter');
method=method.slice(0,method.lastIndexOf('}')-0); // drop class close below
method=method.replace(/\n\}\s*$/,'').trimEnd();

function make({fixed=true,advanced=false}={}){
  let m=method;
  if(!fixed){
    m=m.replace(/if\(!packName && filterString\)\{[\s\S]*?\n {12}\}/,
      'if(!packName && filterString){\n'+
      '                packName = filterString.split(":")[1].split(/(?=[A-Z])/).join("-").toLowerCase()\n'+
      '            }');
    assert.ok(!m.includes('v14test44'));
  }
  const rendered=[],warns=[],browsers=[];
  const packs=packNames.map(name=>({collection:`swse.${name}`,
    metadata:{name},render(force){rendered.push([name,force]);}}));
  const game={settings:{get:(ns,k)=>{assert.deepEqual([ns,k],
      ['swse','enableAdvancedCompendium']);return advanced;}},
    packs:{get:c=>packs.find(p=>p.collection===c),
           find:fn=>packs.find(fn)}};
  class Browser{constructor(opts){browsers.push(opts);} _render(){}}
  const fn=new Function('$','game','SWSECompendiumBrowser','console',
    m+'; return viewCompendiumItemsByFilter;')(
    el=>({data:k=>el.dataset[k]}),game,Browser,
    {warn:w=>warns.push(w)});
  const click=dataset=>fn.call({object:{uuid:'Actor.test44'}},
    {currentTarget:{dataset}});
  return {click,rendered,warns,browsers};
}
const plain=(opts,dataset)=>{const h=make(opts);h.click({type:'Item',...dataset});return h;};

// Reproduction, fix reverted: both live buttons open nothing.
let h=plain({fixed:false},{filter:'-type:destiny'});
assert.deepEqual(h.rendered,[]);
assert.deepEqual(h.warns,['could not find appropriate pack destiny']);
h=plain({fixed:false},{filter:'-type:vehicleSystem hyperdrive',
  'action-modifier':'equip:installed'});
assert.deepEqual(h.rendered,[]);
assert.deepEqual(h.warns,['could not find appropriate pack vehicle-system hyperdrive']);

// Fixed: Destiny opens Destinies, Add Drive (primary and backup carry the
// same filter) opens Vehicle Systems. The plain pack window is unfiltered,
// exactly as every other plain button already behaved.
h=plain({},{filter:'-type:destiny'});
assert.deepEqual(h.rendered,[['destinies',true]]); assert.deepEqual(h.warns,[]);
h=plain({},{filter:'-type:vehicleSystem hyperdrive','action-modifier':'equip:installed'});
assert.deepEqual(h.rendered,[['vehicle-systems',true]]); assert.deepEqual(h.warns,[]);

// Every other live actor-sheet filter opens the same pack before and after.
const live={'-type:forceSecret':'force-secrets',
  '-type:forceTechnique':'force-techniques','-type:forceRegimen':'force-regimens',
  '-type:vehicleSystem':'vehicle-systems','-type:affiliation':'affiliations',
  '-type:class':'classes','-type:species':'species','-type:background':'backgrounds',
  '-type:vehicleBaseType':'vehicle-base-types','-type:feat':'feats',
  '-type:talent':'talents','-type:trait':'traits','-type:forcePower':'force-powers'};
for(const [filter,pack] of Object.entries(live))
  for(const fixed of [false,true]){
    h=plain({fixed},{filter});
    assert.deepEqual(h.rendered,[[pack,true]],`${filter} fixed=${fixed}`);
    assert.deepEqual(h.warns,[]);
  }

// Explicit data-pack path untouched: test35 Beast and equipment packs open
// directly; vehicle Cargo's swse.items still finds nothing (flagged
// decision, deliberately not redirected here).
for(const pack of ['beast-components','armor','weapons','equipment','templates']){
  h=plain({},{pack:`swse.${pack}`});
  assert.deepEqual(h.rendered,[[pack,true]],pack);
}
h=plain({},{pack:'swse.items'});
assert.deepEqual(h.rendered,[]);
assert.deepEqual(h.warns,['could not find appropriate pack items']);

// Advanced browser on: original filter, search term and modifier reach it
// intact; no plain pack is rendered.
h=plain({advanced:true},{filter:'-type:vehicleSystem hyperdrive',
  'action-modifier':'equip:installed'});
assert.deepEqual(h.rendered,[]);
assert.deepEqual(h.browsers,[{filterString:'-type:vehicleSystem hyperdrive',
  type:'Item',pack:undefined,actionModifier:'equip:installed',
  actorUuid:'Actor.test44'}]);
h=plain({advanced:true},{filter:'-type:destiny'});
assert.equal(h.browsers[0].filterString,'-type:destiny');

// No filter / filter with no type token: warning only, no crash, no pack.
for(const dataset of [{},{filter:''},{filter:'hyperdrive'},{filter:'-type:'}]){
  h=plain({},dataset);
  assert.deepEqual(h.rendered,[]); assert.equal(h.warns.length,1);
}
console.log('lane T (plain compendium destiny/add-drive) PASS');
