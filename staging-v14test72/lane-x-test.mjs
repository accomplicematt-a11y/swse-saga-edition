// Lane x (v14test48): skill/ability hotbar macro rolls must not print the
// literal "undefined". rollVariable calls buildRollContent with no
// itemFlavor; the parameter had no default. Executes the actual helper;
// only foundry.dice.terms.Die is stubbed for the tooltip instanceof.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
let code=src('./swse/module/common/chatMessageHelpers.mjs')
  .replace('export function buildRollContent','function buildRollContent');
class Die {}
function build(prefix=false){
  let c=code;
  if(prefix){ c=c.replace('itemFlavor = ""','itemFlavor');
    assert.ok(!c.includes('itemFlavor = ""')); }
  return new Function('foundry',c+'; return buildRollContent;')(
    {dice:{terms:{Die}}});
}
const fixed=build(), prefix=build(true);
const die=Object.assign(new Die(),{number:1,faces:20,total:14,results:[{result:14}]});
const roll={total:18,terms:[die]};

// Reproduction: the exact rollVariable call shape (three arguments).
const before=prefix('1d20 + 4',roll,[]);
assert.ok(before.includes('\nundefined\n'),before);
const after=fixed('1d20 + 4',roll,[]);
assert.ok(!after.includes('undefined'));
assert.ok(after.includes('<div class="dice-formula">1d20 + 4</div>'));
assert.ok(after.includes('<h4 class="dice-total">18</h4>'));
assert.ok(after.includes('1d20') && after.includes('>14</li>'));
// Explicit undefined also defaults; omitted notes default too.
assert.equal(fixed('1d20 + 4',roll,[],undefined),after);
assert.equal(fixed('1d20 + 4',roll),after);
// Sheet callers unchanged: empty flavor identical, real flavor kept,
// notes kept in order.
assert.equal(fixed('1d20 + 4',roll,[],''),after);
const flavored=fixed('1d20 + 4',roll,['note one','note two'],'<div>flavor</div>');
assert.ok(flavored.includes('<div>flavor</div>'));
assert.ok(flavored.indexOf('note one')<flavored.indexOf('note two'));
assert.equal(flavored,prefix('1d20 + 4',roll,['note one','note two'],'<div>flavor</div>'));

// Reachability: createVariableMacro hotbar command -> rollVariable ->
// three-argument buildRollContent; both sheet callers pass itemFlavor,
// and getRollFlavor always returns a string.
const swse=src('./swse/module/swse.mjs');
assert.match(swse,/game\.swse\.rollVariable\(/);
assert.match(swse,/buildRollContent\(rollStr, roll, notes\)/);
const sheet=src('./swse/module/actor/actor-sheet.mjs');
assert.equal((sheet.match(/buildRollContent\(formula, roll, notes, itemFlavor\)/g)||[]).length,2);
assert.match(src('./swse/module/item/item.mjs'),/getRollFlavor\(roll\)\{[\s\S]*?return "";/);
console.log('lane x PASS');
