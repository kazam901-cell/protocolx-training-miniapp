import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Load the exact browser modules as ES modules without changing the app's package type.
const load = async name => 'data:text/javascript;base64,' + Buffer.from(await readFile(new URL('../js/'+name+'.js', import.meta.url))).toString('base64');
const authUrl = await load('auth');
const auth = await import(authUrl);
const routerSource = await readFile(new URL('../js/router.js',import.meta.url),'utf8');
const router = await import('data:text/javascript;base64,'+Buffer.from(routerSource.replace('"./auth.js"',JSON.stringify(authUrl))).toString('base64'));
const api = await import(await load('api'));
const user = role => ({telegram_id:'123456789',role,status:'active',first_name:'Test'});
const login = role => auth.authenticate(async () => ({ok:true,user:user(role)}));
test.beforeEach(() => {
  globalThis.window = {Telegram:{WebApp:{initData:'synthetic-test-only'}}};
  auth.resetAuthState();
  router.resetRouter();
});
test('missing Telegram data fails closed',async()=>{
  window.Telegram.WebApp.initData='';
  assert.equal((await login('trainer')).status,'unavailable');
  assert.equal(auth.isAuthenticated(),false);
});
test('missing verifier fails closed',async()=>{
  assert.equal((await auth.authenticate()).status,'unavailable');
});
test('denied server response never authorizes',async()=>{
  assert.equal((await auth.authenticate(async()=>({ok:false,user:user('trainer')}))).status,'denied');
  assert.equal(auth.getCurrentUser(),null);
});
for (const invalid of [{role:'admin'},{status:'blocked'},{telegram_id:'0'},{telegram_id:123},{telegram_id:'1e3'}]){
  test('invalid server identity '+JSON.stringify(invalid),async()=>{
    assert.equal((await auth.authenticate(async()=>({ok:true,user:{...user('trainer'),...invalid}}))).status,'denied');
    assert.equal(auth.isAuthenticated(),false);
  });
}
test('network error fails closed',async()=>{
  assert.equal((await auth.authenticate(async()=>{throw Error('test')})).status,'error');
  assert.equal(auth.getCurrentRole(),null);
});
test('late response cannot revive reset session',async()=>{
  let resolve;
  const pending=auth.authenticate(()=>new Promise(r=>resolve=r));
  auth.resetAuthState();
  resolve({ok:true,user:user('trainer')});
  await pending;
  assert.equal(auth.isAuthenticated(),false);
});
test('older authentication cannot override newer identity',async()=>{
  let resolve;
  const pending=auth.authenticate(()=>new Promise(r=>resolve=r));
  await login('athlete');
  resolve({ok:true,user:user('trainer')});
  await pending;
  assert.equal(auth.getCurrentRole(),'athlete');
});
for(const role of ['trainer','athlete']){
  test(role+' routes are restricted to own role',async()=>{
    await login(role);
    assert.equal(router.initializeRouter(()=>{}).currentRoute,role+'/home');
    const items=router.getNavigationItems();
    assert.equal(items.length,4);
    assert.ok(items.every(x=>x.route.startsWith(role+'/')));
    const other=role==='trainer'?'athlete':'trainer';
    assert.equal(router.canAccessRoute(other+'/home'),false);
    assert.equal(router.navigate(other+'/home').status,'denied');
    assert.equal(router.getCurrentRoute(),null);
  });
}
test('logout hides prior route and navigation',async()=>{
  await login('trainer');
  router.initializeRouter(()=>{});
  auth.resetAuthState();
  assert.equal(router.getCurrentRoute(),null);
  assert.deepEqual(router.getNavigationItems(),[]);
});
test('unconfigured API rejects without network',async()=>{
  assert.equal(api.isApiConfigured(),false);
  await assert.rejects(api.verifyTelegramAuth('test'),{code:'API_NOT_CONFIGURED'});
});
test('API validates invalid action, payload and empty initData',async()=>{
  await assert.rejects(api.apiRequest('unknown'),{code:'INVALID_ACTION'});
  await assert.rejects(api.apiRequest('authenticate',[]),{code:'INVALID_PAYLOAD'});
  await assert.rejects(api.verifyTelegramAuth(' '),{code:'INVALID_INIT_DATA'});
});
