// Lane w (v14test47): the ammo reload picker must show the field its
// caller requests (system.quantity). forEach returns undefined, so the
// pre-fix val was always undefined and no quantity ever rendered.
// Executes the actual selectItemFromArray; only Dialog is stubbed, to
// capture the config it would prompt with.
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const helpers=src('./swse/module/common/helpers.mjs');
const start=helpers.indexOf('export async function selectItemFromArray');
let block=helpers.slice(start,helpers.indexOf('\n}\n',start)+3)
  .replace('export async function','async function');
assert.ok(block.includes('SELECT_ID'));

function build(prefix=false){
  let b=block;
  if(prefix){ // restore the forEach return and the falsy check
    b=b.replace(/\/\/ v14test47:[\s\S]*?if \(val !== undefined && val !== null && val !== ""\) \{/,
      'let cursor = item;\n                const val = field.split(".").forEach(tok => {\n                    cursor = cursor[tok]\n                })\n                if (val) {');
    assert.ok(b.includes('.forEach(') && !b.includes('.reduce('));
  }
  return new Function('Dialog',b+'; return selectItemFromArray;')(
    {prompt: async config=>config});
}
const fixed=build(), prefix=build(true);
const ammo=[
  {id:'a',name:'Power Pack',system:{quantity:3}},
  {id:'b',name:'Power Pack',system:{quantity:1}},
];
const dialog=()=>({title:'Select Ammo to Load',content:'Select Ammo to Load'});

// Reproduction: two same-name packs, quantities 3 and 1, were
// indistinguishable pre-fix; fixed, each carries its quantity.
const before=await prefix(ammo,dialog(),{fields:['system.quantity']});
assert.ok(!before.content.includes('(3)') && !before.content.includes('(1)'));
const after=await fixed(ammo,dialog(),{fields:['system.quantity']});
assert.ok(after.content.includes('<option value="a">Power Pack (3)</option>'));
assert.ok(after.content.includes('<option value="b">Power Pack (1)</option>'));
assert.equal(after.title,'Select Ammo to Load');
// The callback still returns the item the select value names.
assert.equal(after.callback({find:() => [{value:'b'}]}),ammo[1]);
assert.equal(after.callback({find:() => [{value:'gone'}]}),undefined);

// A stored 0 (decreaseQuantity floors at 0, isAppropriateAmmunition does
// not check quantity) shows as (0), not as a bare name.
const zero=await fixed([{id:'z',name:'Cell',system:{quantity:0}}],
  dialog(),{fields:['system.quantity']});
assert.ok(zero.content.includes('Cell (0)'));
// Missing, null and empty values, and a missing intermediate object,
// render the bare name without throwing.
for(const item of [{id:'m',name:'Cell',system:{}},
                   {id:'m',name:'Cell',system:{quantity:null}},
                   {id:'m',name:'Cell',system:{quantity:''}},
                   {id:'m',name:'Cell'}]){
  const c=await fixed([item],dialog(),{fields:['system.quantity']});
  assert.ok(c.content.includes('<option value="m">Cell</option>'),c.content);
}
// Multiple requested fields render in order; no fields is unchanged.
const multi=await fixed([{id:'x',name:'Cell',system:{quantity:2,subtype:'Ammunition'}}],
  dialog(),{fields:['system.quantity','system.subtype']});
assert.ok(multi.content.includes('Cell (2) (Ammunition)'));
for(const f of [prefix,fixed]){
  const c=await f(ammo,dialog(),{});
  assert.ok(c.content.includes('<option value="a">Power Pack</option>'));
  assert.ok(!c.content.includes('(3)'));
}

// Reachability: reload() is the only caller, only when more than one
// ammunition item is available, and it requests exactly system.quantity;
// quantity is a stored NumberField. selectOption's identical forEach is
// disclosed untouched: its only caller passes no fields.
const delegate=src('./swse/module/item/ammunition/ammunitionDelegate.mjs');
assert.match(delegate,/availableAmmunition\.length > 1[\s\S]*?selectItemFromArray\(availableAmmunition[\s\S]*?\{fields: \["system\.quantity"\]\}/);
assert.match(src('./swse/module/item/data/itemdata.mjs'),
  /quantity: new fields\.NumberField\(\{initial: 1\}\)/);
assert.match(src('./swse/module/actor/attack/attack.mjs'),
  /selectOption\(options, \{[\s\S]*?\}, \{\}\)/);
console.log('lane w PASS');
