import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHmac} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const hmac=(v,k)=>createHmac('sha256',Buffer.from(k)).update(Buffer.from(v)).digest();
const bytes=s=>Array.from(Buffer.from(s,'utf8'));
const token='synthetic-token-not-a-real-secret', now=1800000000;
const header=['telegram_id','username','first_name','last_name','role','status'];
const user=[123456789,'test','Test','','trainer','active'];
let rows, reads, ctx;
test.beforeEach(()=>{
  rows=[header,user];reads=0;
  ctx={Utilities:{newBlob:s=>({getBytes:()=>bytes(s)}),computeHmacSha256Signature:(v,k)=>Array.from(hmac(v,k))},
    SpreadsheetApp:{openById:id=>{assert.equal(id,'synthetic-db');reads++;return {getSheetByName:n=>{
      assert.equal(n,'USERS');return {getLastRow:()=>rows.length,getLastColumn:()=>rows[0].length,
        getRange:(r,c,h,w)=>({getValues:()=>rows.slice(r-1,r-1+h).map(x=>x.slice(c-1,c-1+w))})};
    }}}}};
  for(const name of ['telegram-auth.gs','api.gs'])runInNewContext(readFileSync(new URL('../server/'+name,import.meta.url),'utf8'),ctx);
});
const signed=()=>{
  const f={auth_date:String(now),user:JSON.stringify({id:123456789})};
  const check=Object.keys(f).sort().map(k=>k+'='+f[k]).join('\n');
  return new URLSearchParams({...f,hash:hmac(bytes(check),hmac(bytes(token),bytes('WebAppData'))).toString('hex')}).toString();
};
const config=()=>({botToken:token,dbId:'synthetic-db'});
const body=()=>JSON.stringify({action:'authenticate',payload:{initData:signed()}});
const request=(b=body(),c=config)=>ctx.handleProtocolXAuthRequest(b,c,ctx.lookupProtocolXUser,now);
test('valid request returns database role and canonical numeric ID',()=>{const r=request();assert.equal(r.ok,true);assert.equal(r.user.telegram_id,'123456789');assert.equal(r.user.role,'trainer');assert.equal(reads,1)});
test('string IDs are supported',()=>{rows=[header,['123456789',...user.slice(1)]];assert.equal(request().ok,true)});
test('duplicate IDs denied including mixed types',()=>{rows=[header,user,['123456789',...user.slice(1)]];assert.equal(request().ok,false)});
test('duplicate required header denied',()=>{rows=[[...header,'role'],[...user,'athlete']];assert.equal(request().ok,false)});
test('missing required header denied',()=>{rows=[header.slice(0,-1),user.slice(0,-1)];assert.equal(request().ok,false)});
test('unknown user denied',()=>{rows=[header,[999,...user.slice(1)]];assert.equal(request().ok,false)});
test('inactive account denied',()=>{rows=[header,[...user.slice(0,-1),'blocked']];assert.equal(request().ok,false)});
test('invalid signature causes no sheet access',()=>{assert.equal(request(JSON.stringify({action:'authenticate',payload:{initData:'user=bad'}})).ok,false);assert.equal(reads,0)});
test('unknown action denied before database access',()=>{assert.equal(request('{"action":"delete","payload":{}}').ok,false);assert.equal(reads,0)});
test('malformed body denied',()=>{assert.equal(request('{').ok,false);assert.equal(request('null').ok,false);assert.equal(reads,0)});
test('missing configuration denied',()=>{assert.equal(request(body(),()=>null).ok,false);assert.equal(reads,0)});
test('payload role cannot override database role',()=>{const b=JSON.parse(body());b.payload.role='athlete';assert.equal(request(JSON.stringify(b)).user.role,'trainer')});
test('oversized request denied without reads',()=>{assert.equal(request('x'.repeat(32769)).ok,false);assert.equal(reads,0)});
