// Lane AU v14test71: the two v14test70 live-prove defects.
// (1) Damage buttons non-functional: damage-result resolution ran
//     inside renderChatMessageHTML (once per rendering chat app --
//     sidebar AND popout) with an unawaited, unchecked message.delete(),
//     so duplicate renders produced redundant deletes rejected with
//     "ChatMessage '<id>' does not exist!", and applyAttack failed
//     silently on unparseable card data / missing targets.
// (2) T21 liftoff flag keyed only on inheritable attributes, never on
//     the sheet's manual system.vehicle.cargo value/capacity.
// Executes the ACTUAL shipped code with Foundry globals stubbed; the
// fake message collection mirrors core's contract that deleting a
// message that is not in the collection throws "does not exist!".
import assert from 'node:assert'; import fs from 'node:fs';
const src=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const seg=(x,a,b)=>{const i=x.indexOf(a),j=x.indexOf(b,i);assert.ok(i>=0&&j>i,a);return x.slice(i,j).trim();};
const swse=src('./swse/module/swse.mjs'), actorSrc=src('./swse/module/actor/actor.mjs');

// ---------- (1a) resolveDamageResultMessage: exactly-once, delete-safe ----------
const resolverCode=seg(swse,'const damageResultResolutionsInFlight','\nHooks.on("ready"');
assert.match(resolverCode,/damageResultResolutionsInFlight\.add\(message\.id\)/);
assert.match(swse,/await resolveDamageResultMessage\(message\);/);

function makeCollection(){
    const map=new Map();
    return {
        add(m){map.set(m.id,m); return m;},
        get(id){return map.get(id);},
        has(id){return map.has(id);},
        remove(id){map.delete(id);},
        get size(){return map.size;}
    };
}
function makeMessage(collection,{id,damage=10,target='Actor.target',timestamp=1000}){
    const m={id, timestamp, flags:{swse:{context:{type:'damage-result',damage,damageTarget:target}}},
        deleteCalls:0,
        async delete(){
            this.deleteCalls++;
            // Foundry core contract: deleting a message that is not in
            // the collection is rejected.
            if(!collection.has(this.id)) throw new Error(`ChatMessage '${this.id}' does not exist!`);
            collection.remove(this.id);
        }};
    return collection.add(m);
}
function makeTarget({hp=30}={}){
    const resolved=new Set();
    return {uuid:'Actor.target', id:'target', hp, resolveCalls:0,
        // Mirrors the shipped SWSEActor.resolveDamage contract: same
        // message id never lands twice, already-resolved returns true.
        async resolveDamage(damage, timestamp, messageId){
            this.resolveCalls++;
            if(messageId){ if(resolved.has(messageId)) return true; resolved.add(messageId); }
            this.hp=Math.max(0,this.hp-damage);
            return true;
        }};
}
function makeResolverEnv({userId='gm1', gmId='gm1', target}={}){
    const messages=makeCollection();
    const actors=[target]; actors.get=id=>actors.find(a=>a.id===id);
    const game={user:{id:userId}, users:{activeGM:gmId?{id:gmId}:null}, actors, messages};
    const canvas={tokens:{placeables:[]}};
    const resolveDamageResultMessage=new Function('game','canvas',
        resolverCode+'\nreturn resolveDamageResultMessage;')(game,canvas);
    return {messages, game, canvas, resolveDamageResultMessage};
}

// The live-prove case: sidebar + popout render the SAME damage-result
// message on the GM client. Resolution must land exactly once, the
// message must be deleted exactly once, and nothing may throw.
{
    const target=makeTarget({hp:30});
    const env=makeResolverEnv({target});
    const msg=makeMessage(env.messages,{id:'m1',damage:10});
    const [r1,r2]=await Promise.all([env.resolveDamageResultMessage(msg), env.resolveDamageResultMessage(msg)]);
    assert.equal(target.hp,20);                    // damage applied exactly once
    assert.equal(target.resolveCalls,1);           // second render never entered
    assert.equal(msg.deleteCalls,1);               // deleted exactly once
    assert.equal(env.messages.has('m1'),false);
    assert.deepEqual([r1,r2].sort(),[false,true]); // one winner, one stood down
    // A stale third render of the now-deleted message: dedup says
    // resolved, the collection check skips the delete -- no throw, no
    // second delete, no "does not exist" error.
    assert.equal(await env.resolveDamageResultMessage(msg),true);
    assert.equal(msg.deleteCalls,1);
    assert.equal(target.hp,20);
}
// A delete the backend rejects as "does not exist" anyway (message
// removed between the check and the delete) is handled, not a banner;
// any other delete error still propagates.
{
    const target=makeTarget({hp:30});
    const env=makeResolverEnv({target});
    const msg=makeMessage(env.messages,{id:'m2',damage:5});
    msg.delete=async function(){ this.deleteCalls++; throw new Error(`ChatMessage '${this.id}' does not exist!`); };
    assert.equal(await env.resolveDamageResultMessage(msg),true);
    assert.equal(target.hp,25);
    const msg2=makeMessage(env.messages,{id:'m3',damage:5});
    msg2.delete=async function(){ throw new Error('socket exploded'); };
    await assert.rejects(()=>env.resolveDamageResultMessage(msg2),/socket exploded/);
}
// Unresolvable results stay queued and can be retried on a later
// render (the claim is released): resolveDamage false -> no delete.
{
    const target=makeTarget({hp:30});
    target.resolveDamage=async function(){ this.resolveCalls++; return false; };
    const env=makeResolverEnv({target});
    const msg=makeMessage(env.messages,{id:'m4',damage:10});
    assert.equal(await env.resolveDamageResultMessage(msg),false);
    assert.equal(msg.deleteCalls,0); assert.equal(env.messages.has('m4'),true);
    assert.equal(await env.resolveDamageResultMessage(msg),false);
    assert.equal(target.resolveCalls,2); // retried, not stuck on the claim
}
// Missing target: stays queued, nothing deleted, nothing thrown.
{
    const env=makeResolverEnv({target:makeTarget()});
    const msg=makeMessage(env.messages,{id:'m5',damage:10,target:'Actor.gone'});
    assert.equal(await env.resolveDamageResultMessage(msg),false);
    assert.equal(msg.deleteCalls,0); assert.equal(env.messages.has('m5'),true);
}
// Non-GM client never resolves or deletes (the active GM's client does).
{
    const target=makeTarget({hp:30});
    const env=makeResolverEnv({target, userId:'player1', gmId:'gm1'});
    const msg=makeMessage(env.messages,{id:'m6',damage:10});
    assert.equal(await env.resolveDamageResultMessage(msg),false);
    assert.equal(target.resolveCalls,0); assert.equal(msg.deleteCalls,0);
    assert.equal(env.messages.has('m6'),true); assert.equal(target.hp,30);
}
// Distinct messages resolve independently.
{
    const target=makeTarget({hp:30});
    const env=makeResolverEnv({target});
    const a=makeMessage(env.messages,{id:'m7',damage:4});
    const b=makeMessage(env.messages,{id:'m8',damage:6});
    assert.equal(await env.resolveDamageResultMessage(a),true);
    assert.equal(await env.resolveDamageResultMessage(b),true);
    assert.equal(target.hp,20); assert.equal(env.messages.size,0);
}

// ---------- (1b) applyAttack: resolves its own message, fails visibly ----------
const applyAttackCode=seg(swse,'const applyAttack = async (event) => {',"\nHooks.on('renderChatMessageHTML', async (message, html) => {");
function makeApplyEnv(){
    const notes={errors:[],warns:[]};
    const ui={notifications:{error:m=>notes.errors.push(m), warn:m=>notes.warns.push(m)}};
    const applied=[];
    const mkActor=(name,uuid)=>({name, uuid,
        async applyDamage(d){ applied.push([name,'damage',d]); },
        async applyHealing(d){ applied.push([name,'heal',d]); }});
    const world=mkActor('World','Actor.world'), tokenActor=mkActor('Token','Actor.token');
    const messages=makeCollection();
    const game={actors:[world], messages};
    const canvas={tokens:{placeables:[{actor:tokenActor}]}};
    const $=x=>x;
    const applyAttack=new Function('$','game','canvas','ui',
        applyAttackCode+'\nreturn applyAttack;')($,game,canvas,ui);
    return {notes, applied, world, tokenActor, messages, applyAttack};
}
function jqEl({type='damage', summaries, messageId=null}){
    return {
        data(k){ if(k==='type') return type; if(k==='attackSummary') return summaries; if(k==='messageId') return messageId; return undefined; },
        closest(sel){ return { data(k){ return k==='messageId' ? messageId : undefined; }, dataset:{messageId} }; }
    };
}
const click=(env,el)=>env.applyAttack({currentTarget:el});

// Happy path unchanged: world + unlinked-token targets, all four
// buttons, exact v14test21 maths.
{
    const env=makeApplyEnv();
    const summaries=[{uuid:'Actor.world',damage:10,damageType:'Energy',result:'Hit'},
                     {uuid:'Actor.token',damage:8,damageType:'Bludgeoning',result:'Half Damage'}];
    await click(env,jqEl({type:'damage',summaries}));
    assert.deepEqual(env.applied.map(a=>[a[0],a[2].damage,a[2].halfDamage]),[['World',10,false],['Token',8,true]]);
    env.applied.length=0;
    await click(env,jqEl({type:'half',summaries:[{uuid:'Actor.world',damage:10,damageType:'Energy',result:'Hit'}]}));
    assert.deepEqual(env.applied.map(a=>[a[2].damage,a[2].halfDamage]),[[10,true]]);
    env.applied.length=0;
    await click(env,jqEl({type:'double',summaries:[{uuid:'Actor.world',damage:10,damageType:'Energy',result:'Hit'}]}));
    assert.deepEqual(env.applied.map(a=>[a[2].damage,a[2].halfDamage]),[[20,false]]);
    env.applied.length=0;
    await click(env,jqEl({type:'heal',summaries:[{uuid:'Actor.world',damage:7}]}));
    assert.deepEqual(env.applied,[['World','heal',{heal:7}]]);
    assert.deepEqual(env.notes,{errors:[],warns:[]});
}
// Summaries arriving as a JSON string (jQuery .data() fallback) parse.
{
    const env=makeApplyEnv();
    const summaries=JSON.stringify([{uuid:'Actor.world',damage:3,damageType:'Energy',result:'Hit'}]);
    await click(env,jqEl({type:'damage',summaries}));
    assert.deepEqual(env.applied.map(a=>[a[0],a[2].damage]),[['World',3]]);
    assert.deepEqual(env.notes.errors,[]);
}
// Missing card data: VISIBLE error, nothing applied, no throw (the old
// code threw on .map inside the async handler -- console only).
{
    const env=makeApplyEnv();
    await click(env,jqEl({type:'damage',summaries:undefined}));
    assert.equal(env.applied.length,0);
    assert.equal(env.notes.errors.length,1);
    assert.match(env.notes.errors[0],/no readable target data/);
}
// Unparseable card data: VISIBLE error, nothing applied, no throw.
{
    const env=makeApplyEnv();
    await click(env,jqEl({type:'damage',summaries:'[object Object]'}));
    assert.equal(env.applied.length,0);
    assert.equal(env.notes.errors.length,1);
    assert.match(env.notes.errors[0],/no readable target data/);
}
// Stale card: the message the button was rendered from is gone from
// the collection -> VISIBLE error, nothing applied.
{
    const env=makeApplyEnv();
    const summaries=[{uuid:'Actor.world',damage:10,damageType:'Energy',result:'Hit'}];
    await click(env,jqEl({type:'damage',summaries,messageId:'gone-msg'}));
    assert.equal(env.applied.length,0);
    assert.equal(env.notes.errors.length,1);
    assert.match(env.notes.errors[0],/no longer exists/);
}
// Live card: message present in the collection -> applies normally.
{
    const env=makeApplyEnv();
    env.messages.add({id:'live-msg'});
    const summaries=[{uuid:'Actor.world',damage:10,damageType:'Energy',result:'Hit'}];
    await click(env,jqEl({type:'damage',summaries,messageId:'live-msg'}));
    assert.deepEqual(env.applied.map(a=>[a[0],a[2].damage]),[['World',10]]);
    assert.deepEqual(env.notes,{errors:[],warns:[]});
}
// A target that cannot be found is reported, and the rest still land
// (the old code skipped it with a bare continue -- no signal at all).
{
    const env=makeApplyEnv();
    const summaries=[{uuid:'Actor.world',damage:10,damageType:'Energy',result:'Hit'},
                     {uuid:'Actor.gone',damage:10,damageType:'Energy',result:'Hit'}];
    await click(env,jqEl({type:'damage',summaries}));
    assert.deepEqual(env.applied.map(a=>a[0]),['World']);
    assert.equal(env.notes.warns.length,1);
    assert.match(env.notes.warns[0],/1 target\(s\) on this attack card could not be found/);
}
// No target found at all: both warnings fire, nothing applied.
{
    const env=makeApplyEnv();
    const summaries=[{uuid:'Actor.gone',damage:10,damageType:'Energy',result:'Hit'}];
    await click(env,jqEl({type:'damage',summaries}));
    assert.equal(env.applied.length,0);
    assert.equal(env.notes.warns.length,2);
    assert.match(env.notes.warns[1],/none of this attack card's targets could be found/);
}

// ---------- (2) T21 isOverweight: manual sheet fields AND item weights ----------
const isOverweight=eval('('+seg(actorSrc,'    get isOverweight() {','\n    get cargoCapacity()')
    .replace('get isOverweight()','function()')+')');
const veh=(cargo,derived,type='vehicle')=>({type, system:{vehicle:{cargo}}, cargoCapacity:derived});
// The live-prove case: Cargo 20 vs Capacity 10 typed into the sheet by
// hand, item weights summing to zero (a zero-weight crate) -> FLAG.
assert.equal(isOverweight.call(veh({value:20,capacity:10},{value:0,capacity:'0'})),true);
// Same numbers as strings, as the sheet stores them.
assert.equal(isOverweight.call(veh({value:'20',capacity:'10'},{value:0,capacity:'0'})),true);
// npc-vehicle type flags the same way.
assert.equal(isOverweight.call(veh({value:20,capacity:10},{value:0,capacity:'0'},'npc-vehicle')),true);
// Manual load within or exactly at capacity: no flag (past capacity flags).
assert.equal(isOverweight.call(veh({value:5,capacity:10},{value:0,capacity:'10'})),false);
assert.equal(isOverweight.call(veh({value:10,capacity:10},{value:0,capacity:'10'})),false);
// Item-weight overload against the sheet's capacity: flag.
assert.equal(isOverweight.call(veh({value:0,capacity:10},{value:25,capacity:'10'})),true);
// Capacity known only from attributes (nothing stored): item overload flags.
assert.equal(isOverweight.call(veh({value:null,capacity:null},{value:25,capacity:'10'})),true);
// Item load under the SHEET's capacity does not flag on a larger
// attribute capacity: the sheet's numbers are what the user sees.
assert.equal(isOverweight.call(veh({value:0,capacity:10},{value:5,capacity:'100'})),false);
// No capacity anywhere: never flags.
assert.equal(isOverweight.call(veh({value:0,capacity:0},{value:25,capacity:'0'})),false);
assert.equal(isOverweight.call(veh({value:null,capacity:null},{value:25,capacity:''})),false);
// Non-vehicles never flag, however the fields look.
assert.equal(isOverweight.call(veh({value:20,capacity:10},{value:0,capacity:'0'},'character')),false);
// The sheet warning line still keys on this getter (lane AT pins the
// rendered text); the getter reads the stored cargo fields.
assert.match(actorSrc,/storedCargo = this\.system\?\.vehicle\?\.cargo/);
assert.match(actorSrc,/v14test71: the v14test70 check read ONLY the cargoCapacity getter/);

console.log('lane-au-test PASS');
