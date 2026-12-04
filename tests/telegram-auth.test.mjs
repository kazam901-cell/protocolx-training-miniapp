import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHmac} from 'node:crypto';
import {runInNewContext} from 'node:vm';
const hmac=(value,key)=>createHmac('sha256',Buffer.from(key)).update(Buffer.from(value)).digest();
const ctx={Utilities:{
  newBlob:s=>({getBytes:()=>Array.from(Buffer.from(s,'utf8'),b=>b>127?b-256:b)}),
  computeHmacSha256Signature:(value,key)=>Array.from(hmac(value,key),b=>b>127?b-256:b)
}};
runInNewContext(readFileSync(new URL('../server/telegram-auth.gs',import.meta.url),'utf8'),ctx);
const now=1800000000, token='synthetic-token-not-a-real-secret';
const sign=(fields,secret=token)=>{
  const check=Object.keys(fields).sort().map(k=>k+'='+fields[k]).join('\n');
  const hash=hmac(Buffer.from(check),hmac(Buffer.from(secret),Buffer.from('WebAppData'))).toString('hex');
  return new URLSearchParams({...fields,hash}).toString();
};
const fields={auth_date:String(now),user:JSON.stringify({id:123456789,first_name:'Тест + &'}),query_id:'test',signature:'test-signature'};
const verify=raw=>ctx.verifyTelegramInitData(raw,token,now);
test('valid signed Unicode payload',()=>{assert.equal(verify(sign(fields)).telegram_id,'123456789')});
test('reordered parameters',()=>{assert.equal(verify(sign(fields).split('&').reverse().join('&')).ok,true)});
test('wrong bot token',()=>assert.equal(verify(sign(fields,'wrong')).ok,false));
test('modified identity',()=>{const p=new URLSearchParams(sign(fields));p.set('user','{"id":999}');assert.equal(verify(p.toString()).ok,false)});
test('duplicate field',()=>assert.equal(verify(sign(fields)+'&auth_date='+now).ok,false));
test('duplicate decoded key',()=>assert.equal(verify(sign(fields)+'&%75ser=x').ok,false));
test('invalid percent encoding',()=>assert.equal(verify(sign(fields)+'&x=%ZZ').ok,false));
test('missing hash',()=>assert.equal(verify(new URLSearchParams(fields).toString()).ok,false));
test('empty payload',()=>assert.equal(verify('').ok,false));
test('expired data',()=>assert.equal(verify(sign({...fields,auth_date:String(now-901)})).ok,false));
test('future data',()=>assert.equal(verify(sign({...fields,auth_date:String(now+31)})).ok,false));
test('age boundary',()=>assert.equal(verify(sign({...fields,auth_date:String(now-900)})).ok,true));
test('invalid JSON',()=>assert.equal(verify(sign({...fields,user:'bad'})).ok,false));
test('unsafe numeric ID',()=>assert.equal(verify(sign({...fields,user:'{"id":9007199254740992}'})).ok,false));
test('zero ID',()=>assert.equal(verify(sign({...fields,user:'{"id":0}'})).ok,false));
test('line injection',()=>assert.equal(verify(sign({...fields,query_id:'x\nuser=y'})).ok,false));
const row={telegram_id:'123456789',role:'trainer',status:'active',first_name:'Test'};
const login=(lookup,raw=sign(fields))=>ctx.authenticateTelegramUser(raw,token,lookup,now);
test('trusted role overrides signed user role',()=>assert.equal(login(()=>row,sign({...fields,user:'{"id":123456789,"role":"athlete"}'})).user.role,'trainer'));
test('unknown user denied',()=>assert.equal(login(()=>null).ok,false));
test('blocked user denied',()=>assert.equal(login(()=>({...row,status:'blocked'})).ok,false));
test('invalid role denied',()=>assert.equal(login(()=>({...row,role:'admin'})).ok,false));
test('wrong database identity denied',()=>assert.equal(login(()=>({...row,telegram_id:'999'})).ok,false));
test('database failure denied',()=>assert.equal(login(()=>{throw Error('test')}).ok,false));
test('invalid signature never queries database',()=>{let calls=0;assert.equal(login(()=>{calls++;return row},sign(fields,'wrong')).ok,false);assert.equal(calls,0)});
