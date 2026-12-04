import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash,createHmac} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const bytes=s=>Array.from(Buffer.from(s));
const hmac=(v,k)=>createHmac('sha256',Buffer.from(k)).update(Buffer.from(v)).digest();
function fixture(enabled=true){
  const now=1800000000, token='synthetic-test-only';
  const data=new Map(Object.entries({PROTOCOLX_SESSION_API_ENABLED:String(enabled),PROTOCOLX_BOT_TOKEN:token,PROTOCOLX_DB_ID:'test-db',PROTOCOLX_SESSION_SECRET:'a'.repeat(64)}));
  let locked=false,reads=0,status='active';
  const props={getProperty:k=>data.get(k)??null,setProperty:(k,v)=>data.set(k,v),deleteProperty:k=>data.delete(k),getProperties:()=>Object.fromEntries(data)};
  const lock={tryLock:()=>{if(locked)return false;locked=true;return true},releaseLock:()=>{assert.equal(locked,true);locked=false}};
  const ctx={Date:{now:()=>now*1000},PropertiesService:{getScriptProperties:()=>props},LockService:{getScriptLock:()=>lock},ContentService:{MimeType:{JSON:'application/json'},createTextOutput:s=>({setMimeType:m=>({body:JSON.parse(s),mime:m})})},Utilities:{newBlob:s=>({getBytes:()=>bytes(s)}),DigestAlgorithm:{SHA_256:'SHA_256'},computeDigest:(_,v)=>Array.from(createHash('sha256').update(Buffer.from(v)).digest()),computeHmacSha256Signature:(v,k)=>Array.from(hmac(v,k))},SpreadsheetApp:{openById:id=>{assert.equal(id,'test-db');reads++;const rows=[['telegram_id','username','first_name','last_name','role','status'],['123','test','Test','','trainer',status]];return {getSheetByName:n=>{assert.equal(n,'USERS');return {getLastRow:()=>2,getLastColumn:()=>6,getRange:(r,c,h,w)=>({getValues:()=>rows.slice(r-1,r-1+h).map(x=>x.slice(c-1,c-1+w))})}}}}}};
  for(const name of ['telegram-auth','security-policy','session-api','api'])runInNewContext(readFileSync(new URL('../server/'+name+'.gs',import.meta.url),'utf8'),ctx);
  const fields={auth_date:String(now),user:'{"id":123}'};
  const check=Object.keys(fields).sort().map(k=>k+'='+fields[k]).join('\n');
  const initData=new URLSearchParams({...fields,hash:hmac(bytes(check),hmac(bytes(token),bytes('WebAppData'))).toString('hex')}).toString();
  const request=(action,payload)=>ctx.doPost({postData:{contents:JSON.stringify({action,payload})}}).body;
  return {ctx,data,props,lock,request,login:()=>request('authenticate',{initData}),reads:()=>reads,block:()=>status='blocked'};
}
test('doPost disabled by default, no user lookup',()=>{const f=fixture(false);assert.equal(f.login().ok,false);assert.equal(f.reads(),0)});
test('doPost missing secret denied',()=>{const f=fixture();f.data.delete('PROTOCOLX_SESSION_SECRET');assert.equal(f.login().ok,false);assert.equal(f.reads(),0)});
test('doPost requires session exchange and rejects initial replay',()=>{const f=fixture();const r=f.login();assert.equal(r.ok,true);assert.match(r.session.token,/^[a-f0-9]{64}$/);assert.equal(f.login().ok,false)});
test('doPost session status and logout end-to-end through mocked services',()=>{const f=fixture(),{token}=f.login().session;assert.equal(f.request('session_status',{token,sequence:1}).ok,true);assert.equal(f.request('session_status',{token,sequence:1}).ok,false);assert.equal(f.request('logout',{token,sequence:2}).ok,true);assert.equal(f.request('session_status',{token,sequence:3}).ok,false)});
test('doPost rejects blocked user with existing session',()=>{const f=fixture(),{token}=f.login().session;f.block();assert.equal(f.request('session_status',{token,sequence:1}).ok,false)});
test('doPost malformed event and unsupported action return JSON denial',()=>{const f=fixture();assert.equal(f.ctx.doPost(null).mime,'application/json');assert.equal(f.ctx.doPost(null).body.ok,false);assert.equal(f.request('unknown',{}).ok,false);assert.equal(f.reads(),0)});
test('doPost storage failure does not issue session',()=>{const f=fixture();f.props.setProperty=()=>{throw Error('quota')};assert.equal(f.login().ok,false);assert.equal(f.lock.tryLock(),true);f.lock.releaseLock()});
