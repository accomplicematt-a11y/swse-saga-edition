// v14test28: levelsTaken schema damage, effect icon, clean schema bundle.
import assert from 'node:assert'; import fs from 'node:fs';
import {normalizeLevelsTaken} from './swse/module/common/levels-taken.mjs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
// Live test27 shape: ObjectField cleaned [1,2] to non-numbers, length kept
assert.deepEqual(normalizeLevelsTaken([{},{}]),[1,2]);
assert.deepEqual(normalizeLevelsTaken([1,2]),[1,2]);
assert.deepEqual(normalizeLevelsTaken([1,3]),[1,3]); // multiclass intact kept
assert.deepEqual(normalizeLevelsTaken([{},3]),[1,3]);
assert.deepEqual(normalizeLevelsTaken(['1','2']),[1,2]);
assert.deepEqual(normalizeLevelsTaken([0]),[0]); // legacy marker
assert.deepEqual(normalizeLevelsTaken([1,1]),[1,2]);
assert.deepEqual(normalizeLevelsTaken([NaN,null,{}]),[1,2,3]);
assert.deepEqual(normalizeLevelsTaken(undefined),[]);
// canRerollHealth predicate from item.mjs: characterLevel>1
const canReroll=l=>l>1;
assert.deepEqual(normalizeLevelsTaken([{},{}]).map(canReroll),[false,true]); // L1 text, L2 input
assert.equal(Math.max(0,...normalizeLevelsTaken([{},{}]))+1,3); // next level, not NaN
const itemdata=src('./swse/module/item/data/itemdata.mjs');
assert.match(itemdata,/levelsTaken: new fields\.ArrayField\(new fields\.NumberField/);
assert.doesNotMatch(itemdata,/levelsTaken: objectArray/);
assert.match(itemdata,/source\.levelsTaken = normalizeLevelsTaken/);
assert.match(src('./swse/module/item/item.mjs'),/return normalizeLevelsTaken\(this\.system\.levelsTaken/);
// Icon: row selector, error surfaced, view bound before editable gate
const lis=src('./swse/module/common/listeners.mjs');
assert.match(lis,/closest\?\.\("li\[data-uuid\]"\)/);
assert.match(lis,/await effectSheet\.render/); // v14test29 verified render assert.match(lis,/notifications\?\.error/);
const ish=src('./swse/module/item/item-sheet.mjs');
assert.ok(ish.indexOf('[data-type="view"]') < ish.indexOf('if (!this.isEditable) return;'));
assert.match(ish,/:not\(\[data-type="view"\]\)/); // no double bind
// v14test29: handler execution (rejection/getter/non-render/level Dialog) in lane-e-test.mjs
// Clean bundle schema/binding assertions
const common=src('./swse/module/actor/data/commondata.mjs');
for(const f of ['deflectCount','recoveryActions','secondWind','firstDay']) assert.match(common,new RegExp(f+': new fields\\.'));
const veh=src('./swse/module/actor/data/vehicledata.mjs');
assert.match(veh,/crewCover: new fields\.ObjectField/); assert.match(veh,/hasAstromech: new fields\.BooleanField/);
assert.match(src('./swse/module/actor/actor-sheet.mjs'),/toggle-first-aid/);
assert.match(src('./swse/templates/actor/parts/attack/attack-chat-card-individual-attack.hbs'),/unlessEquals attack\.range "Out Of Range" "Untargeted"/);
assert.doesNotMatch(src('./swse/templates/actor/actor-sheet.hbs'),/system\.ignorePrerequisites/);
assert.match(src('./swse/module/actor/warnings.mjs'),/system\.details\.experience/);
console.log('lane-d-test PASS');
