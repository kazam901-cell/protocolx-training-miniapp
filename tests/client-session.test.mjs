import test from 'node:test';
import assert from 'node:assert/strict';
import {createSessionClient} from '../js/session.js';
const user={telegram_id:'123',role:'trainer',status:'active'};
const token='a'.repeat(64), response={ok:true,user,session:{token,expires:200}};
const actor={ok:true,actor:{id:'123',role:'trainer'}};
function fixture(){let time=100,invalid=0;const calls=[];const c=createSessionClient(async(a,p)=>{calls.push([a,p]);return a==='authenticate'?response:a==='logout'?{ok:true}:actor},()=>time,()=>invalid++);return {c,calls,expire:()=>time=200,invalid:()=>invalid};}
test('login strips bearer from response',async()=>{const {c}=fixture();assert.deepEqual(await c.login('test'),{ok:true,user});assert.equal(c.isActive(),true)});
test('concurrent requests are serialized with increasing sequence',async()=>{const {c,calls}=fixture();await c.login('test');await Promise.all([c.check(),c.check(),c.check()]);assert.deepEqual(calls.slice(1).map(x=>x[1].sequence),[1,2,3])});
test('expiry prevents network call',async()=>{const f=fixture();await f.c.login('test');f.expire();assert.equal((await f.c.check()).ok,false);assert.equal(f.calls.length,1);assert.equal(f.invalid(),1)});
test('logout clears state and rejects queued follow-up',async()=>{const f=fixture();await f.c.login('test');const a=f.c.logout(),b=f.c.check();assert.equal((await a).ok,true);assert.equal((await b).ok,false);assert.equal(f.c.isActive(),false);assert.equal(f.calls.length,2)});
test('late login cannot revive cleared session',async()=>{let resolve;const c=createSessionClient(()=>new Promise(r=>resolve=r),()=>100);const p=c.login('test');c.clear();resolve(response);assert.equal((await p).ok,false);assert.equal(c.isActive(),false)});
test('wrong actor invalidates session',async()=>{const c=createSessionClient(async a=>a==='authenticate'?response:{ok:true,actor:{id:'999',role:'trainer'}},()=>100);await c.login('test');assert.equal((await c.check()).ok,false);assert.equal(c.isActive(),false)});
test('network error invalidates session',async()=>{const c=createSessionClient(async a=>{if(a==='authenticate')return response;throw Error('offline')},()=>100);await c.login('test');await assert.rejects(c.check());assert.equal(c.isActive(),false)});
test('invalid session response denied',async()=>{const c=createSessionClient(async()=>({...response,session:{token:'bad',expires:200}}),()=>100);assert.equal((await c.login('test')).ok,false);assert.equal(c.isActive(),false)});
