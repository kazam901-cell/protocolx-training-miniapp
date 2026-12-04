import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
const ctx={};
for(const name of ['security-policy','invitation-transaction'])runInNewContext(readFileSync(new URL('../server/'+name+'.gs',import.meta.url),'utf8'),ctx);
const now=1800000000,token='a'.repeat(64),digest=s=>createHash('sha256').update(s).digest('hex');
function fixture(){
 let state={invitations:[{tokenHash:digest(token),trainerId:'101',expiresAt:now+100,status:'pending'}],relationships:[]};
 const users={'101':{telegram_id:'101',role:'trainer',status:'active'},'201':{telegram_id:'201',role:'athlete',status:'active'}};
 const deps={enabled:true,policy:()=>true,digest,lookupUser:id=>users[id],store:{transact(fn){const {record,result}=fn(state);state=record;return result;}}};
 const input={token,now,actor:{id:'201',role:'athlete'}};
 return {deps,input,users,get state(){return state},run:()=>ctx.pxAcceptInvitationDraft(input,deps)};
}
test('disabled by default',()=>{const f=fixture();delete f.deps.enabled;assert.equal(f.run().ok,false)});
test('missing or denying policy fails closed',()=>{const f=fixture();delete f.deps.policy;assert.equal(f.run().ok,false);f.deps.policy=()=>false;assert.equal(f.run().ok,false);assert.equal(f.state.relationships.length,0)});
test('atomic model commits consumption and link together',()=>{const f=fixture();assert.equal(f.run().ok,true);assert.equal(f.state.invitations[0].status,'used');assert.equal(f.state.relationships[0].athleteId,'201');assert.equal(f.run().ok,false);assert.equal(f.state.relationships.length,1)});
test('wrong token denied',()=>{const f=fixture();f.input.token='b'.repeat(64);assert.equal(f.run().ok,false)});
test('expiry boundary denied',()=>{const f=fixture();f.input.now=now+100;assert.equal(f.run().ok,false)});
test('blocked trainer or athlete denied',()=>{for(const id of ['101','201']){const f=fixture();f.users[id].status='blocked';assert.equal(f.run().ok,false)}});
test('wrong role denied',()=>{const f=fixture();f.input.actor.role='trainer';assert.equal(f.run().ok,false)});
test('duplicate invitation denied',()=>{const f=fixture();f.state.invitations.push({...f.state.invitations[0]});assert.equal(f.run().ok,false)});
test('existing pair denied without consuming',()=>{const f=fixture();f.state.relationships.push({trainerId:'101',athleteId:'201',status:'inactive'});assert.equal(f.run().ok,false);assert.equal(f.state.invitations[0].status,'pending')});
test('failed commit leaves original state intact in atomic test adapter',()=>{const f=fixture(),before=JSON.stringify(f.state);f.deps.store.transact=fn=>{fn(f.state);throw Error('commit failure')};assert.equal(f.run().ok,false);assert.equal(JSON.stringify(f.state),before)});
test('policy exception leaves state intact',()=>{const f=fixture();f.deps.policy=()=>{throw Error('policy')};assert.equal(f.run().ok,false);assert.equal(f.state.relationships.length,0)});
