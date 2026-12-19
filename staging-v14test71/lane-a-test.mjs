// Lane A v14test27: chosen feat source persists and decrements its pool.
// Executes the actual handleFeat validator (extracted) and the actual
// feat-source helper both readers import. Integrator may fold into
// offline-tests.mjs (adjusting paths if moved).
import assert from 'node:assert'; import fs from 'node:fs';
import {GENERAL_FEATS, normalizeActiveCategory, explicitActiveCategory,
        resolveFeatCategory, reduceAvailableItems} from './swse/module/actor/feat-source.mjs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const validation=src('./swse/module/actor/actor-item-validation.js');
const actor=src('./swse/module/actor/actor.mjs');
const chardata=src('./swse/module/actor/data/characterdata.mjs');
const itemdata=src('./swse/module/item/data/itemdata.mjs');
const entry=src('./swse/templates/actor/parts/item-entry.hbs');

// Actual validator with stubbed dialog/suppression
const span=validation.slice(validation.indexOf('function getAnswer'),
                            validation.indexOf('const handleForceItems'));
assert.match(span,/const handleFeat/);
let dialogChoice, dialogContent;
globalThis.Dialog={prompt:async({content,callback})=>{ dialogContent=content;
  if(dialogChoice===undefined) return undefined;          // dismissed
  return callback({find:()=>[{value:String(dialogChoice)}]}); }};
const suppressibleDialog=()=>{};
const handleFeat=eval(span+'; handleFeat');
const drop=async({providers,pools,choice,answers,activeCategory=null})=>{
  dialogChoice=choice;
  const entity={type:'feat',finalName:'Toughness',
    system:{possibleProviders:providers,activeCategory,supplier:{}}};
  const ok=await handleFeat({entity,answers,actor:{availableItems:pools,suppressDialog:true}});
  return {ok,entity}; };
// The readers' loop, using the actual shared functions
const account=(feats,pools,specific={},dynamic={})=>{ const a={...pools};
  for(const f of feats){ if(f.system.supplier?.id) continue;
    const {type,explicit}=resolveFeatCategory(f,a,specific,dynamic);
    reduceAvailableItems(a,type,1,explicit?null:GENERAL_FEATS); } return a; };
const feat=(system={},finalName='Toughness')=>({finalName,system:{supplier:{},...system}});

// LIVE DEFECT: GM Bonus raised General 1->2, Toughness also had a bonus
// slot, 'General Feats' chosen. Before: readers re-inferred the bonus pool.
let pools={'General Feats':2,'Soldier Bonus Feats':1};
let r=await drop({providers:['General Feats','Soldier Bonus Feats'],pools,choice:0});
assert.equal(r.ok,true); assert.equal(r.entity.system.activeCategory,'General Feats');
assert.equal(typeof r.entity.system.activeCategory,'string');
assert.match(dialogContent,/<option value="0">General Feats<\/option><option value="1">Soldier Bonus Feats<\/option>/);
assert.deepEqual(account([r.entity],pools),{'General Feats':1,'Soldier Bonus Feats':1});
// Reload shape (plain JSON round-trip) accounts identically, once
assert.deepEqual(account([JSON.parse(JSON.stringify(r.entity))],pools),
                 {'General Feats':1,'Soldier Bonus Feats':1});
// Choosing the bonus pool instead decrements only that pool (zero deleted)
r=await drop({providers:['General Feats','Soldier Bonus Feats'],pools,choice:1});
assert.equal(r.entity.system.activeCategory,'Soldier Bonus Feats');
assert.deepEqual(account([r.entity],pools),{'General Feats':2});
// Many providers, specific/dynamic bait: explicit General still wins
assert.deepEqual(account([feat({activeCategory:'General Feats',
    possibleProviders:['General Feats','Soldier Bonus Feats','Jedi Bonus Feats']})],
    {'General Feats':2,'Soldier Bonus Feats':1,'Jedi Bonus Feats':1},
    {'FEAT:Toughness':'Soldier Bonus Feats'},{'Soldier Starting Feats':['Toughness']}),
  {'General Feats':1,'Soldier Bonus Feats':1,'Jedi Bonus Feats':1});
// Single provider: plain string, not the old one-element array
r=await drop({providers:['General Feats','Soldier Bonus Feats'],pools:{'General Feats':1}});
assert.equal(r.entity.system.activeCategory,'General Feats');
assert.deepEqual(account([r.entity],{'General Feats':1}),{});
// Preselected answer, quoted/apostrophe provider via index, dismissal, none
r=await drop({providers:['General Feats','Soldier Bonus Feats'],pools,answers:['Soldier Bonus Feats']});
assert.equal(r.entity.system.activeCategory,'Soldier Bonus Feats');
r=await drop({providers:['General Feats','"Odd" Pool\'s Feats'],
  pools:{'General Feats':1,'"Odd" Pool\'s Feats':1},choice:1});
assert.equal(r.entity.system.activeCategory,'"Odd" Pool\'s Feats');
r=await drop({providers:['General Feats','Soldier Bonus Feats'],pools,choice:undefined});
assert.equal(r.ok,false); assert.equal(r.entity.system.activeCategory,null);
r=await drop({providers:['General Feats'],pools:{}});
assert.equal(r.ok,false);
r=await drop({providers:null,pools}); assert.equal(r.ok,false); // no crash

// No double count / supplied feats / explicit overdraw stays on its pool
assert.deepEqual(account([feat({activeCategory:'General Feats'}),
  feat({activeCategory:'General Feats'},'Other'),
  feat({activeCategory:'General Feats',supplier:{id:'class1'}},'Supplied')],
  {'General Feats':2}),{});
assert.deepEqual(account([feat({activeCategory:'Soldier Bonus Feats'})],
  {'General Feats':2}),{'General Feats':2,'Soldier Bonus Feats':-1});
assert.deepEqual(account([feat({activeCategory:'General Feats'})],
  {'General Feats':0}),{'General Feats':-1});

// Old data: array, quoted, bonusFeatCategory; ambiguous array not guessed
assert.equal(normalizeActiveCategory(['General Feats']),'General Feats');
assert.equal(normalizeActiveCategory('"General Feats"'),'General Feats');
assert.equal(normalizeActiveCategory(['General Feats','Soldier Bonus Feats']),undefined);
assert.equal(normalizeActiveCategory(null),undefined);
assert.equal(normalizeActiveCategory(''),undefined);
assert.equal(explicitActiveCategory({bonusFeatCategory:'Soldier Bonus Feats'}),'Soldier Bonus Feats');
assert.equal(explicitActiveCategory({activeCategory:'General Feats',bonusFeatCategory:'Soldier Bonus Feats'}),'General Feats');
assert.deepEqual(account([feat({activeCategory:['General Feats'],
    possibleProviders:['General Feats','Soldier Bonus Feats']})],pools),
  {'General Feats':1,'Soldier Bonus Feats':1});
assert.deepEqual(account([feat({bonusFeatCategory:'General Feats',
    possibleProviders:['General Feats','Soldier Bonus Feats']})],pools),
  {'General Feats':1,'Soldier Bonus Feats':1});

// Legacy inference unchanged when nothing recorded (original order)
assert.equal(resolveFeatCategory(feat({possibleProviders:['General Feats','Soldier Bonus Feats']}),
  pools,{'FEAT:Toughness':'Class feat: X'}).type,'Class feat: X');
assert.equal(resolveFeatCategory(feat({possibleProviders:['General Feats','Soldier Bonus Feats']}),pools).type,
  'Soldier Bonus Feats');                                            // sole bonus
assert.equal(resolveFeatCategory(feat({possibleProviders:['General Feats','Jedi Bonus Feats','Soldier Bonus Feats']}),
  pools).type,'Soldier Bonus Feats');                               // first with a pool
assert.equal(resolveFeatCategory(feat({possibleProviders:['General Feats']}),
  {'General Feats':2,'Soldier Starting Feats':1},{},{'Soldier Starting Feats':['Toughness']}).type,
  'Soldier Starting Feats');
assert.equal(resolveFeatCategory(feat({possibleProviders:null}),pools).type,'General Feats');
// Inferred pool absent: deficit spills into General (old code counted it nowhere)
assert.deepEqual(account([feat({possibleProviders:['General Feats','Soldier Bonus Feats']})],
  {'General Feats':2}),{'General Feats':1});
// Shared reduce: self-backup no double, quantity, zero-length, missing type
assert.deepEqual(reduceAvailableItems({'General Feats':0},'General Feats',1,'General Feats'),{'General Feats':-1});
assert.deepEqual(reduceAvailableItems({'Force Powers':3,'X':1},'X',2,'Force Powers'),{'Force Powers':2});
assert.deepEqual(reduceAvailableItems({'Force Secret':2},'Force Secret',0),{'Force Secret':2});
assert.deepEqual(reduceAvailableItems({},undefined,1,null),{});
assert.deepEqual(reduceAvailableItems({'General Feats':2},undefined,1,'General Feats'),{'General Feats':1});

// Wiring pins: both readers shared, creation carries current entity values,
// schema field exists, migration folds old shapes, Source actually rendered
for(const s of [actor,chardata]){
  assert.match(s,/resolveFeatCategory\(/); assert.match(s,/explicit \? null : GENERAL_FEATS/);
  assert.match(s,/reduceAvailableItems\(/);
  assert.doesNotMatch(s,/availableBackup \+ /);
  assert.match(s,/feat\.system\.supplier\.id/); }
assert.doesNotMatch(actor,/type === 'General Feats'\) \{\n\s+type = specificProvided/);
assert.match(actor,/createEmbeddedDocuments\("Item", \[entity\.toObject\(false\)\]/);
assert.match(itemdata,/activeCategory: new fields\.StringField/);
assert.match(itemdata,/explicitActiveCategory\(source\)/);
assert.match(entry,/ifContains fields "Source"[\s\S]*item\.system\.activeCategory/);
assert.doesNotMatch(validation,/JSON\.parse\(key/);
console.log('lane-a feat-source: PASS');
