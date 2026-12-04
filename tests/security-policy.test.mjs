import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const ctx={};
runInNewContext(readFileSync(new URL('../server/security-policy.gs',import.meta.url),'utf8'),ctx);
const now=1800000000, token='a'.repeat(64), id='123456789';
const digest=t=>createHash('sha256').update(t).digest('hex');
const user={telegram_id:id,role:'trainer',status:'active'};
function fixture(){
  const records=new Map();
  const store={transact(key,fn){const {record,result}=fn(records.get(key)||null);if(record===null)records.delete(key);else records.set(key,record);return result}};
  return {records,store,create:()=>ctx.pxCreateSession(user,store,digest,()=>token,now),
    authorize:(sequence,time=now,lookup=()=>user,t=token)=>ctx.pxAuthorizeSession(t,sequence,store,digest,lookup,time)};
}
test('session has absolute expiry and stores only digest',()=>{const f=fixture(),r=f.create();assert.equal(r.ok,true);assert.equal(r.expires,now+28800);assert.equal(f.records.has('session:'+digest(token)),true);assert.equal(JSON.stringify([...f.records]).includes(token),false)});
test('collision denied',()=>{const f=fixture();f.create();assert.equal(f.create().ok,false)});
test('invalid user denied',()=>{const f=fixture();assert.equal(ctx.pxCreateSession({...user,status:'blocked'},f.store,digest,()=>token,now).ok,false)});
test('invalid generated token denied',()=>{const f=fixture();assert.equal(ctx.pxCreateSession(user,f.store,digest,()=> 'weak',now).ok,false)});
test('valid session returns trusted actor',()=>{const f=fixture();f.create();assert.equal(f.authorize(1).actor.role,'trainer')});
test('unknown token denied',()=>{const f=fixture();f.create();assert.equal(f.authorize(1,now,()=>user,'b'.repeat(64)).ok,false)});
test('duplicate and out-of-order sequences denied',()=>{const f=fixture();f.create();assert.equal(f.authorize(2).ok,true);assert.equal(f.authorize(2).ok,false);assert.equal(f.authorize(1).ok,false);assert.equal(f.authorize(3).ok,true)});
test('invalid sequence denied',()=>{const f=fixture();f.create();for(const n of [0,-1,1.5,'1',Infinity])assert.equal(f.authorize(n).ok,false)});
test('expiry boundary denied',()=>{const f=fixture();f.create();assert.equal(f.authorize(1,now+28799).ok,true);assert.equal(f.authorize(2,now+28800).ok,false)});
test('role change invalidates access',()=>{const f=fixture();f.create();assert.equal(f.authorize(1,now,()=>({...user,role:'athlete'})).ok,false)});
test('disabled user denied',()=>{const f=fixture();f.create();assert.equal(f.authorize(1,now,()=>({...user,status:'blocked'})).ok,false)});
test('wrong lookup identity denied',()=>{const f=fixture();f.create();assert.equal(f.authorize(1,now,()=>({...user,telegram_id:'999'})).ok,false)});
test('revocation denies further requests',()=>{const f=fixture();f.create();assert.equal(ctx.pxRevokeSession(token,f.store,digest).ok,true);assert.equal(f.authorize(1).ok,false)});
test('storage exception fails closed',()=>{const f=fixture();f.store.transact=()=>{throw Error('offline')};assert.equal(f.create().ok,false);assert.equal(f.authorize(1).ok,false);assert.equal(ctx.pxRateLimit(id,f.store,now).ok,false)});
test('limiter denies 61st request and resets next window',()=>{const f=fixture();for(let i=0;i<60;i++)assert.equal(ctx.pxRateLimit(id,f.store,now).ok,true);assert.equal(ctx.pxRateLimit(id,f.store,now).ok,false);assert.equal(ctx.pxRateLimit(id,f.store,now+60).ok,true)});
test('rate buckets isolated by identity',()=>{const f=fixture();for(let i=0;i<60;i++)ctx.pxRateLimit(id,f.store,now);assert.equal(ctx.pxRateLimit('999',f.store,now).ok,true)});
test('athlete reads own data only',()=>{const actor={id,role:'athlete'};assert.equal(ctx.pxCanReadAthlete(actor,id),true);assert.equal(ctx.pxCanReadAthlete(actor,'999'),false)});
test('trainer requires exact active link',()=>{const actor={id,role:'trainer'},link={trainerId:id,athleteId:'999',status:'active'};assert.equal(ctx.pxCanReadAthlete(actor,'999',()=>link),true);for(const l of [null,{...link,status:'inactive'},{...link,trainerId:'888'},{...link,athleteId:'888'}])assert.equal(ctx.pxCanReadAthlete(actor,'999',()=>l),false)});
test('unknown role and lookup exception denied',()=>{assert.equal(ctx.pxCanReadAthlete({id,role:'admin'},id),false);assert.equal(ctx.pxCanReadAthlete({id,role:'trainer'},'999',()=>{throw Error('offline')}),false)});
