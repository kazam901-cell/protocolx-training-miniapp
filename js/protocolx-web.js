/* =====================================================
   PROTOCOLX TRAINING — TELEGRAM MINI APP ADAPTER
   Visual & Functional port from protocolx-test
   ===================================================== */
const PX_LOCAL_KEY = 'pxMiniAppLocalState:v1';
const PX_LOCAL_FOODS = [
  { code: 'local-chicken', name: 'Куриная грудка (филе)', kcal: 113, protein: 23.6, fat: 1.9, carbs: 0.4, source: 'manual' },
  { code: 'local-rice', name: 'Рис отварной', kcal: 130, protein: 2.7, fat: 0.3, carbs: 28.2, source: 'manual' },
  { code: 'local-oats', name: 'Овсяные хлопья', kcal: 352, protein: 12.3, fat: 6.1, carbs: 59.5, source: 'manual' },
  { code: 'local-egg', name: 'Яйцо куриное', kcal: 157, protein: 12.7, fat: 11.5, carbs: 0.7, source: 'manual' },
  { code: 'local-curd', name: 'Творог 5%', kcal: 121, protein: 17.2, fat: 5.0, carbs: 1.8, source: 'manual' },
  { code: 'local-salmon', name: 'Лосось / сёмга', kcal: 208, protein: 20.0, fat: 13.4, carbs: 0.0, source: 'manual' },
  { code: 'local-banana', name: 'Банан', kcal: 89, protein: 1.1, fat: 0.3, carbs: 22.8, source: 'manual' },
  { code: 'local-whey', name: 'Сывороточный протеин', kcal: 380, protein: 78.0, fat: 5.0, carbs: 6.0, source: 'manual' }
];

function pxInitTelegram() {
  const tg = window.Telegram && window.Telegram.WebApp;
  if (!tg) return null;
  try { if (typeof tg.ready === 'function') tg.ready(); } catch (e) {}
  try { if (typeof tg.expand === 'function') tg.expand(); } catch (e) {}
  try { if (typeof tg.requestFullscreen === 'function') tg.requestFullscreen(); } catch (e) {}
  try { if (typeof tg.disableVerticalSwipes === 'function') tg.disableVerticalSwipes(); } catch (e) {}
  try { if (typeof tg.setHeaderColor === 'function') tg.setHeaderColor('#0B0D09'); } catch (e) {}
  try { if (typeof tg.setBackgroundColor === 'function') tg.setBackgroundColor('#0B0D09'); } catch (e) {}
  return tg;
}

const pxTelegramApp = pxInitTelegram();

function pxGetTelegramInitData() {
  const tg = (window.Telegram && window.Telegram.WebApp) || pxTelegramApp;
  if (tg && typeof tg.initData === 'string' && tg.initData.trim()) return tg.initData;
  try {
    const h = window.location.hash.replace(/^#/, '');
    const fromHash = new URLSearchParams(h).get('tgWebAppData');
    if (fromHash) return fromHash;
    const fromSearch = new URLSearchParams(window.location.search).get('tgWebAppData');
    if (fromSearch) return fromSearch;
  } catch (e) {}
  return '';
}

function pxUseRemoteApi() {
  const h = window.location.hostname;
  return h !== '127.0.0.1' && h !== 'localhost' && window.location.protocol.startsWith('http');
}

function pxGetTelegramUserName() {
  const u = pxTelegramApp && pxTelegramApp.initDataUnsafe && pxTelegramApp.initDataUnsafe.user;
  if (!u) return '';
  return [u.first_name, u.last_name].filter(Boolean).join(' ').trim() || u.username || '';
}

function pxReadLocalStore() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(PX_LOCAL_KEY) || 'null'); } catch (e) { raw = null; }
  const tgName = pxGetTelegramUserName();
  if (raw && raw.version === 1 && Array.isArray(raw.users) && raw.clients) {
    if (tgName && raw.clients['athlete-1']) {
      const u = raw.users.find(x => x.id === 'athlete-1');
      if (u && (u.name === 'Атлет' || u.name === tgName)) u.name = tgName;
    }
    return raw;
  }
  const athleteName = tgName || 'Атлет';
  const fresh = {
    version: 1,
    activeRole: new URLSearchParams(window.location.search).get('role') === 'trainer' ? 'trainer' : 'client',
    users: [
      { id: 'trainer-1', name: 'Тренер ProtocolX', role: 'trainer', active: true, trainer: 'trainer-1' },
      { id: 'athlete-1', name: athleteName, role: 'client', active: true, trainer: 'trainer-1' }
    ],
    clients: {
      'athlete-1': {
        trainer: { id: 'trainer-1', name: 'Тренер ProtocolX' },
        config: { plan: JSON.parse(JSON.stringify(originalPlan)), custom: [], notes: {} },
        coach: true,
        history: {},
        athleteMeasurements: { measurements: [], goals: [] },
        profile: {},
        nutrition: { goal: { kcal: 2200, protein: 160, fat: 70, carbs: 230, tolerance: 5 }, days: {} }
      }
    }
  };
  try { localStorage.setItem(PX_LOCAL_KEY, JSON.stringify(fresh)); } catch (e) {}
  return fresh;
}

function pxWriteLocalStore(store) {
  try { localStorage.setItem(PX_LOCAL_KEY, JSON.stringify(store)); } catch (e) {}
}

function pxBuildWeekSummary(nData, endDate) {
  const out = [];
  const base = new Date(endDate + 'T12:00:00Z');
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const dayObj = nData.days[ds] || { date: ds, entries: [], closed: false, comment: '', revision: 1 };
    const total = { kcal: 0, protein: 0, fat: 0, carbs: 0 };
    for (const e of dayObj.entries || []) {
      total.kcal += (e.food.kcal || 0) * (e.amount || 0) / 100;
      total.protein += (e.food.protein || 0) * (e.amount || 0) / 100;
      total.fat += (e.food.fat || 0) * (e.amount || 0) / 100;
      total.carbs += (e.food.carbs || 0) * (e.amount || 0) / 100;
    }
    out.push({ date: ds, count: (dayObj.entries || []).length, closed: !!dayObj.closed, total });
  }
  return out;
}

function pxLocalRpc(name, args) {
  const store = pxReadLocalStore();
  const cid = clientId || 'athlete-1';
  const ensureClient = (id) => {
    if (!store.clients[id]) {
      store.clients[id] = {
        trainer: { id: 'trainer-1', name: 'Тренер ProtocolX' },
        config: { plan: JSON.parse(JSON.stringify(originalPlan)), custom: [], notes: {} },
        coach: true,
        history: {},
        athleteMeasurements: { measurements: [], goals: [] },
        profile: {},
        nutrition: { goal: null, days: {} }
      };
    }
    return store.clients[id];
  };
  const cData = ensureClient(cid);
  const today = dateStr(new Date());

  switch (name) {
    case 'bootstrap': {
      const meUser = store.activeRole === 'trainer'
        ? store.users.find(u => u.role === 'trainer') || store.users[0]
        : store.users.find(u => u.id === 'athlete-1') || store.users.find(u => u.role === 'client');
      const aData = ensureClient(meUser.id);
      return {
        me: meUser,
        users: store.users,
        url: window.location.href.split('#')[0],
        clientData: meUser.role === 'client' ? aData : null
      };
    }
    case 'loadV3':
      return ensureClient(args[1] || cid);
    case 'saveTrainingV3': {
      const k = args[1], snap = args[2];
      cData.history[k] = snap;
      pxWriteLocalStore(store);
      return { ok: true };
    }
    case 'saveConfigV3': {
      cData.config = args[1];
      pxWriteLocalStore(store);
      return cData.config;
    }
    case 'measurement': {
      const entry = args[1];
      cData.athleteMeasurements.measurements.unshift({ ...entry, id: 'm-' + Date.now(), createdAt: new Date().toISOString() });
      pxWriteLocalStore(store);
      return { athleteMeasurements: cData.athleteMeasurements };
    }
    case 'goal': {
      const entry = args[1];
      cData.athleteMeasurements.goals.unshift({ ...entry, id: 'g-' + Date.now(), createdAt: new Date().toISOString() });
      pxWriteLocalStore(store);
      return { athleteMeasurements: cData.athleteMeasurements };
    }
    case 'profile': {
      cData.profile = { ...(cData.profile || {}), ...(args[1] || {}) };
      pxWriteLocalStore(store);
      return { ok: true, profile: cData.profile };
    }
    case 'create': {
      const newName = args[1], role = args[2] || 'client', trainerId = args[3] || 'trainer-1';
      const id = (role === 'trainer' ? 'trainer-' : 'athlete-') + Date.now();
      store.users.push({ id, name: newName, role, active: true, trainer: trainerId });
      if (role === 'client') ensureClient(id);
      pxWriteLocalStore(store);
      const token = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      return { id, token, users: store.users };
    }
    case 'manage': {
      const id = args[1], action = args[2], value = args[3];
      const idx = store.users.findIndex(u => u.id === id);
      if (idx !== -1) {
        if (action === 'active') store.users[idx].active = !!value;
        if (action === 'assign') store.users[idx].trainer = value;
        if (action === 'delete') store.users.splice(idx, 1);
      }
      pxWriteLocalStore(store);
      const token = action === 'rotate'
        ? Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
        : null;
      return { users: store.users, token };
    }
    case 'copy': {
      const fromId = args[1], toId = args[2];
      const srcClient = ensureClient(fromId), dstClient = ensureClient(toId);
      dstClient.config = JSON.parse(JSON.stringify(srcClient.config));
      pxWriteLocalStore(store);
      return { ok: true };
    }
    case 'nutritionLoad': {
      const date = args[1] || today;
      const nData = cData.nutrition || { goal: null, days: {} };
      const dayObj = nData.days[date] || { date, entries: [], closed: false, comment: '', revision: 1 };
      return { today, day: dayObj, goal: nData.goal, week: pxBuildWeekSummary(nData, date) };
    }
    case 'nutritionSave': {
      const date = args[1] || today, action = args[2], payload = args[3] || {}, requestId = args[5];
      if (!cData.nutrition) cData.nutrition = { goal: null, days: {} };
      const nData = cData.nutrition;
      if (!nData.days[date]) nData.days[date] = { date, entries: [], closed: false, comment: '', revision: 1 };
      const dayObj = nData.days[date];
      if (action === 'add') {
        dayObj.entries.push({ id: requestId || ('f-' + Date.now()), meal: payload.meal, food: payload.food, amount: payload.amount, unit: payload.unit });
      } else if (action === 'edit') {
        const idx = dayObj.entries.findIndex(x => x.id === payload.id);
        if (idx !== -1) dayObj.entries[idx] = { ...dayObj.entries[idx], ...payload };
      } else if (action === 'remove') {
        dayObj.entries = dayObj.entries.filter(x => x.id !== payload.id);
      } else if (action === 'goal') {
        nData.goal = payload;
      } else if (action === 'comment') {
        dayObj.comment = payload.text || '';
      } else if (action === 'reopen') {
        dayObj.closed = false;
      }
      dayObj.revision = (dayObj.revision || 1) + 1;
      pxWriteLocalStore(store);
      return { today, day: dayObj, goal: nData.goal, week: pxBuildWeekSummary(nData, date) };
    }
    case 'nutritionSearch': {
      const q = String(args[1] || '').trim().toLowerCase();
      const items = PX_LOCAL_FOODS.filter(f => !q || f.name.toLowerCase().includes(q));
      return { items };
    }
    default:
      throw Error('Неизвестный запрос: ' + name);
  }
}


const originalPlan=[{title:'Спина + дельты (средние и задние)',e:[[['Подтягивания',3,'max']],[['Тяга верхнего блока',4,'15']],[['Тяга гантели',3,'15']],[['Жим сидя в тренажёре',3,'12']],[['Махи в стороны',3,'20'],['Махи на заднюю дельту',3,'20']],[['Пресс — жук',3,'10'],['Боковая планка',3,'45','сек']]]},{title:'Ягодицы + спина',e:[[['Разведение',4,'15–20']],[['Лягушка',4,'15']],[['Сгибания',3,'15'],['Румынская тяга',3,'15']],[['Подтягивания',3,'max']],[['Горизонтальная тяга',3,'15']],[['Пуловер',2,'15']]]},{title:'Ноги',e:[[['Разведение',4,'15–20']],[['Присед плие (как становая)',3,'15',null,'Медленное подконтрольное опускание']],[['Выпады',3,'12']],[['Ягодичный мостик',4,'12']],[['Румынская тяга',3,'15']],[['Пресс',3,'10'],['Планка',3,'60','сек']]]}];
const $=id=>document.getElementById(id), clone=x=>JSON.parse(JSON.stringify(x));
const now=new Date(),dateStr=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');$('date').value=dateStr(now);
let me=null,users=[],clientId='',clientName='',switching=false,operations=0;let athletePreview=false,selfAthleteMode=false;let athleteMeasurements={measurements:[],goals:[]},athleteEntryBusy=false,athleteRetry=null;
let db={},base={},pending={},config={plan:null,custom:[],notes:{}},configBase='',draft=null,coach=false,password='',day=0,busy=false,timer,interval,view='training',target=null,cacheKey='',localOK=true,exerciseNames=[];
const key=()=> $('date').value+'|'+day, session=()=>db[key()]||{sets:{},finished:false};
const planFor=(k,s)=>s?.plan||((s&&clientId==='darya'?originalPlan:(config.plan||[]))[+k.split('|')[1]])||{title:'Нет программы',e:[]};
const activeDays=()=> (config.plan||[]).map((p,i)=>({p,i})).filter(x=>!x.p.archived).sort((a,b)=>(a.p.order??a.i)-(b.p.order??b.i)).map(x=>x.i);
function activePlan(){return db[key()]?planFor(key(),db[key()]):activeDays().includes(day)?newPlan(planFor(key(),null)):{title:'Нет активной программы',e:[]}}
function inferred(name){if(/^(Тяга гантели$|Тяга блока одной рукой|Разгибание одной руки|Разгибание руки из-за головы|Концентрированные сгибания|Махи в сторону на нижнем блоке|Отведение руки в кроссовере)/i.test(name)||/одной рукой|по одной руке/i.test(name))return 'arm';if(/выпад|одной ног|одной ноги|отведение ноги|зашагивания|пожарный гидрант|ракушка|отведение бедра/i.test(name))return 'leg';return ''}
function newPlan(p){let c=clone(p);for(let g of c.e)for(let a of g)if(a[5]===undefined)a[5]=library().find(x=>x.name===a[0])?.mode??inferred(a[0]);return c}
function sides(mode){return mode==='arm'?[['L','Левая рука'],['R','Правая рука']]:mode==='leg'?[['L','Левая нога'],['R','Правая нога']]:[['','']]}
function modeSelect(value,onchange){let el=document.createElement('select');for(let [v,t] of [['','Обычное'],['arm','Поочерёдно руками'],['leg','Поочерёдно ногами']]){let o=node('option',t);o.value=v;el.append(o)}el.value=value||'';el.onchange=()=>onchange(el.value);return el}
function ensure(){if(!db[key()])db[key()]={sets:{},finished:false,plan:newPlan(activePlan())};let s=db[key()];if(!s.plan)s.plan=clone(planFor(key(),s));return s;}
function deadline(start,label,ms=20000){return new Promise((resolve,reject)=>{let t=setTimeout(()=>reject(Error(label+': нет ответа. Проверь развёртывание и интернет.')),ms);const ok=v=>{clearTimeout(t);resolve(v)},bad=e=>{clearTimeout(t);reject(e)};try{start(ok,bad)}catch(e){bad(e)}})}
function rpc(name,...args){if(!(window.google&&window.google.script&&window.google.script.run)){if(!pxUseRemoteApi())return Promise.resolve().then(()=>pxLocalRpc(name,args));const important=name!=='nutritionSearch';if(important)operations++;return fetch('/api/rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:name,initData:pxGetTelegramInitData(),token:personalKey(password)?password:'',clientId,args})}).then(async r=>{const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||('HTTP '+r.status));return d.result;}).finally(()=>{if(important)operations--;});}const important=name!=='nutritionSearch';if(important)operations++;return deadline((ok,bad)=>{const run=google.script.run.withSuccessHandler(ok).withFailureHandler(bad);switch(name){case 'loadV3':run.pxLoad(args[0],clientId);break;case 'saveTrainingV3':run.pxSaveTraining(args[0],clientId,...args.slice(1));break;case 'saveConfigV3':run.pxSaveConfig(args[0],clientId,...args.slice(1));break;case 'bootstrap':run.pxBootstrap(...args);break;case 'create':run.pxCreateUser(...args);break;case 'manage':run.pxManageUser(...args);break;case 'copy':run.pxCopyPlan(...args);break;case 'measurement':run.pxSaveAthleteMeasurement(args[0],clientId,...args.slice(1));break;case 'goal':run.pxSaveAthleteGoal(args[0],clientId,...args.slice(1));break;case 'profile':run.pxSaveAthleteProfile(args[0],clientId,...args.slice(1));break;case 'nutritionLoad':run.pxNutritionLoad(args[0],clientId,...args.slice(1));break;case 'nutritionSave':run.pxNutritionSave(args[0],clientId,...args.slice(1));break;case 'nutritionSearch':run.pxNutritionSearch(args[0],clientId,...args.slice(1));break;default:throw Error('Неизвестный запрос');}},name,important?30000:9000).finally(()=>{if(important)operations--;})}
function status(t){$('status').textContent=t;$('cloudAnalytics').textContent=t;}
function persist(){try{localStorage.setItem(cacheKey,JSON.stringify({db,base,pending,config,coach}));localOK=true;}catch(e){localOK=false;status('Локальное сохранение недоступно! Не закрывай страницу.');}return localOK;}
function mergeCloud(x){athleteMeasurements=x.athleteMeasurements||{measurements:[],goals:[]};config=x.config;configBase=JSON.stringify(config);coach=x.coach;for(const k of Object.keys(x.history)){if(!pending[k]){db[k]=x.history[k];base[k]=JSON.stringify(x.history[k]);}}for(const k of Object.keys(db))if(!pending[k]&&!Object.hasOwn(x.history,k)){delete db[k];delete base[k];}persist();}
function chooseInitialDay(history,today){let ids=activeDays();if(!ids.length)return 0;let valid=Object.entries(history).filter(([k,s])=>/^\d{4}-\d{2}-\d{2}\|\d+$/.test(k)&&k.slice(0,10)<=today&&s);let stamp=([k,s])=>k.slice(0,10)+'|'+(s.finishedAt||'')+'|'+k;let last=valid.filter(([k,s])=>s.finished===true&&ids.includes(+k.split('|')[1])).sort((a,b)=>stamp(b).localeCompare(stamp(a)))[0];let next=last?ids[(ids.indexOf(+last[0].split('|')[1])+1)%ids.length]:ids[0];let drafts=valid.filter(([k,s])=>k.startsWith(today+'|')&&!s.finished&&Object.values(s.sets||{}).some(r=>r&&(r.done||String(r.weight??'').trim()!==''||String(r.reps??'').trim()!==''))).map(([k])=>+k.split('|')[1]).filter(i=>ids.includes(i));return drafts.includes(next)?next:drafts.length===1?drafts[0]:next;}
function selectStartupTraining(){const today=dateStr(new Date());$('date').value=today;day=chooseInitialDay(db,today);}
let loginBusy=false;
function personalKey(raw){let s=String(raw||'').trim();if(s.includes('#'))s=s.slice(s.lastIndexOf('#')+1);return /^[a-f0-9]{64}$/.test(s)?s:'';}
function pxBootCacheKey(pw){return 'pxBootCache:'+pw;}
function pxReadBootCache(pw){try{const c=JSON.parse(localStorage.getItem(pxBootCacheKey(pw))||'null');return c&&c.me&&c.clientData?c:null;}catch(e){return null;}}
function pxWriteBootCache(pw,b){try{if(b&&b.me?.role==='client'&&b.clientData)localStorage.setItem(pxBootCacheKey(pw),JSON.stringify(b));}catch(e){}}
async function connect(manual=false){if(loginBusy)return;loginBusy=true;let fastBoot=false;try{$('retryLogin').hidden=true;$('loginStatus').textContent='Проверка ссылки ProtocolX test…';const hasGas=!!(window.google&&window.google.script&&window.google.script.url);const tgInit=pxGetTelegramInitData();const tgStart=window.Telegram?.WebApp?.initDataUnsafe?.start_param||new URLSearchParams(window.location.search).get('tgWebAppStartParam')||'';let raw=manual?$('manualKey').value:(hasGas?((await deadline(ok=>google.script.url.getLocation(ok),'Получение ключа',15000)).hash||''):(personalKey(tgStart)?tgStart:(window.location.hash||'')));password=personalKey(raw);if(!password&&!manual){try{password=personalKey(localStorage.getItem('pxLastToken')||'');}catch(e){}}if(!hasGas&&!password){if(pxUseRemoteApi()){if(tgInit&&!manual)password='telegram-initdata';else throw Error('Откройте в Telegram под @yuchiryu или вставьте ключ доступа.');}else{password='local-telegram-session';}}if(hasGas&&!password)throw Error('Вставьте персональную ссылку целиком или ключ доступа.');const cached=!manual?pxReadBootCache(password):null;if(cached){fastBoot=true;me=cached.me;users=cached.users||[me];applyWorkspaceRole();if(cached.url&&cached.url.endsWith('/exec')&&$('baseUrl'))$('baseUrl').value=cached.url;$('login').hidden=true;$('app').hidden=false;$('account').textContent=me.name+' · Клиент';$('navUsers').hidden=true;await openClient(me.id,'home',cached,true);status('Синхронизация…');}const b=await rpc('bootstrap',password);try{localStorage.setItem('pxLastToken',password);}catch(e){}me=b.me;users=b.users;applyWorkspaceRole();$('manualKey').value='';$('manualLogin').hidden=true;if(b.url&&b.url.endsWith('/exec')&&$('baseUrl'))$('baseUrl').value=b.url;$('login').hidden=true;$('app').hidden=false;$('account').textContent=me.name+' · '+({admin:'Администратор',trainer:'Тренер',client:'Клиент'}[me.role]);$('navUsers').hidden=me.role==='client';if(me.role==='client'){pxWriteBootCache(password,b);if(fastBoot&&b.clientData&&clientId===me.id){athleteTrainer=b.clientData.trainer||null;mergeCloud(b.clientData);initLibrary();render();if(view==='home'||view==='profile')renderAthleteHome();if(view==='analytics')analytics();if(view==='measurements')renderMeasurements();if(view==='stats')renderAthleteStats();if(view==='records')renderPersonalRecords();status('История обновлена ✓');}else{await openClient(me.id,'home',b);}}else{renderUsers();showView('users');}}catch(e){console.error('[PX connect error]',e);if(!fastBoot||/Недействительная|Доступ отключён|Нет доступа/.test(String(e&&e.message||e))){if(password)try{localStorage.removeItem(pxBootCacheKey(password));if(/Недействительная|Доступ отключён|Нет доступа/.test(String(e&&e.message||e)))localStorage.removeItem('pxLastToken');}catch(x){}$('app').hidden=true;document.body.classList.remove('px-desktop');$('login').hidden=false;$('loginStatus').textContent='Не удалось открыть: '+(e.message||e);$('retryLogin').hidden=false;$('manualLogin').hidden=false;}else{status('Автономный режим · '+(e.message||e));}}finally{loginBusy=false;}}
function save(){pending[key()]=true;const ok=persist();if(ok)status('Сохранено на устройстве · ожидает облака');clearTimeout(timer);timer=setTimeout(flush,1500);}
async function flush(){if(busy||!clientId)return;busy=true;try{while(Object.keys(pending).length){let k=Object.keys(pending)[0],snap=clone(db[k]),str=JSON.stringify(snap);await rpc('saveTrainingV3',password,k,snap,base[k]??null);base[k]=str;if(JSON.stringify(db[k])===str)delete pending[k];persist();}status('Сохранено на сервере ✓');}catch(e){status((localOK?'Локальная копия сохранена. ':'Не закрывай страницу! ')+(e.message||e));}finally{busy=false;}}
async function refreshCloud(){if(!clientId||switching)return;if(busy||Object.keys(pending).length){await flush();if(busy||Object.keys(pending).length)return;}try{mergeCloud(await rpc('loadV3',password));render();if(view==='analytics')analytics();if(view==='home'||view==='profile')renderAthleteHome();if(view==='measurements')renderMeasurements();if(view==='stats')renderAthleteStats();if(view==='records'){$('pxRecordsStatus').textContent='История обновлена ✓';renderPersonalRecords();}status('История обновлена ✓');}catch(e){if(view==='records')$('pxRecordsStatus').textContent='Не удалось обновить: '+(e.message||e);status('Не удалось обновить: '+(e.message||e));}}
window.addEventListener('online',flush);window.addEventListener('pagehide',()=>{if(cacheKey)persist()});document.addEventListener('visibilitychange',()=>{if(document.hidden){if(cacheKey)persist();if(Object.keys(pending).length&&navigator.onLine)flush();}else{pxRenderRestTimer();pxRenderWorkoutDuration();}});setInterval(()=>{if(Object.keys(pending).length&&navigator.onLine)flush()},30000);
function btn(t,fn,cls='compact'){let b=node('button',t);b.className=cls;b.onclick=fn;return b;}
function entries(k,s){let p=s?planFor(k,s):activeDays().includes(+k.split('|')[1])?newPlan(planFor(k,s)):{e:[]},out=[];p.e.forEach((g,i)=>g.forEach((a,j)=>{let prefix=`${i}-${j}`,rep=s?.replacements?.[prefix],name=rep?.name||a[0],timed=rep?!!rep.timed:!!a[3],count=a[1]+(s?.extra?.[prefix]||0),ov=s?.restOverrides?.[prefix],rest=ov!==undefined?(Number(ov)>0?Math.floor(Number(ov)):0):(Number(a[6])>0?Math.floor(Number(a[6])):0);out.push({a,prefix,name,timed,count,i,j,mode:rep?rep.mode||'':a[5]||'',rest});}));return out;}
function rows(k,s){let out=[];for(let e of entries(k,s)){for(let n=0;n<e.count;n++){let id=e.prefix+'-'+n;for(let [side,label] of sides(e.mode)){let rid=id+(side?'-'+side:'');out.push(rowData(s,rid,e.name,e.timed,label));}for(let a of s?.linked?.[id]||[]){for(let [side,label] of sides(a.mode)){let rid=a.id+(side?'-'+side:'');out.push(rowData(s,rid,a.name,a.timed,label));}}}}return out;}
function rowData(s,id,name,timed,label){let r=s?.sets?.[id]||{},weight=numberOrNull(r.weight),reps=numberOrNull(r.reps);return {id,name:name+(label?' — '+label:''),done:!!r.done,weight,reps,timed,volume:r.done&&!timed&&weight!==null&&reps!==null?weight*reps:null};}
function previous(e,n,side=''){for(const [k,s] of Object.entries(db).filter(([k])=>k<key()).sort((a,b)=>b[0].localeCompare(a[0]))){const found=entries(k,s).find(x=>x.name===e.name&&x.timed===e.timed&&x.prefix===e.prefix&&k.endsWith('|'+day))||entries(k,s).find(x=>x.name===e.name&&x.timed===e.timed);if(found){let r=s.sets[found.prefix+'-'+n+(side?'-'+side:'')];if(r?.done)return r;}}return null;}
function pxHasSetResult(r){return !!r.done||[r.weight,r.reps].some(v=>v!=null&&String(v).trim()!=='');}
function pxSetType(r){return r.statsType||(pxHasSetResult(r)?'UNKNOWN':'WORK');}
function pxInitSetMeta(r,e,explicitType=false){if(!e||e.timed)return;if(!r.statsType&&!pxHasSetResult(r))r.statsType='WORK';if(!r.statsContext&&(r.statsType==='WORK'||explicitType)){r.statsContext='px-auto-v1:'+JSON.stringify([e.name,e.mode||'']);r.statsContextAssumed=true;}}
function pxResultReady(r,timed){const reps=numberOrNull(r.reps),weight=numberOrNull(r.weight);return Number.isInteger(reps)&&reps>0&&(timed||r.weight==null||String(r.weight).trim()===''||Number.isFinite(weight)&&weight>=0);}
function pxCompleteSet(r,e,primary){
  r.done=pxResultReady(r,e.timed);
  if(r.done&&primary&&!e.timed&&r.statsRir==null)r.statsRir=0;
}
let pxInputRestTimer=null,pxLastRestTrigger={key:'',at:0};
function pxClearInputRestTimer(){if(pxInputRestTimer){clearTimeout(pxInputRestTimer);pxInputRestTimer=null;}}
function pxTriggerRestAfterSet(e,rid,s){
  const r=s?.sets?.[rid];
  if(!r||!r.done)return;
  const bothSidesDone=!e.mode||sides(e.mode).every(([sd])=>s.sets?.[rid.replace(/-(?:L|R)$/,'')+(sd?'-'+sd:'')]?.done);
  if(!bothSidesDone)return;
  const exDoneNow=exerciseComplete(e,s);
  const anyLeft=entries(key(),db[key()]).some(x=>x.prefix!==e.prefix&&!exerciseComplete(x,s));
  const kind=exDoneNow&&anyLeft?'ex':'set';
  const tKey=rid+'|'+(r.weight??'')+'|'+(r.reps??'')+'|'+kind;
  if(pxLastRestTrigger.key===tKey&&pxRestEndAt>Date.now()&&Date.now()-pxLastRestTrigger.at<10000)return;
  if(kind==='ex'){
    pxLastRestTrigger={key:tKey,at:Date.now()};
    pxOpenExercises.set(e.prefix,false);
    pxStartRestTimer(300,'Переход к следующему упражнению');
  }else if(e.rest>0){
    pxLastRestTrigger={key:tKey,at:Date.now()};
    pxStartRestTimer(e.rest,e.name);
  }
}
function change(id,field,value,e,primary,row,fromCommit=false){let s=ensure(),r=s.sets[id]??={};if(!s.startedAt&&String(value??'').trim()!=='')s.startedAt=new Date().toISOString();if(primary)pxInitSetMeta(r,e);r[field]=value;
  if(field==='reps'||r.done)pxCompleteSet(r,e,primary);
  row.classList.toggle('done',!!r.done);row.querySelector('.px-set-check')?.classList.toggle('active',!!r.done);s.finished=false;delete s.endedAt;save();progress();
  const hasWeight=String(r.weight??'').trim()!=='';
  const bothSidesDone=!e.mode||sides(e.mode).every(([sd])=>s.sets?.[id.replace(/-(?:L|R)$/,'')+(sd?'-'+sd:'')]?.done);
  pxClearInputRestTimer();
  if(r.done&&bothSidesDone&&(e.timed||hasWeight)){
    if(fromCommit)pxTriggerRestAfterSet(e,id,s);
    else pxInputRestTimer=setTimeout(()=>pxTriggerRestAfterSet(e,id,s),900);
  }
}
let pxRestTimerId=null,pxRestHideId=null,pxRestEndAt=0,pxRestTotal=0,pxAudioCtx=null,pxBellUrl=null;
function pxMakeBellWavUrl(){
  if(pxBellUrl)return pxBellUrl;
  try{
    const sr=22050,dur=0.85,len=Math.floor(sr*dur),buf=new ArrayBuffer(44+len*2),v=new DataView(buf);
    const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
    w(0,'RIFF');v.setUint32(4,36+len*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
    v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,len*2,true);
    const hits=[0,0.28,0.56];
    for(let i=0;i<len;i++){
      const t=i/sr;let s=0;
      for(const h of hits){
        const dt=t-h;
        if(dt>=0&&dt<0.26){
          const env=Math.exp(-dt*14);
          s+=env*(0.55*Math.sin(2*Math.PI*1318.5*dt)+0.3*Math.sin(2*Math.PI*1975.5*dt)+0.15*Math.sin(2*Math.PI*2637*dt));
        }
      }
      v.setInt16(44+i*2,Math.max(-1,Math.min(1,s))*28000,true);
    }
    pxBellUrl=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
    return pxBellUrl;
  }catch(e){return null;}
}
function pxUnlockAudio(){try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return null;if(!pxAudioCtx||pxAudioCtx.state==='closed')pxAudioCtx=new Ctx();if(pxAudioCtx.state==='suspended')pxAudioCtx.resume().catch(()=>{});return pxAudioCtx;}catch(e){return null;}}
document.addEventListener('pointerdown',pxUnlockAudio,{passive:true});
document.addEventListener('keydown',pxUnlockAudio,{passive:true});
function pxFmtRest(sec){const s=Math.max(0,Math.ceil(sec));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function pxBeepRestDone(){try{window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.('success');}catch(e){}try{navigator.vibrate?.([220,90,220,90,320]);}catch(e){}let playedCtx=false;try{const ctx=pxUnlockAudio();if(ctx){const play=()=>{const t0=ctx.currentTime;[0,0.28,0.56].forEach(offset=>{[[1318.5,0.55],[1975.5,0.28],[2637,0.16]].forEach(([freq,amp])=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='triangle';osc.frequency.value=freq;gain.gain.setValueAtTime(0.001,t0+offset);gain.gain.exponentialRampToValueAtTime(amp,t0+offset+0.012);gain.gain.exponentialRampToValueAtTime(0.0008,t0+offset+0.32);osc.connect(gain);gain.connect(ctx.destination);osc.start(t0+offset);osc.stop(t0+offset+0.34);});});};if(ctx.state==='suspended')ctx.resume().then(play).catch(()=>{});else{play();playedCtx=true;}}}catch(e){}try{const url=pxMakeBellWavUrl();if(url){const a=new Audio(url);a.volume=playedCtx?0.6:0.95;a.play().catch(()=>{});}}catch(e){}}
function pxRenderRestTimer(){const box=$('pxRestTimer');if(!box||box.hidden)return;const left=(pxRestEndAt-Date.now())/1000;if(left<=0){clearInterval(pxRestTimerId);pxRestTimerId=null;$('pxRestClock').textContent='Отдых завершён ✓';$('pxRestFill').style.width='100%';box.classList.add('px-rest-done');pxBeepRestDone();clearTimeout(pxRestHideId);pxRestHideId=setTimeout(pxStopRestTimer,4000);return;}$('pxRestClock').textContent=pxFmtRest(left);const pct=pxRestTotal>0?Math.min(100,Math.max(0,(pxRestTotal-left)/pxRestTotal*100)):0;$('pxRestFill').style.width=pct+'%';}
function pxSaveRestState(){try{if(pxRestEndAt>Date.now())localStorage.setItem('pxRestTimerState',JSON.stringify({endAt:pxRestEndAt,total:pxRestTotal,label:$('pxRestLabel')?.textContent?.replace(/^Отдых · /,'')||'Отдых'}));else localStorage.removeItem('pxRestTimerState');}catch(e){}}
function pxRestoreRestState(){try{const raw=JSON.parse(localStorage.getItem('pxRestTimerState')||'null');if(raw&&raw.endAt>Date.now()){pxRestTotal=Number(raw.total)||Math.ceil((raw.endAt-Date.now())/1000);pxRestEndAt=Number(raw.endAt);const box=$('pxRestTimer');if(box){box.classList.remove('px-rest-done');box.hidden=false;$('pxRestLabel').textContent='Отдых · '+(raw.label||'Отдых');pxRenderRestTimer();if(!pxRestTimerId)pxRestTimerId=setInterval(pxRenderRestTimer,250);}}else localStorage.removeItem('pxRestTimerState');}catch(e){}}
function pxStartRestTimer(seconds,label='Отдых'){const sec=Math.max(5,Math.floor(Number(seconds)||0));if(!sec)return;pxUnlockAudio();clearInterval(pxRestTimerId);clearTimeout(pxRestHideId);pxRestTotal=sec;pxRestEndAt=Date.now()+sec*1000;const box=$('pxRestTimer');if(!box)return;box.classList.remove('px-rest-done');box.hidden=false;$('pxRestLabel').textContent='Отдых · '+label;pxSaveRestState();pxRenderRestTimer();pxRestTimerId=setInterval(pxRenderRestTimer,250);}
function pxAdjustRestTimer(delta){pxUnlockAudio();if(!$('pxRestTimer')||$('pxRestTimer').hidden)return;if($('pxRestTimer').classList.contains('px-rest-done')){if(delta>0)pxStartRestTimer(delta,$('pxRestLabel').textContent.replace(/^Отдых · /,''));return;}const left=Math.max(0,(pxRestEndAt-Date.now())/1000+delta);if(left<=0){pxRestEndAt=Date.now();pxSaveRestState();pxRenderRestTimer();return;}pxRestTotal=Math.max(pxRestTotal,left);pxRestEndAt=Date.now()+left*1000;pxSaveRestState();pxRenderRestTimer();}
function pxStopRestTimer(){clearInterval(pxRestTimerId);pxRestTimerId=null;clearTimeout(pxRestHideId);pxRestHideId=null;pxRestEndAt=0;try{localStorage.removeItem('pxRestTimerState');}catch(e){}const box=$('pxRestTimer');if(box){box.hidden=true;box.classList.remove('px-rest-done');}}
let pxVoiceRec=null;
function pxRuWordsToDigits(text){
  const H={сто:100,двести:200,триста:300,четыреста:400,пятьсот:500};
  const T={двадцать:20,тридцать:30,сорок:40,пятьдесят:50,шестьдесят:60,семьдесят:70,восемьдесят:80,девяносто:90};
  const U={ноль:0,один:1,одна:1,два:2,две:2,три:3,четыре:4,пять:5,шесть:6,семь:7,восемь:8,девять:9,десять:10,одиннадцать:11,двенадцать:12,тринадцать:13,четырнадцать:14,пятнадцать:15,шестнадцать:16,семнадцать:17,восемнадцать:18,девятнадцать:19};
  const tokens=text.split(/\s+/),out=[];
  for(let i=0;i<tokens.length;i++){
    let val=null,consumed=0;
    const w0=tokens[i];
    if(H[w0]!=null){val=(val||0)+H[w0];consumed=1;}
    const w1=tokens[i+consumed];
    if(w1&&T[w1]!=null){val=(val||0)+T[w1];consumed++;}
    const w2=tokens[i+consumed];
    if(w2&&U[w2]!=null&&!(val!=null&&U[w2]>=10)){val=(val||0)+U[w2];consumed++;}
    if(consumed>0){out.push(String(val));i+=consumed-1;}
    else out.push(w0);
  }
  return out.join(' ');
}
function pxParseVoiceSet(raw,e){
  let t=String(raw||'').toLowerCase().replace(/,/g,'.').replace(/(\d+)\s+с\s+половиной/g,'$1.5').trim();
  const ord=[['перв(?:ый|ого|ому|ом|ая|ую|ой)',1],['втор(?:ой|ого|ому|ом|ая|ую)',2],['трет(?:ий|ьего|ьему|ьем|ья|ью)',3],['четв[её]рт(?:ый|ого|ому|ом|ая|ую|ой)',4],['пят(?:ый|ого|ому|ом|ая|ую|ой)',5],['шест(?:ой|ого|ому|ом|ая|ую|ой)',6],['седьм(?:ой|ого|ому|ом|ая|ую|ой)',7],['восьм(?:ой|ого|ому|ом|ая|ую|ой)',8]];
  let setIndex=null,side='';
  for(const [pat,num] of ord){
    const re=new RegExp(`(?:^|\\s)${pat}(?:\\s+(?:подход|поход|сет)\\w*)?(?=\\s|$)`);
    if(re.test(t)){setIndex=num;t=t.replace(re,' ');break;}
  }
  const sm=t.match(/(?:подход|поход|сет)\w*\s*(\d+)|(\d+)\s*(?:-[йяе])?\s*(?:подход|поход|сет)\w*/);
  if(sm){setIndex=Math.max(1,parseInt(sm[1]||sm[2],10));t=t.replace(sm[0],' ');}
  t=pxRuWordsToDigits(t).replace(/(\d+)\s+с\s+половиной/g,'$1.5');
  if(/(?:^|\s)(?:с?лев[а-яё]*|л)(?:\s|$)/.test(t))side='L';
  else if(/(?:^|\s)(?:с?прав[а-яё]*|п)(?:\s|$)/.test(t))side='R';
  t=t.replace(/(?:^|\s)(?:с?лев[а-яё]*|с?прав[а-яё]*|рук[а-яё]*|ног[а-яё]*)(?=\s|$)/g,' ');
  const nums=(t.match(/\d+(?:\.\d+)?/g)||[]).map(Number).filter(n=>Number.isFinite(n)&&n>=0);
  if(!nums.length)return null;
  if(e.timed){return {setIndex,side,weight:null,reps:String(Math.round(nums[0]))};}
  if(nums.length>=2){return {setIndex,side,weight:String(nums[0]),reps:String(Math.round(nums[1]))};}
  if(/(?:повтор|раз)/.test(t))return {setIndex,side,weight:null,reps:String(Math.round(nums[0]))};
  return {setIndex,side,weight:String(nums[0]),reps:null};
}
function pxApplyVoiceSet(e,parsed){
  const s=ensure(),sideList=sides(e.mode);
  let targetN=parsed.setIndex!=null?Math.min(e.count-1,Math.max(0,parsed.setIndex-1)):null;
  let targetSide=parsed.side||'';
  if(targetN===null){
    outer:for(let n=0;n<e.count;n++){
      for(const [sd] of sideList){
        if(targetSide&&sd!==targetSide)continue;
        if(!s.sets?.[e.prefix+'-'+n+(sd?'-'+sd:'')]?.done){targetN=n;targetSide=sd;break outer;}
      }
    }
    if(targetN===null)targetN=e.count-1;
  }
  if(!targetSide)targetSide=sideList[0][0];
  const rid=e.prefix+'-'+targetN+(targetSide?'-'+targetSide:'');
  const r=s.sets[rid]??={};
  const wasDone=!!r.done,hadWeight=String(r.weight??'').trim()!=='';
  if(!s.startedAt)s.startedAt=new Date().toISOString();
  pxInitSetMeta(r,e);
  if(!e.timed&&parsed.weight!=null)r.weight=parsed.weight;
  if(parsed.reps!=null)r.reps=parsed.reps;
  pxCompleteSet(r,e,true);
  s.finished=false;delete s.endedAt;save();render();
  const hasWeight=String(r.weight??'').trim()!=='';
  const bothSidesDone=!e.mode||sides(e.mode).every(([sd])=>s.sets?.[e.prefix+'-'+targetN+(sd?'-'+sd:'')]?.done);
  const exDoneNow=exerciseComplete(e,session());
  const anyLeft=entries(key(),db[key()]).some(x=>x.prefix!==e.prefix&&!exerciseComplete(x,session()));
  if(exDoneNow&&anyLeft){
    pxOpenExercises.set(e.prefix,false);
    pxStartRestTimer(300,'Переход к следующему упражнению');
  }else if(e.rest>0&&r.done&&bothSidesDone&&(e.timed?!wasDone:(hasWeight&&(!wasDone||!hadWeight)))){
    pxStartRestTimer(e.rest,e.name);
  }
  const sideName=targetSide?(e.mode==='leg'?(targetSide==='L'?'Левая нога':'Правая нога'):(targetSide==='L'?'Левая рука':'Правая рука')):'';
  const sideTxt=sideName?(' ('+sideName+')'):'';
  const valTxt=e.timed?((r.reps||'—')+' сек'):((r.weight??'—')+' кг × '+(r.reps??'—'));
  return `Подход ${targetN+1}${sideTxt}: ${valTxt} ✓`;
}
function pxShowVoiceFallback(e,voiceBar,voiceStatus,msg){
  voiceStatus.hidden=false;
  voiceStatus.textContent=msg;
  if(voiceBar.querySelector('.px-voice-fallback'))return;
  const row=node('div','');row.className='px-voice-fallback';
  const inp=document.createElement('input');
  inp.type='text';
  inp.placeholder=e.timed?'Напр.: 45 секунд':'Микрофон клавиатуры: 50 на 12';
  const apply=()=>{
    const parsed=pxParseVoiceSet(inp.value,e);
    if(!parsed){voiceStatus.textContent='Укажите числа, например: «50 на 12»';return;}
    const summary=pxApplyVoiceSet(e,parsed);
    status('Голос: '+summary);
  };
  let autoT=null;
  inp.oninput=()=>{
    clearTimeout(autoT);
    const val=inp.value.trim();
    if(!val)return;
    const parsed=pxParseVoiceSet(val,e);
    if(parsed&&(e.timed?parsed.reps!=null:(parsed.weight!=null&&parsed.reps!=null))){
      autoT=setTimeout(()=>{if(inp.isConnected&&inp.value.trim()===val)apply();},800);
    }
  };
  inp.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();clearTimeout(autoT);apply();}};
  const okBtn=btn('Записать',apply,'compact');
  row.append(inp,okBtn);
  voiceBar.append(row);
  inp.focus();
}
async function pxEnsureMicOnce(){}
function pxActiveVoiceExercise(fallbackEx){
  const list=entries(key(),db[key()]);
  for(const [prefix,open] of pxOpenExercises.entries()){
    if(open){const found=list.find(x=>x.prefix===prefix);if(found)return found;}
  }
  return list.find(x=>x.prefix===fallbackEx.prefix)||fallbackEx;
}
function pxVoiceUi(fallbackEx){
  const ex=pxActiveVoiceExercise(fallbackEx);
  const card=$('exercises')?.querySelector(`.exercise[data-exercise-prefix="${ex.prefix}"]`)||$('exercises')?.querySelector('.exercise[data-exercise-prefix]');
  return {
    ex,
    voiceBar:card?.querySelector('.px-voice-bar')||null,
    voiceBtn:card?.querySelector('.px-voice-btn')||null,
    voiceStatus:card?.querySelector('.px-voice-status')||null
  };
}
async function pxToggleVoiceSet(e,card,voiceBtn,voiceStatus,voiceBar){
  if(pxVoiceRec){try{pxVoiceRec.stop();}catch(err){}return;}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){pxShowVoiceFallback(e,voiceBar,voiceStatus,'Встроенный микрофон недоступен в этом WebView — нажмите на поле ниже и используйте микрофон на клавиатуре:');return;}
  const rec=new SR();
  pxVoiceRec=rec;
  rec.lang='ru-RU';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=3;
  voiceBtn.classList.add('px-voice-listening');
  voiceBtn.textContent='⏹ Слушаю (нажмите, чтобы остановить)';
  voiceStatus.hidden=false;
  voiceStatus.textContent=e.timed?'Скажите время, например: «45 секунд»':e.mode==='arm'?'Скажите сторону, вес и повторы: «левая рука 20 на 12»':e.mode==='leg'?'Скажите сторону, вес и повторы: «правая нога 40 на 10»':'Скажите вес и повторы, например: «100 на 8»';
  let handled=false,lastAlts=[],lastFinalIdx=-1;
  const tryApply=alts=>{
    const targetEx=pxActiveVoiceExercise(e);
    for(const alt of alts){
      const parsed=pxParseVoiceSet(alt,targetEx);
      if(parsed){
        const summary=pxApplyVoiceSet(targetEx,parsed);
        status('Голос: '+summary);
        const ui=pxVoiceUi(targetEx);
        if(ui.voiceStatus){ui.voiceStatus.hidden=false;ui.voiceStatus.textContent='Записано: '+summary;}
        return true;
      }
    }
    return false;
  };
  rec.onresult=ev=>{
    handled=true;
    const startIdx=Math.max(0,ev.resultIndex||0);
    for(let i=startIdx;i<ev.results.length;i++){
      const res=ev.results[i];
      const alts=Array.from(res||[]).map(x=>x.transcript).filter(Boolean);
      const ui=pxVoiceUi(e);
      if(alts[0]&&ui.voiceStatus){ui.voiceStatus.hidden=false;ui.voiceStatus.textContent='Услышано: «'+alts[0]+'»';}
      if(res?.isFinal&&i>lastFinalIdx){
        lastFinalIdx=i;
        lastAlts=[];
        if(!tryApply(alts)&&ui.voiceStatus){
          ui.voiceStatus.hidden=false;
          ui.voiceStatus.textContent='Не распознано: «'+(alts[0]||'')+'». Пример: «100 на 8»';
        }
      }else if(!res?.isFinal&&alts.length){
        lastAlts=alts;
      }
    }
  };
  rec.onerror=ev=>{
    if(ev.error==='aborted'||ev.error==='no-speech')return;
    handled=true;
    const ui=pxVoiceUi(e);
    if(!ui.voiceBar||!ui.voiceStatus)return;
    if(['not-allowed','service-not-allowed','network','audio-capture'].includes(ev.error)){
      try{localStorage.removeItem('pxMicGranted');}catch(err){}
      pxShowVoiceFallback(ui.ex,ui.voiceBar,ui.voiceStatus,'Микрофон WebView недоступен ('+ev.error+'). Нажмите на поле ниже и используйте микрофон на клавиатуре:');
    }else{
      pxShowVoiceFallback(ui.ex,ui.voiceBar,ui.voiceStatus,'Ошибка диктовки ('+ev.error+'). Можно надиктовать через микрофон клавиатуры ниже:');
    }
  };
  rec.onend=()=>{
    if(pxVoiceRec===rec)pxVoiceRec=null;
    for(const b of $('exercises').querySelectorAll('.px-voice-btn')){b.classList.remove('px-voice-listening');b.textContent='🎙 Надиктовать подход';}
    if(lastAlts.length){
      tryApply(lastAlts);
      lastAlts=[];
      return;
    }
    const ui=pxVoiceUi(e);
    if(!handled&&ui.voiceStatus&&ui.voiceBar&&ui.voiceStatus.textContent.startsWith('Скажите')){
      pxShowVoiceFallback(ui.ex,ui.voiceBar,ui.voiceStatus,'Микрофон WebView не вернул текст — используйте микрофон клавиатуры в поле ниже:');
    }
  };
  try{rec.start();}catch(err){pxVoiceRec=null;voiceBtn.classList.remove('px-voice-listening');voiceBtn.textContent='🎙 Надиктовать подход';pxShowVoiceFallback(e,voiceBar,voiceStatus,'Не удалось запустить микрофон ('+(err.message||err)+'). Используйте микрофон клавиатуры:');}
}
const exerciseEditGrants=new Set();
let exerciseGrantContext='';
const pxOpenExercises=new Map(),pxPreviousCompletion=new Map(),pxPendingFold=new Set();
const pxOpenSets=new Map(),pxPreviousSetCompletion=new Map(),pxPendingSetFold=new Set();
function pxSetExerciseOpen(card,open){
  pxOpenExercises.set(card.dataset.exercisePrefix,open);
  const title=card.querySelector('.px-exercise-toggle');
  const body=card.querySelector('.px-exercise-body');
  body.hidden=!open;title.setAttribute('aria-expanded',String(open));
}
function pxSetBlockComplete(e,id,s){
  if(!s)return false;
  for(const [side] of sides(e.mode))if(s.sets?.[id+(side?'-'+side:'')]?.done!==true)return false;
  for(const a of s.linked?.[id]||[])for(const [side] of sides(a.mode))if(s.sets?.[a.id+(side?'-'+side:'')]?.done!==true)return false;
  return true;
}
function pxSetSummary(e,id,s){
  const part=(rid,timed)=>{const r=s?.sets?.[rid]||{};if(!r.done)return '—';const w=r.weight!=null&&String(r.weight).trim()!==''?fmt(r.weight)+' кг':'';const reps=r.reps!=null&&String(r.reps).trim()!==''?fmt(r.reps)+(timed?' сек':(w?'':' повт.')):'';const base=w&&reps?w+' × '+reps:(w||reps||'✓');const rir=!timed&&r.statsRir!=null?' · RIR '+fmt(r.statsRir):'';return base+rir;};
  let text=e.mode?sides(e.mode).map(([side])=>side+': '+part(id+'-'+side,e.timed)).join(' / '):part(id,e.timed);
  const linked=s?.linked?.[id]||[];
  if(linked.length)text+=' (+'+linked.length+' доп.)';
  return text;
}
function pxSetBlockOpen(box,open,e,id){
  pxOpenSets.set(id,open);
  const toggle=box.querySelector('.px-set-toggle'),body=box.querySelector('.px-set-body'),sum=box.querySelector('.px-set-summary');
  if(body)body.hidden=!open;
  if(toggle)toggle.setAttribute('aria-expanded',String(open));
  if(sum&&e){const complete=pxSetBlockComplete(e,id,session());sum.textContent=complete?pxSetSummary(e,id,session()):'';sum.hidden=!complete||open;}
}
function pxSyncSetAutoFold(box,e,id,complete){
  const inside=!!(box&&box.contains(document.activeElement));
  if(complete&&!pxPreviousSetCompletion.get(id))pxPendingSetFold.add(id);
  if(!complete)pxPendingSetFold.delete(id);
  pxPreviousSetCompletion.set(id,complete);
  box.classList.toggle('px-set-complete',complete);
  if(pxPendingSetFold.has(id)&&!inside){pxPendingSetFold.delete(id);pxSetBlockOpen(box,false,e,id);}
  else{const sum=box.querySelector('.px-set-summary');if(sum){const open=pxOpenSets.get(id)!==false;sum.textContent=complete?pxSetSummary(e,id,session()):'';sum.hidden=!complete||open;}}
}
function updateSetFolds(){
  const s=session(),byPrefix=new Map(entries(key(),db[key()]).map(e=>[e.prefix,e]));
  for(const box of $('exercises').querySelectorAll('[data-set-id]')){
    const id=box.dataset.setId,e=byPrefix.get(box.dataset.setExercisePrefix);
    if(e)pxSyncSetAutoFold(box,e,id,pxSetBlockComplete(e,id,s));
  }
}
function pxOpenNextIncomplete(foldedCard){
  const cards=[...$('exercises').querySelectorAll('.exercise[data-exercise-prefix]')];
  const anyOtherOpen=cards.some(c=>c!==foldedCard&&!c.classList.contains('px-exercise-complete')&&pxOpenExercises.get(c.dataset.exercisePrefix));
  if(anyOtherOpen)return null;
  const idx=cards.indexOf(foldedCard);
  const ordered=idx>=0?[...cards.slice(idx+1),...cards.slice(0,idx)]:cards;
  const next=ordered.find(c=>!c.classList.contains('px-exercise-complete'));
  if(next){pxSetExerciseOpen(next,true);requestAnimationFrame(()=>next.scrollIntoView({behavior:'smooth',block:'start'}));}
  return next||null;
}
function pxReorderExercisesDom(){
  const box=$('exercises');if(!box)return;
  const cards=[...box.querySelectorAll(':scope > .exercise[data-exercise-prefix]')];
  if(cards.length<2)return;
  const isOpen=c=>!!pxOpenExercises.get(c.dataset.exercisePrefix);
  const inc=cards.filter(c=>!c.classList.contains('px-exercise-complete')).sort((a,b)=>Number(isOpen(b))-Number(isOpen(a)));
  const comp=cards.filter(c=>c.classList.contains('px-exercise-complete')).sort((a,b)=>Number(isOpen(b))-Number(isOpen(a)));
  const tail=[...box.children].filter(el=>!el.matches('.exercise[data-exercise-prefix]'));
  const desired=[...inc,...comp,...tail];
  let changed=false;
  for(let i=0;i<desired.length;i++){if(box.children[i]!==desired[i]){changed=true;break;}}
  if(changed)desired.forEach(el=>box.append(el));
}
function pxToggleExerciseCard(card,e){
  const willOpen=!pxOpenExercises.get(e.prefix);
  if(willOpen){
    for(const other of $('exercises').querySelectorAll('.exercise[data-exercise-prefix]')){
      if(other!==card&&pxOpenExercises.get(other.dataset.exercisePrefix))pxSetExerciseOpen(other,false);
    }
  }
  pxSetExerciseOpen(card,willOpen);
  if(willOpen){
    const firstEx=$('exercises').querySelector(':scope > .exercise[data-exercise-prefix]');
    if(firstEx&&firstEx!==card)$('exercises').insertBefore(card,firstEx);
    requestAnimationFrame(()=>card.scrollIntoView({behavior:'smooth',block:'start'}));
  }
}
function pxSyncAutoFold(card,complete,editing){
  const prefix=card.dataset.exercisePrefix,contentEl=card.querySelector('.px-exercise-content'),inside=contentEl?contentEl.contains(document.activeElement):false;
  if(complete&&!pxPreviousCompletion.get(prefix))pxPendingFold.add(prefix);
  if(!complete)pxPendingFold.delete(prefix);
  pxPreviousCompletion.set(prefix,complete);
  if(pxPendingFold.has(prefix)&&!inside&&!editing){
    pxPendingFold.delete(prefix);
    pxSetExerciseOpen(card,false);
    const next=pxOpenNextIncomplete(card);
    if(next){
      if(!(pxRestEndAt>Date.now()&&pxRestTotal===300))pxStartRestTimer(300,'Переход к следующему упражнению');
      requestAnimationFrame(()=>{pxReorderExercisesDom();next.scrollIntoView({behavior:'smooth',block:'start'});});
    }
  }
  return inside&&pxPendingFold.has(prefix);
}
function pxConfirmPrefilled(e){
  const s=session();let changed=false;
  for(let n=0;n<e.count;n++){
    const id=e.prefix+'-'+n;
    for(const [side] of sides(e.mode)){
      const r=s.sets?.[id+(side?'-'+side:'')];
      if(r&&!r.done&&pxResultReady(r,e.timed)){pxCompleteSet(r,e,true);changed=true;}
    }
    for(const a of s.linked?.[id]||[])for(const [side] of sides(a.mode)){
      const r=s.sets?.[a.id+(side?'-'+side:'')];
      if(r&&!r.done&&pxResultReady(r,a.timed)){pxCompleteSet(r,a,false);changed=true;}
    }
  }
  if(changed){if(!s.startedAt)s.startedAt=new Date().toISOString();s.finished=false;delete s.endedAt;save();render();}
}
function exerciseComplete(e,s){if(!e.count||!s)return false;let ids=[];for(let n=0;n<e.count;n++){let id=e.prefix+'-'+n;for(let [side] of sides(e.mode))ids.push(id+(side?'-'+side:''));for(let a of s.linked?.[id]||[])for(let [side] of sides(a.mode))ids.push(a.id+(side?'-'+side:''));}return ids.length>0&&ids.every(id=>s.sets?.[id]?.done===true);}
function exerciseContext(){return clientId+'|'+key();}
function syncExerciseContext(){let ctx=exerciseContext();if(ctx!==exerciseGrantContext){exerciseEditGrants.clear();pxOpenExercises.clear();pxPreviousCompletion.clear();pxPendingFold.clear();pxOpenSets.clear();pxPreviousSetCompletion.clear();pxPendingSetFold.clear();exerciseGrantContext=ctx;}}
function updateExerciseLocks(){syncExerciseContext();let s=session(),byPrefix=new Map(entries(key(),db[key()]).map(e=>[e.prefix,e]));for(let card of $('exercises').querySelectorAll('.exercise[data-exercise-prefix]')){let e=byPrefix.get(card.dataset.exercisePrefix);if(!e)continue;let complete=exerciseComplete(e,s);if(!complete)exerciseEditGrants.delete(e.prefix);let editing=complete&&exerciseEditGrants.has(e.prefix),locked=complete&&!editing&&!pxSyncAutoFold(card,complete,editing);if(!complete||editing)pxSyncAutoFold(card,complete,editing);card.classList.toggle('px-exercise-complete',complete);card.classList.toggle('px-exercise-locked',locked);let field=card.querySelector('.px-exercise-content');field.disabled=locked;let status=card.querySelector('.px-exercise-state');status.hidden=!complete;status.textContent=editing?'Корректировка':'Выполнено';let edit=card.querySelector('.px-exercise-edit');edit.hidden=!complete;edit.textContent=editing?'Завершить корректировку':'Изменить';}}
function toggleExerciseEdit(prefix){syncExerciseContext();let e=entries(key(),db[key()]).find(e=>e.prefix===prefix);if(!e||!exerciseComplete(e,session()))return;if(exerciseEditGrants.has(prefix)){exerciseEditGrants.delete(prefix);pxPendingFold.add(prefix);updateExerciseLocks();return;}if(!confirm('Все подходы выполнены. Разрешить корректировку этого упражнения?'))return;exerciseEditGrants.add(prefix);updateExerciseLocks();}
let pxDurationTimerId=null;
function pxRenderWorkoutDuration(){
  const el=$('pxWorkoutDuration');if(!el)return;
  const s=session();
  if(!s.startedAt){el.hidden=true;clearInterval(pxDurationTimerId);pxDurationTimerId=null;return;}
  const startMs=Date.parse(s.startedAt);
  if(!Number.isFinite(startMs)){el.hidden=true;return;}
  const endMs=s.endedAt?Date.parse(s.endedAt):(s.finishedAt?Date.parse(s.finishedAt):Date.now());
  const sec=Math.max(0,Math.floor((endMs-startMs)/1000));
  const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60),sc=sec%60;
  const clock=(h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(sc).padStart(2,'0');
  el.hidden=false;
  el.textContent=(s.endedAt||s.finished?'⏱ Общее время тренировки: ':'⏱ Время тренировки: ')+clock;
  if(!s.endedAt&&!s.finished&&view==='training'){
    if(!pxDurationTimerId)pxDurationTimerId=setInterval(pxRenderWorkoutDuration,1000);
  }else{
    clearInterval(pxDurationTimerId);pxDurationTimerId=null;
  }
}
function progress(){let s=session(),rs=rows(key(),s),n=rs.filter(r=>r.done).length,allDone=rs.length>0&&n===rs.length;if(s.startedAt){if(allDone&&!s.endedAt){s.endedAt=new Date().toISOString();save();}else if(!allDone&&s.endedAt){delete s.endedAt;save();}}$('progress').textContent=`Выполнено ${n} из ${rs.length} подходов`+(s.finished?' · Завершена':'');$('fill').style.width=(rs.length?100*n/rs.length:0)+'%';pxRenderWorkoutDuration();updateExerciseLocks();updateSetFolds();pxReorderExercisesDom();}
function pxReplacementBlocked(prefix,s=session()){return Object.entries(s.sets||{}).some(([id,r])=>id.startsWith(prefix+'-')&&pxHasSetResult(r))||Object.keys(s.linked||{}).some(id=>id.startsWith(prefix+'-')&&(s.linked[id]||[]).length);}
function startReplacement(e){if(pxReplacementBlocked(e.prefix)){alert('Сначала очисти результаты этого упражнения.');return;}target={mode:'replace',key:key(),prefix:e.prefix,timed:e.timed};showView('library');}
let pxStandaloneOpen=false,pxStandaloneDraft=null;
function pxStandaloneSlots(date){
  return Object.entries(db).filter(([k,s])=>k.startsWith(date+'|')&&(+k.split('|')[1]>=90)&&s&&s.plan&&!s.deleted).map(([k,s])=>({slot:+k.split('|')[1],s})).sort((a,b)=>a.slot-b.slot);
}
function pxNextStandaloneSlot(date){
  const used=new Set(Object.keys(db).filter(k=>k.startsWith(date+'|')).map(k=>+k.split('|')[1]));
  for(let i=90;i<=99;i++)if(!used.has(i))return i;
  throw Error('На эту дату уже создано максимум отдельных тренировок (10).');
}
function pxDeleteStandaloneWorkout(){
  if(!db[key()]||!(session().standalone||day>=90))return;
  if(!confirm('Удалить отдельную тренировку «'+activePlan().title+'»?'))return;
  db[key()]={sets:{},finished:false,standalone:true,deleted:true,plan:{title:activePlan().title,e:[]}};
  save();
  const ids=activeDays();day=ids.length?ids[0]:0;
  render();
}
function pxDeleteStandaloneExercise(e){
  if(!db[key()]||!(session().standalone||day>=90))return;
  if(!confirm('Удалить упражнение «'+e.name+'» из этой тренировки?'))return;
  const s=ensure();
  for(const id of Object.keys(s.sets||{}))if(id.startsWith(e.prefix+'-'))delete s.sets[id];
  for(const id of Object.keys(s.linked||{}))if(id.startsWith(e.prefix+'-'))delete s.linked[id];
  if(s.plan?.e?.[e.i]){
    s.plan.e[e.i].splice(e.j,1);
    if(!s.plan.e[e.i].length)s.plan.e.splice(e.i,1);
  }
  s.finished=false;save();render();
}
function pxOpenStandaloneForm(){
  pxStandaloneOpen=true;
  pxStandaloneDraft={title:'Отдельная тренировка',e:[]};
  render();
}
function pxStandaloneRow(g,idx,onRemove){
  const a=g[0],row=node('div','');row.className='px-standalone-row';
  row.append(node('span',(idx+1)+'. '+a[0]));
  const ctrls=node('div','');ctrls.className='px-standalone-controls';
  const setsInp=document.createElement('input');setsInp.type='number';setsInp.min=1;setsInp.max=30;setsInp.value=a[1];
  setsInp.oninput=()=>{const v=parseInt(setsInp.value,10);if(Number.isInteger(v)&&v>=1&&v<=30)a[1]=v;};
  const repsInp=document.createElement('input');repsInp.type='text';repsInp.value=a[2];repsInp.placeholder=a[3]?'сек':'12 или 8–12';
  repsInp.oninput=()=>{a[2]=repsInp.value.trim()||(a[3]?'30':'12');};
  const setsLbl=node('label','Подходы');setsLbl.append(setsInp);
  const repsLbl=node('label',a[3]?'Секунды':'Повторы');repsLbl.append(repsInp);
  ctrls.append(setsLbl,repsLbl,btn('Убрать',onRemove));
  row.append(ctrls);
  return row;
}
function pxRenderStandaloneForm(){
  if(!pxStandaloneOpen||!pxStandaloneDraft)return null;
  const card=node('div','');card.className='px-standalone-card';
  card.append(node('h3','Новая отдельная тренировка на '+$('date').value.split('-').reverse().join('.')));
  const titleInp=document.createElement('input');titleInp.type='text';titleInp.value=pxStandaloneDraft.title;titleInp.placeholder='Название тренировки';titleInp.style.width='100%';titleInp.oninput=()=>{pxStandaloneDraft.title=titleInp.value;};
  card.append(coachField('Название',titleInp));
  const list=node('div','');list.className='px-standalone-list';
  pxStandaloneDraft.e.forEach((g,idx)=>{
    list.append(pxStandaloneRow(g,idx,()=>{pxStandaloneDraft.e.splice(idx,1);render();}));
  });
  card.append(list);
  card.append(coachExercisePicker(a=>{
    pxStandaloneDraft.e.push([[a.name,3,a.timed?'30':'12',a.timed?'сек':null,null,a.mode||'']]);
    render();
  },'Добавить в тренировку'));
  const actions=node('div','');actions.className='tools';
  actions.append(btn('Создать и начать',()=>{
    try{
      if(!pxStandaloneDraft.e.length)return alert('Добавьте хотя бы одно упражнение.');
      const d=$('date').value,slot=pxNextStandaloneSlot(d),title=(pxStandaloneDraft.title||'').trim()||'Отдельная тренировка';
      db[d+'|'+slot]={sets:{},finished:false,standalone:true,plan:{title,e:clone(pxStandaloneDraft.e)}};
      day=slot;pxStandaloneOpen=false;pxStandaloneDraft=null;save();render();
    }catch(err){alert(err.message||err);}
  },'primary compact'),btn('Отмена',()=>{pxStandaloneOpen=false;pxStandaloneDraft=null;render();}));
  card.append(actions);
  return card;
}
function render(){const d=$('date').value,standalone=pxStandaloneSlots(d);if(!db[key()]&&!activeDays().includes(day)){if(activeDays().length)day=activeDays()[0];else if(standalone.length)day=standalone[0].slot;}const p=activePlan();$('tabs').replaceChildren();activeDays().forEach((i,n)=>$('tabs').append(btn('День '+(n+1),()=>{day=i;render()},i===day?'active':'')));standalone.forEach(({slot,s})=>$('tabs').append(btn(s.plan?.title||'Отдельная',()=>{day=slot;render()},slot===day?'active':'')));$('tabs').append(btn('+ Отдельная тренировка',pxOpenStandaloneForm));$('finishBtn').disabled=!p.e.length||(!db[key()]&&!activeDays().includes(day));$('title').textContent=p.title;syncExerciseContext();$('exercises').replaceChildren();const stForm=pxRenderStandaloneForm();if(stForm)$('exercises').append(stForm);
const sCur=session(),exercises=entries(key(),db[key()]).sort((a,b)=>Number(exerciseComplete(a,sCur))-Number(exerciseComplete(b,sCur))),first=exercises.find(e=>!exerciseComplete(e,sCur))?.prefix;
for(const e of exercises){
let card=node('div','');card.className='exercise';card.dataset.exercisePrefix=e.prefix;
let heading=node('h3','');heading.className='px-exercise-heading';
const title=btn('',()=>pxToggleExerciseCard(card,e),'px-exercise-toggle');
title.append(node('span',`${e.i+1}. ${e.name}`),node('small',`${e.count} × ${e.a[2]}${e.timed?' сек':''}${e.rest>0?' · отдых '+e.rest+'с':''}`));
let lockState=node('span','');lockState.className='px-exercise-state';lockState.hidden=true;title.append(lockState);
title.setAttribute('aria-controls','px-exercise-body-'+e.prefix);heading.append(title);card.append(heading);
let body=node('div','');body.className='px-exercise-body';body.id='px-exercise-body-'+e.prefix;card.append(body);
let edit=btn('Изменить',()=>toggleExerciseEdit(e.prefix),'compact px-exercise-edit');edit.hidden=true;body.append(edit);
let content=node('fieldset','');content.className='px-exercise-content';body.append(content);
content.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(card.isConnected)updateExerciseLocks();}));
if(e.a[4])content.append(node('p',e.a[4]));
const voiceBar=node('div','');voiceBar.className='px-voice-bar';
const voiceTop=node('div','');voiceTop.className='px-voice-top';
const voiceBtn=btn(pxVoiceRec?'⏹ Слушаю (нажмите, чтобы остановить)':'🎙 Надиктовать подход',()=>pxToggleVoiceSet(e,card,voiceBtn,voiceStatus,voiceBar),'compact px-voice-btn'+(pxVoiceRec?' px-voice-listening':''));
const restPill=btn(e.rest>0?'⏱ Отдых '+e.rest+'с':'⏱ Отдых: выкл',()=>{const opts=[0,60,90,120,150,180];const cur=opts.includes(e.rest)?e.rest:0;const next=opts[(opts.indexOf(cur)+1)%opts.length];let s=ensure();s.restOverrides??={};s.restOverrides[e.prefix]=next;e.rest=next;restPill.textContent=next>0?'⏱ Отдых '+next+'с':'⏱ Отдых: выкл';restPill.classList.toggle('active',next>0);save();},'compact px-rest-pill'+(e.rest>0?' active':''));
const voiceStatus=node('small','');voiceStatus.className='px-voice-status';voiceStatus.hidden=true;
voiceTop.append(voiceBtn,restPill);
voiceBar.append(voiceTop,voiceStatus);content.append(voiceBar);
let menu=node('details','');menu.className='px-exercise-tools';
menu.append(node('summary','Действия'));
let tools=node('div','');tools.className='tools';
tools.append(btn('Подставить прошлые',()=>{let s=ensure();for(let n=0;n<e.count;n++)for(let [side] of sides(e.mode)){let prev=previous(e,n,side);if(prev){let r=s.sets[e.prefix+'-'+n+(side?'-'+side:'')]??={};if(!r.done){pxInitSetMeta(r,e);if(r.weight==null||r.weight==='')r.weight=prev.weight;if(r.reps==null||r.reps==='')r.reps=prev.reps;}}}save();render()}),btn('+ Подход',()=>{if(e.count>=30)return;let s=ensure();s.extra??={};s.extra[e.prefix]=(s.extra[e.prefix]||0)+1;s.finished=false;save();render()}));tools.append(btn('Подтвердить заполненные',()=>pxConfirmPrefilled(e)),btn('Заменить упражнение',()=>startReplacement(e)),btn('Очистить',()=>clearExercise(e)));if((session().standalone||day>=90)&&db[key()])tools.append(btn('Удалить упражнение',()=>pxDeleteStandaloneExercise(e)));menu.append(tools);content.append(menu);
const tblHead=node('div','');tblHead.className='px-set-table-head';
tblHead.append(node('span','#'),node('span',e.timed?'—':'Кг'),node('span',e.timed?'Сек':'Повт.'),node('span','✓'));
content.append(tblHead);
for(let n=0;n<e.count;n++){let id=e.prefix+'-'+n;let box=node('div','');box.className='set-block px-set-table-row';box.dataset.setId=id;box.dataset.setExercisePrefix=e.prefix;appendSet(box,e,id,n,null);for(let a of session().linked?.[id]||[]){let child=node('div','');child.className='linked';let top=node('div','');top.className='head';top.append(node('strong',(a.name===e.name?'Дроп-сет: ':'Суперсет: ')+a.name),btn('Удалить',()=>{if(!confirm('Удалить дополнительный подход и его результаты?'))return;let s=ensure();s.linked[id]=s.linked[id].filter(x=>x.id!==a.id);for(let rid of Object.keys(s.sets))if(rid===a.id||rid.startsWith(a.id+'-'))delete s.sets[rid];s.finished=false;save();render()}));child.append(top);appendSet(child,{...a,a:['',1,'']},a.id,null);box.append(child)}const setComplete=pxSetBlockComplete(e,id,session());if(!pxPreviousSetCompletion.has(id))pxPreviousSetCompletion.set(id,setComplete);box.classList.toggle('px-set-complete',setComplete);content.append(box)}
const quickAddRow=node('div','');quickAddRow.className='px-quick-add-set';
quickAddRow.append(btn('+ Подход',()=>{if(e.count>=30)return;let s=ensure();s.extra??={};s.extra[e.prefix]=(s.extra[e.prefix]||0)+1;s.finished=false;save();render()},'compact'));
content.append(quickAddRow);
$('exercises').append(card);
const complete=exerciseComplete(e,session());
if(!pxPreviousCompletion.has(e.prefix))pxPreviousCompletion.set(e.prefix,complete);
pxSetExerciseOpen(card,pxOpenExercises.get(e.prefix)??false);
}if((session().standalone||day>=90)&&db[key()]){const addCard=node('div','');addCard.className='px-standalone-card';addCard.append(node('h3','Добавить упражнение в тренировку'),coachExercisePicker(a=>{let s=ensure();s.plan??={title:activePlan().title,e:[]};s.plan.e.push([[a.name,3,a.timed?'30':'12',a.timed?'сек':null,null,a.mode||'']]);s.finished=false;save();render();},'Добавить'),btn('Удалить тренировку',pxDeleteStandaloneWorkout));$('exercises').append(addCard);}if(me&&['admin','trainer'].includes(me.role)&&!athletePreview&&!session().standalone&&day<90&&activeDays().includes(day)){const archWrap=node('div','');archWrap.className='px-coach-actions';archWrap.style.margin='12px 0';archWrap.append(btn('Убрать тренировку в архив',pxArchiveActiveTrainingDay,'compact px-user-delete'));$('exercises').append(archWrap);}progress();history();}
async function pxArchiveActiveTrainingDay(){if(!me||!['admin','trainer'].includes(me.role)||athletePreview||switching||operations)return;const targetDay=config.plan?.[day];if(!targetDay||targetDay.archived)return;if(!confirm(`Убрать тренировку «${targetDay.title||'День '+(day+1)}» в архив? Вся история сохранится.`))return;const nextCfg=clone(config);nextCfg.plan[day].archived=true;try{config=await rpc('saveConfigV3',password,nextCfg,configBase);configBase=JSON.stringify(config);draft=null;persist();if(!activeDays().includes(day))selectStartupTraining();render();status('Тренировка убрана в архив ✓');}catch(e){alert(e.message||e);}}
function pxToggleSetDone(rid,e,primary,row,wInp,rInp,prev){
  let s=ensure(),r=s.sets[rid]??={};
  const wasDone=!!r.done;
  if(!s.startedAt)s.startedAt=new Date().toISOString();
  if(primary)pxInitSetMeta(r,e);
  if(!wasDone){
    if(!e.timed&&String(r.weight??'').trim()===''&&prev?.weight!=null){r.weight=prev.weight;if(wInp)wInp.value=prev.weight;}
    if(String(r.reps??'').trim()===''){
      const defReps=prev?.reps??(String(e.a?.[2]||'').match(/\d+/)?.[0]||'');
      if(defReps!==''){r.reps=defReps;if(rInp)rInp.value=defReps;}
    }
    pxCompleteSet(r,e,primary);
    if(!r.done)return alert('Укажите повторения для засчитывания подхода');
  }else{
    r.done=false;
  }
  row.classList.toggle('done',!!r.done);
  const chk=row.querySelector('.px-set-check');
  if(chk)chk.classList.toggle('active',!!r.done);
  s.finished=false;delete s.endedAt;save();progress();
  pxClearInputRestTimer();
  if(!wasDone&&r.done){
    pxTriggerRestAfterSet(e,rid,s);
  }else if(wasDone&&!r.done){
    pxLastRestTrigger={key:'',at:0};
  }
}
function appendSet(box,e,id,n,head=null){for(let [side,label] of sides(e.mode)){let rid=id+(side?'-'+side:''),r=session().sets[rid]||{},row=node('div','');row.className='set px-set-grid'+(r.done?' done':'');const numBadge=node('span',(n!==null?String(n+1):'+')+(side?' '+side:''));numBadge.className='px-set-num'+(side?' '+side:'');row.append(numBadge);let prev=n===null?null:previous(e,n,side);const wInp=document.createElement('input'),rInp=document.createElement('input');for(let [field,inp] of [['weight',wInp],['reps',rInp]]){inp.type='number';inp.min=0;inp.step=field==='weight'?'any':'1';inp.inputMode='decimal';inp.placeholder=field==='weight'?(prev?.weight!=null?String(prev.weight):'кг'):(prev?.reps!=null?String(prev.reps):(e.a?.[2]||'повт.')+(e.timed?' с':''));inp.value=r[field]??'';inp.disabled=e.timed&&field==='weight';inp.setAttribute('aria-label',(label?label+' ':'')+(field==='weight'?'Вес':e.timed?'Секунды':'Повторы'));inp.oninput=()=>change(rid,field,inp.value,e,n!==null,row,false);inp.onchange=()=>change(rid,field,inp.value,e,n!==null,row,true);row.append(inp)}
const chk=btn('✓',()=>pxToggleSetDone(rid,e,n!==null,row,wInp,rInp,prev),'px-set-check'+(r.done?' active':''));chk.type='button';chk.setAttribute('aria-label','Отметить подход');row.append(chk);box.append(row);if(prev){let t=node('div','Прошлый: '+(e.timed?'':(prev.weight??'—')+' кг × ')+(prev.reps??'—')+(e.timed?' с':''));t.className='prev';box.append(t)}}if(e.mode)box.append(btn('Копировать слева направо',()=>{let s=ensure(),l=s.sets[id+'-L']||{},r=s.sets[id+'-R']??={};if(n!==null)pxInitSetMeta(r,e);r.weight=l.weight??'';r.reps=l.reps??'';r.done=false;s.finished=false;save();render()},'compact px-copy-side'));}
function addLinked(e,id){if((session().linked?.[id]||[]).length>=10)return alert('Максимум 10 дополнительных подходов');if(confirm('Добавить дроп-сет того же упражнения? Отмена — выбрать другое упражнение для суперсета.'))insertLinked(id,e);else{target={mode:'linked',key:key(),id};showView('library')}}
function insertLinked(id,e){let s=ensure();s.linked??={};let list=s.linked[id]??=[];list.push({id:id+'-x'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),name:e.name,timed:!!e.timed,mode:e.mode||''});s.finished=false;save();render()}
function history(){$('history').replaceChildren();Object.entries(db).filter(([,s])=>s&&!s.deleted).sort((a,b)=>b[0].localeCompare(a[0])).forEach(([k,s])=>{let [d,i]=k.split('|'),label=+i>=90?(s.plan?.title||'Отдельная'):('День '+(+i+1));$('history').append(btn(d+' · '+label+' · '+rows(k,s).filter(r=>r.done).length+' подходов'+(s.finished?' · Завершена':''),()=>{$('date').value=d;day=+i;render();window.scrollTo(0,0)}))});}
function finish(){if(!activePlan().e.length)return;let rs=rows(key(),session()),done=rs.filter(r=>r.done),v=done.reduce((a,r)=>a+(r.volume||0),0);if(!confirm(`Завершить тренировку?${String.fromCharCode(10)}Подходы: ${done.length}/${rs.length}${String.fromCharCode(10)}Тоннаж: ${fmt(v)} кг`))return;let s=ensure();s.finished=true;s.finishedAt=new Date().toISOString();exerciseEditGrants.clear();save();progress();history();flush();}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.download='protocolx-'+clientId+'-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
let athleteTrainer=null;

const pxMeasureFields=[["weight","Масса тела, кг"],["chest","Грудь, см"],["upperArm","Плечо (обхват руки), см"],["forearm","Предплечье, см"],["waist","Талия, см"],["thigh","Бедро, см"],["calf","Голень, см"]];
const pxGoalNames={gain:'Набор',loss:'Снижение',maintain:'Поддержание'};
function latestAthleteWeight(){let rows=athleteMeasurements.measurements.filter(x=>x.data.date<=dateStr(new Date())&&typeof x.data.weight==='number').slice().sort((a,b)=>b.data.date.localeCompare(a.data.date)||b.createdAt.localeCompare(a.createdAt));if(!rows.length)return '—';const latest=rows.filter(x=>x.data.date===rows[0].data.date);return latest.length===1?fmt(latest[0].data.weight)+' кг':'Есть замеры';}
function toggleGoalTolerance(){$('pxGoalToleranceLabel').hidden=$('pxGoalMode').value!=='maintain';}
function renderMeasurements(){if(!clientId)return;let today=dateStr(new Date());if(!$('pxMeasureDate').value)$('pxMeasureDate').value=today;if(!$('pxGoalStart').value)$('pxGoalStart').value=today;toggleGoalTolerance();let history=$('pxMeasurementHistory');history.replaceChildren();let ms=athleteMeasurements.measurements.slice().sort((a,b)=>b.data.date.localeCompare(a.data.date)||b.createdAt.localeCompare(a.createdAt));for(let event of ms){let row=node('div','');row.className='px-measure-entry';row.append(node('strong',event.data.date.split('-').reverse().join('.')));for(let [k,label] of pxMeasureFields){if(event.data[k]!=null)row.append(node('p',label+': '+fmt(event.data[k])));}if(event.data.muscleMass!=null)row.append(node('p','Ранее записанная мышечная масса: '+fmt(event.data.muscleMass)+' кг'));if(event.data.method)row.append(node('small','Метод прежнего замера: '+event.data.method));history.append(row);}if(!ms.length)history.append(node('p','Замеров пока нет.'));let goals=athleteMeasurements.goals.slice().sort((a,b)=>b.data.start.localeCompare(a.data.start)||b.createdAt.localeCompare(a.createdAt));let active=goals.find(x=>x.data.start<=today);let describe=d=>pxGoalNames[d.mode]+' · '+fmt(d.min)+'–'+fmt(d.max)+' кг'+(d.D?' · допуск '+fmt(d.D)+' кг':'');$('pxActiveGoal').textContent=active?'Текущая цель: '+describe(active.data):'Цель пока не назначена.';let box=$('pxGoalHistory');box.replaceChildren();for(let x of goals){let row=node('div','');row.className='px-measure-entry';row.append(node('strong',x.data.start.split('-').reverse().join('.')),node('p',describe(x.data)));box.append(row);}if(!goals.length)box.append(node('p','Целей пока нет.'));}
function resetAthleteEntry(){pxNReset();athleteRetry=null;profileReturnView='';profileRetry=null;$('pxProfileForm').hidden=true;$('pxProfileStatus').textContent='';for(const id of ['pxProfileNameInput','pxProfileBirth','pxProfileStart','pxProfileHeightInput'])$(id).value='';for(let [k] of pxMeasureFields)$('pxMeasure_'+k).value='';for(let k of ['pxGoalMode','pxGoalMin','pxGoalMax','pxGoalTolerance','pxMeasurementStatus'])$(k).value='';$('pxMeasurementStatus').textContent='';$('pxMeasureDate').value=dateStr(new Date());$('pxGoalStart').value=dateStr(new Date());}
async function saveAthleteEntry(kind){if(!clientId||switching||athleteEntryBusy||operations)return;const status=$('pxMeasurementStatus');try{let data={},read=id=>{let v=$(id).value.trim();if(v==='')return null;let x=Number(v);if(!Number.isFinite(x)||x<=0)throw Error('Введите положительное число');return x;};if(kind==='measurement'){data.date=$('pxMeasureDate').value;for(let [k] of pxMeasureFields){let v=read('pxMeasure_'+k);if(v!==null)data[k]=v;}if(Object.keys(data).length<2)throw Error('Введите хотя бы один замер');}else{data={start:$('pxGoalStart').value,mode:$('pxGoalMode').value,min:read('pxGoalMin'),max:read('pxGoalMax')};if(data.mode==='maintain')data.D=read('pxGoalTolerance');}let payload=JSON.stringify(data);if(!athleteRetry||athleteRetry.id!==clientId||athleteRetry.kind!==kind||athleteRetry.payload!==payload){athleteRetry={id:clientId,kind,payload,requestId:crypto.randomUUID()};}athleteEntryBusy=true;$('pxMeasureSave').disabled=true;$('pxGoalSave').disabled=true;status.textContent='Сохранение…';athleteMeasurements=await rpc(kind,password,athleteRetry.requestId,data);athleteRetry=null;if(kind==='measurement'){for(let [k] of pxMeasureFields)$('pxMeasure_'+k).value='';}else{for(let k of ['pxGoalMode','pxGoalMin','pxGoalMax','pxGoalTolerance'])$(k).value='';}renderMeasurements();if(me.role==='client')renderAthleteHome();status.textContent='Сохранено в Google Таблице ✓';}catch(e){status.textContent='Не удалось сохранить: '+(e.message||e);}finally{athleteEntryBusy=false;$('pxMeasureSave').disabled=false;$('pxGoalSave').disabled=false;}}
function personalRecords(all=collect()){let best=new Map(),today=dateStr(new Date());for(let s of all){if(s.date>today)continue;for(let r of s.rows){if(!r.done||typeof r.weight!=='number'||!Number.isFinite(r.weight)||r.weight<=0)continue;let prev=best.get(r.name);if(!prev||r.weight>prev.weight||(r.weight===prev.weight&&(r.reps??-1)>(prev.reps??-1))){best.set(r.name,{name:r.name,weight:r.weight,reps:r.reps,timed:r.timed,date:s.date});}}}return [...best.values()].sort((a,b)=>a.name.localeCompare(b.name,'ru'));}
function renderPersonalRecords(){if(!isAthleteWorkspace())return;let records=personalRecords(),q=$('pxRecordSearch').value.trim().toLocaleLowerCase('ru'),box=$('pxRecordsList');$('pxRecordsCount').textContent='Упражнений с рекордами: '+records.length;box.replaceChildren();let visible=records.filter(r=>r.name.toLocaleLowerCase('ru').includes(q));for(let r of visible){let card=node('article','');card.className='px-athlete-card px-record-item';let info=node('div','');info.append(node('h3',r.name),node('small',r.date.split('-').reverse().join('.')+(r.reps!=null?' · '+fmt(r.reps)+(r.timed?' сек':' повт.') :'')));let weight=node('strong',fmt(r.weight)+' кг');card.append(info,weight);box.append(card);}if(!visible.length)box.append(node('p',records.length?'По запросу ничего не найдено.':'Рекорды появятся после выполнения подходов с записанным весом.'));}
function pxStatsV11(input={}){
 const version='1.1',clip=(x,a,b)=>Math.min(b,Math.max(a,x)),finite=x=>typeof x==='number'&&Number.isFinite(x),positive=x=>finite(x)&&x>0;
 const result=(status,value=null,source=null,reason='')=>({version,status,value,source,reason});
 const na=reason=>result('N/A',null,null,reason),invalid=reason=>result('INVALID',null,null,reason);
 const score=(n,source,estimated=false,stale=false)=>finite(n)?result(stale?'STALE':estimated?'ESTIMATED':'VALID',clip(n,0,100),source):invalid('Некорректный результат');
 const growth=(a,b)=>(b-a)/a;
 function weighted(pairs,read,coefficient,stale){
  if(!Array.isArray(pairs)||!pairs.length)return na('Нет согласованных контрольных пар');
  let sum=0,weights=0,estimated=false,source=[];
  for(const p of pairs){if(!p||typeof p!=='object')return invalid('Некорректная контрольная пара');const k=p.k??1;if(!positive(k))return invalid('Некорректный коэффициент');const q=read(p);if(q.error)return q.error;sum+=k*growth(q.a,q.b);weights+=k;estimated||=!!q.estimated;source.push({...q.source,k,base:q.a,current:q.b});}
  return score(50+coefficient*sum/weights,source,estimated,stale);
 }
 function work(s){return s&&s.type==='WORK'&&s.done===true&&!s.timed&&positive(s.weight)&&positive(s.reps)&&Number.isInteger(s.reps);}
 function strength(p){const a=p.baseline,b=p.current;if(!work(a)||!work(b)||a.reps>30||b.reps>30||p.comparable!==true||!['same','unknown'].includes(p.effort))return {error:na('Нет сопоставимых рабочих подходов')};const eff=s=>s.reps+(Number.isInteger(s.rir)&&s.rir>0?Math.min(s.rir,5):0);const e=s=>s.reps===1&&(!Number.isInteger(s.rir)||s.rir===0)?s.weight:100*s.weight/(52.2+41.9*Math.exp(-0.055*eff(s)));return {a:e(a),b:e(b),estimated:p.effort==='unknown'||p.contextAssumed===true,source:{exercise:p.exercise??null,baseline:a,current:b,baselineActual1RM:a.reps===1&&a.confirmed1RM===true?a.weight:null,currentActual1RM:b.reps===1&&b.confirmed1RM===true?b.weight:null}};}
 function endurance(p){const a=p.baseline,b=p.current;if(!work(a)||!work(b)||a.weight!==b.weight||p.comparable!==true||p.effort!=='same')return {error:na('Не подтверждены контрольный вес и усилие')};return {a:a.reps,b:b.reps,estimated:p.contextAssumed===true,source:{exercise:p.exercise??null,baseline:a,current:b}};}
 function muscle(m){if(!m)return na('Нет сопоставимых замеров');if(m.comparable!==true)return na('Метод или условия измерения не подтверждены');if(m.method==='skeletal-muscle-mass'){if(!positive(m.baseline)||!positive(m.current))return invalid('Некорректная мышечная масса');return score(50+500*growth(m.baseline,m.current),m,false,m.stale===true);}
  if(m.method==='circumferences'){const allowed=['chest','upper-arm','forearm','thigh','calf'];if(!Array.isArray(m.pairs)||!m.pairs.length)return na('Нет сопоставимых окружностей');const seen=new Set();return weighted(m.pairs,p=>{if(!allowed.includes(p.site)||seen.has(p.site)||!positive(p.baseline)||!positive(p.current))return {error:invalid('Некорректный набор окружностей')};seen.add(p.site);return {a:p.baseline,b:p.current,estimated:true,source:{site:p.site,method:m.method}};},500,m.stale===true);}
  return na('Метод измерения не согласован');}
 function discipline(d){if(!d||d.windowDays!==28||d.matched!==true)return na('Нет согласованного календаря и сопоставления назначений');let num=0,den=0,source={};for(const [key,k] of [['A',.5],['S',.4],['L',.1]]){const p=d[key];if(p==null)continue;if(!Number.isInteger(p.done)||p.done<0||!Number.isInteger(p.assigned)||p.assigned<0)return invalid('Некорректные данные соблюдения плана');if(p.assigned===0)continue;const fraction=clip(p.done/p.assigned,0,1);num+=k*fraction;den+=k;source[key]={...p,fraction};}return den?score(100*num/den,{windowDays:28,components:source},false,d.stale===true):na('Нет применимых назначений');}
 function dayNum(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return null;const t=Date.parse(s+'T00:00:00Z');return finite(t)&&new Date(t).toISOString().slice(0,10)===s?t/86400000:null;}
 function mean(window){if(!window||!Array.isArray(window.days))return {error:na('Нет подготовленных замеров')};const end=dayNum(window.end);if(end===null)return {error:invalid('Некорректная дата окна')};const seen=new Set();let sum=0;for(const m of window.days){if(!m)return {error:invalid('Некорректный замер')};const date=dayNum(m.date);if(date===null||date>end||date<end-6||!positive(m.kg))return {error:invalid('Некорректный замер в 7-дневном окне')};if(seen.has(date))return {error:na('Нужно согласовать обработку нескольких замеров за день')};seen.add(date);sum+=m.kg;}return seen.size<3?{error:na('Нужно минимум 3 разных дня в 7-дневном окне')}:{value:sum/seen.size};}
 function bodyWeight(b){if(!b||!b.goal)return na('Нет согласованной цели массы тела');const g=b.goal;if(!positive(g.min)||!positive(g.max)||g.min>g.max||!['gain','loss','maintain'].includes(g.mode))return invalid('Некорректная цель массы тела');const now=mean(b.current);if(now.error)return now.error;const dist=w=>Math.max(g.min-w,0,w-g.max);if(g.mode==='maintain'){if(!positive(g.D))return invalid('Не задан положительный индивидуальный допуск');return score(100*(1-dist(now.value)/g.D),{goal:g,current:b.current,currentMean:now.value},false,b.stale===true);}
  const base=mean(b.baseline);if(base.error)return base.error;if(g.mode==='gain'?base.value>=g.min:base.value<=g.max)return invalid('Базовый вес не соответствует направлению цели');return score(100*(1-dist(now.value)/dist(base.value)),{goal:g,baseline:b.baseline,current:b.current,baselineMean:base.value,currentMean:now.value},false,b.stale===true);}
 return {STR:weighted(input.str?.pairs,strength,100,input.str?.stale===true),END:weighted(input.end?.pairs,endurance,100,input.end?.stale===true),MUS:muscle(input.mus),DSC:discipline(input.dsc),BW:bodyWeight(input.bw)};
}
const pxStatsMeta=[['STR','Сила','Нужны два сопоставимых рабочих подхода в разные дни: положительный вес, от 1 до 30 повторений.'],['END','Мышечная выносливость','Нужны рабочие подходы при одинаковом весе и одинаковом количестве повторений в запасе.'],['MUS','Мышечное развитие','Нужны сопоставимые обхваты груди, плеча, предплечья, бедра или голени. Оценка по окружностям приблизительная.'],['DSC','Соблюдение плана','Нужен календарь назначений и правила сопоставления за 28 дней.'],['BW','Масса тела','Нужны согласованная цель и минимум 3 дня взвешивания за 7 дней.']];

function pxProgramProgress(plan,history,today){
 const active=new Map(), buckets=new Map(), positive=x=>typeof x==='number'&&Number.isFinite(x)&&x>0;
 const variant=(name,mode)=>JSON.stringify([name,mode||'']);
 for(const day of plan||[]){if(day.archived)continue;for(const group of day.e||[])for(const a of group){if(!a[3]&&a[0]){const k=variant(a[0],a[5]);active.set(k,{name:a[0],mode:a[5]||''});}}}
 for(const s of history){if(s.date>today)continue;for(const r of s.rows){const key=variant(r.name,r.mode);if(!active.has(key)||r.type!=='WORK'||!r.done||r.timed||!positive(r.weight)||!positive(r.reps)||!Number.isInteger(r.reps)||typeof r.context!=='string'||!r.context.trim())continue;const sub=JSON.stringify([key,r.side||'']);if(!buckets.has(sub))buckets.set(sub,[]);buckets.get(sub).push({...r,date:s.date,session:s.key});}}
 const str=[],end=[],coverage={STR:[],END:[]};let total=active.size;
 for(const [key,ex] of active){for(const [kind,target] of [['STR',str],['END',end]]){const pairs=[];const sides=ex.mode==='arm'||ex.mode==='leg'?['L','R']:[''];for(const side of sides){let rows=(buckets.get(JSON.stringify([key,side]))||[]).slice().sort((a,b)=>a.session.localeCompare(b.session)||(a.order-b.order));if(kind==='STR')rows=rows.filter(r=>r.reps<=30);else rows=rows.filter(r=>Number.isInteger(r.rir)&&r.rir>=0);if(!rows.length)continue;const base=rows[0];const comparable=rows.filter(r=>r.date>base.date&&r.context===base.context&&(kind==='STR'?true:(r.weight===base.weight&&r.rir===base.rir)));if(!comparable.length)continue;const lastDate=comparable.at(-1).date;const current=comparable.find(r=>r.date===lastDate);pairs.push({exercise:ex.name+(side?' · '+(side==='L'?'левая':'правая')+' сторона':''),baseline:base,current,comparable:true,contextAssumed:base.contextAssumed===true||current.contextAssumed===true,effort:base.rir==null||current.rir==null?'unknown':'same'});}
 if(pairs.length===sides.length){for(const p of pairs)target.push({...p,k:1/pairs.length});coverage[kind].push(ex.name);}}
 }
 return {str:{pairs:str},end:{pairs:end},coverage,total};
}
function athleteProgramInput(){const plan=(config.plan||[]).map(p=>p.archived?p:newPlan(p)),history=[];for(const [k,s] of Object.entries(db)){let rs=[];for(const e of entries(k,s)){for(let i=0;i<e.count;i++)for(const [side] of sides(e.mode)){const id=e.prefix+'-'+i+(side?'-'+side:''),raw=s.sets?.[id];if(!raw?.done)continue;const row=rowData(s,id,e.name,e.timed,'');rs.push({...row,name:e.name,mode:e.mode||'',side,order:i,type:raw.statsType||'UNKNOWN',context:raw.statsContext||'',contextAssumed:raw.statsContextAssumed===true,rir:Number.isInteger(raw.statsRir)&&raw.statsRir>=0?raw.statsRir:null});}}history.push({key:k,date:k.split('|')[0],rows:rs});}return pxProgramProgress(plan,history,dateStr(new Date()));}
function changeStatsMeta(id,field,value,e){if(athletePreview)return;const s=ensure(),r=s.sets[id]??={};pxInitSetMeta(r,e);r[field]=value;if(field==='statsType'&&value==='WORK')pxInitSetMeta(r,e,true);save();}
function statsSetOptions(box,e,rid,r){if(e.timed)return;const grid=node('div','');grid.className='px-set-stats-grid';const field=(label,control)=>{const l=node('label','');l.append(node('span',label),control);grid.append(l);};const type=document.createElement('select');for(const [v,t] of [['WORK','Рабочий'],['WARMUP','Разминка'],['UNKNOWN','Не указан']]){const o=node('option',t);o.value=v;type.append(o);}type.value=pxSetType(r);type.onchange=()=>changeStatsMeta(rid,'statsType',type.value,e);field('Тип подхода',type);const rir=document.createElement('input');rir.type='number';rir.min='0';rir.step='1';rir.placeholder='0';rir.value=r.statsRir??0;rir.inputMode='numeric';rir.onchange=()=>{const v=rir.value.trim();if(v!==''&&(!Number.isInteger(Number(v))||Number(v)<0)){rir.value=session().sets[rid]?.statsRir??0;return;}const value=v===''?0:Number(v);rir.value=value;changeStatsMeta(rid,'statsRir',value,e);};field('Повторения в запасе',rir);box.append(grid);}
function renderAthleteStats(){if(!isAthleteWorkspace())return;const input=athleteProgramInput(),stats=pxStatsV11(input);const statusLabels={VALID:'Сопоставимые данные',ESTIMATED:'Приблизительная оценка',STALE:'Данные устарели','N/A':'Нет данных',INVALID:'Ошибка данных'};const homeRadar=$('pxHomeStatsRadar'),details=$('pxStatsDetails'),radar=$('pxStatsRadar');homeRadar.replaceChildren();details.replaceChildren();radar.replaceChildren();for(const [code,label,hint] of pxStatsMeta){const s=stats[code],value=s.value===null?'—':fmt(s.value);const card=node('article','');card.className='px-athlete-card px-stats-detail';const top=node('div','');top.className='px-stats-detail-title';top.append(node('h3',label),node('strong',value));card.append(top,node('small',statusLabels[s.status]||'Нет данных'),node('p',s.value===null?hint:'Персональная характеристика, версия '+s.version));if(code==='STR'||code==='END'){card.append(node('p','Проанализировано '+input.coverage[code].length+' из '+input.total+' упражнений программы'));if(Array.isArray(s.source)){const groups=new Map();for(const q of s.source){const name=q.exercise.split(' · ')[0];const g=(q.current-q.base)/q.base*100;const old=groups.get(name)||{sum:0,k:0};old.sum+=q.k*g;old.k+=q.k;groups.set(name,old);}for(const [name,q] of groups){const delta=q.sum/q.k;const line=node('div','');line.className='px-stat-exercise';line.append(node('span',name),node('strong',(delta>0?'+':'')+fmt(delta)+'%'));card.append(line);}}}details.append(card);}const NS='http://www.w3.org/2000/svg';const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 360 275');svg.setAttribute('role','img');svg.setAttribute('aria-label','Пять независимых характеристик. Контур не замыкается через отсутствующие значения.');function element(tag,attrs,txt){let e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(txt!==undefined)e.textContent=txt;svg.append(e);return e;}const center=[180,134],radius=94;const pt=(i,r)=>{let a=-Math.PI/2+i*2*Math.PI/5;return [center[0]+Math.cos(a)*r,center[1]+Math.sin(a)*r]};for(const tick of [25,50,75,100]){element('polygon',{points:pxStatsMeta.map((_,i)=>pt(i,radius*tick/100).join(',')).join(' '),fill:'none',stroke:'#393530','stroke-width':1});}for(let i=0;i<5;i++){let p=pt(i,radius),l=pt(i,radius+24);element('line',{x1:center[0],y1:center[1],x2:p[0],y2:p[1],stroke:'#393530'});const labels=['Сила','Выносливость','Мышцы','Дисциплина','Вес'];const anchors=['middle','middle','middle','middle','middle'];if(i===1||i===4){l=pt(i,radius+25);l[1]-=15;}element('text',{x:l[0],y:l[1]+(i===2||i===3?10:4),'text-anchor':anchors[i],fill:'#B8F03A','font-size':12,'font-weight':400},labels[i]);}const complete=pxStatsMeta.every(([k])=>Number.isFinite(stats[k].value));if(complete)element('polygon',{points:pxStatsMeta.map(([k],i)=>pt(i,radius*stats[k].value/100).join(',')).join(' '),fill:'#B8F03A','fill-opacity':.14,stroke:'none'});for(let i=0;i<5;i++){const a=stats[pxStatsMeta[i][0]],j=(i+1)%5,b=stats[pxStatsMeta[j][0]];if(a.value!==null){let p=pt(i,radius*a.value/100);element('circle',{cx:p[0],cy:p[1],r:3.5,fill:'#B8F03A'});if(b.value!==null){let q=pt(j,radius*b.value/100);element('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:'#B8F03A','stroke-width':2.5,'stroke-linecap':'round'});}}}if(pxStatsMeta.every(([k])=>stats[k].value===null))element('text',{x:180,y:138,'text-anchor':'middle',fill:'#B8B8BD','font-size':12},'Нет данных');radar.append(svg);homeRadar.append(svg.cloneNode(true));}
function pxElapsedMonths(start,today){if(typeof start!=='string'||!start||start>today)return null;let [y,m,d]=start.split('-').map(Number),[Y,M,D]=today.split('-').map(Number);if(![y,m,d,Y,M,D].every(Number.isFinite))return null;return Math.max(0,(Y-y)*12+M-m-(D<d?1:0));}
function pxPluralYears(n){return n%100>=11&&n%100<=14?'лет':n%10===1?'год':n%10>=2&&n%10<=4?'года':'лет';}
function pxExperience(months){if(months==null)return '—';const y=Math.floor(months/12),m=months%12;return (y?y+' '+pxPluralYears(y)+(m?' ':''):'')+(m?m+' мес.':y?'':'< 1 мес.');}
let profileReturnView='',profileRetry=null,profileSaving=false;
function renderAthleteProfile(){if(!isAthleteWorkspace()||!clientId)return;const today=dateStr(new Date()),p=athleteMeasurements.profile?.data||{},months=pxElapsedMonths(p.birthDate,today),age=months===null?null:Math.floor(months/12);$('pxProfileAge').textContent=age===null?'—':age+' '+pxPluralYears(age);$('pxProfileHeight').textContent=typeof p.height==='number'?fmt(p.height)+' см':'—';$('pxProfileWeight').textContent=latestAthleteWeight();$('pxProfileExperience').textContent=pxExperience(pxElapsedMonths(p.trainingStart,today));const active=athleteMeasurements.goals.slice().sort((a,b)=>b.data.start.localeCompare(a.data.start)||b.createdAt.localeCompare(a.createdAt)).find(x=>x.data.start<=today)?.data;$('pxProfileGoal').textContent=active?pxGoalNames[active.mode]:'Не назначена';$('pxProfileGoalDetail').textContent=active?'Целевой вес: '+fmt(active.min)+'–'+fmt(active.max)+' кг':'Целевые параметры пока не заданы';$('pxProfileGoalStatus').textContent=active?'Прогресс к цели пока не рассчитан':'Добавьте цель в разделе «Цели»';const editable=!!me&&(me.role==='client'||selfAthleteMode||athletePreview);$('pxProfileEdit').hidden=!editable;$('pxProfileSettings').hidden=!editable;if(!editable)$('pxProfileForm').hidden=true;pxApplyAvatar();}
function openProfileSection(v,anchor){profileReturnView='profile';if(v==='records')$('pxRecordSearch').value='';showView(v);if(anchor)$(anchor).scrollIntoView({block:'start'});}
function returnFromAthleteDetails(){const destination=profileReturnView==='profile'&&isAthleteWorkspace()?'profile':isAthleteWorkspace()?'home':'users';profileReturnView='';showView(destination);}
function openProfileHistory(){showView('training');const h=$('pxTrainingHistory');h.open=true;h.scrollIntoView({block:'start'});}
function closeAthleteProfileEditor(){if(profileSaving)return;$('pxProfileForm').hidden=true;$('pxProfileStatus').textContent='';}
function editAthleteProfile(){if(!clientId||profileSaving)return;const p=athleteMeasurements.profile?.data||{},today=dateStr(new Date());$('pxProfileNameInput').value=athletePreview?clientName:(me?.name||'');$('pxProfileBirth').max=today;$('pxProfileStart').max=today;$('pxProfileBirth').value=p.birthDate||'';$('pxProfileStart').value=p.trainingStart||'';$('pxProfileHeightInput').value=p.height??'';$('pxProfileStatus').textContent='';$('pxProfileForm').hidden=false;$('pxProfileForm').scrollIntoView({block:'start'});}
async function saveAthleteProfile(){if(!clientId||switching||operations||profileSaving)return;const status=$('pxProfileStatus');try{const prev=athleteMeasurements.profile?.data||{},data={};if(prev.avatar)data.avatar=prev.avatar;const customName=$('pxProfileNameInput').value.trim(),birth=$('pxProfileBirth').value,start=$('pxProfileStart').value,height=$('pxProfileHeightInput').value.trim(),today=dateStr(new Date());if(customName)data.name=customName;for(const [k,v] of [['birthDate',birth],['trainingStart',start]]){if(v){if(v<'1900-01-01'||v>today)throw Error('Проверьте даты');data[k]=v;}}if(birth&&start&&start<birth)throw Error('Начало тренировок не может быть раньше даты рождения');if(height!==''){const h=Number(height);if(!Number.isFinite(h)||h<=0||h>300)throw Error('Укажите рост в сантиметрах (до 300)');data.height=h;}const payload=JSON.stringify(data);if(!profileRetry||profileRetry.id!==clientId||profileRetry.payload!==payload)profileRetry={id:clientId,payload,requestId:crypto.randomUUID()};profileSaving=true;$('pxProfileSave').disabled=true;status.textContent='Сохранение…';athleteMeasurements=await rpc('profile',password,profileRetry.requestId,data);profileRetry=null;if(customName){clientName=customName;if(!athletePreview&&me)me.name=customName;const u=users.find(x=>x.id===clientId);if(u)u.name=customName;$('pxProfileName').textContent=customName;$('pxGreeting').textContent='Добро пожаловать, '+customName+'!';}$('pxProfileForm').hidden=true;renderAthleteProfile();status.textContent='Профиль сохранён ✓';}catch(e){status.textContent='Не удалось сохранить: '+(e.message||e);}finally{profileSaving=false;$('pxProfileSave').disabled=false;}}
function pxApplyAvatar(){
  const src=athleteMeasurements.profile?.data?.avatar||'';
  const topAv=document.querySelector('#homeView .px-top-avatar');
  const profAv=document.querySelector('#profileView .px-profile-avatar');
  const initial=((athletePreview?clientName:me?.name)||'A').trim().replace(/^@/,'').charAt(0).toUpperCase()||'A';
  if(topAv){
    if(src){topAv.innerHTML='';const img=document.createElement('img');img.src=src;img.alt='Аватар';topAv.append(img);}
    else topAv.textContent=initial;
  }
  if(profAv){
    if(src){profAv.innerHTML='';const img=document.createElement('img');img.src=src;img.alt='Аватар';profAv.append(img);}
    else profAv.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/></svg>';
  }
}
async function pxUploadAvatar(input){
  const file=input?.files?.[0];
  if(!file||!clientId||switching||profileSaving)return;
  const st=$('pxProfileStatus');
  try{
    st.textContent='Загрузка фото…';
    const dataUrl=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onerror=()=>reject(Error('Не удалось прочитать файл'));
      reader.onload=()=>{
        const img=new Image();
        img.onerror=()=>reject(Error('Неподдерживаемый формат изображения'));
        img.onload=()=>{
          const size=256,canvas=document.createElement('canvas');
          canvas.width=size;canvas.height=size;
          const ctx=canvas.getContext('2d');
          const side=Math.min(img.width,img.height);
          const sx=(img.width-side)/2,sy=(img.height-side)/2;
          ctx.drawImage(img,sx,sy,side,side,0,0,size,size);
          resolve(canvas.toDataURL('image/jpeg',0.84));
        };
        img.src=reader.result;
      };
      reader.readAsDataURL(file);
    });
    const prev=athleteMeasurements.profile?.data||{};
    const nextData={...prev,avatar:dataUrl};
    profileSaving=true;
    athleteMeasurements=await rpc('profile',password,crypto.randomUUID(),nextData);
    pxApplyAvatar();
    st.textContent='Фото профиля сохранено ✓';
  }catch(e){
    alert(e.message||e);
    st.textContent='';
  }finally{
    profileSaving=false;
    input.value='';
  }
}
function renderAthleteHome(){if(!isAthleteWorkspace())return;const topAv=document.querySelector('#homeView .px-top-avatar');if(topAv)topAv.textContent=((athletePreview?clientName:me.name)||'A').trim().replace(/^@/,'').charAt(0).toUpperCase()||'A';let today=dateStr(new Date()),ids=activeDays(),next=chooseInitialDay(db,today),p=ids.includes(next)?config.plan[next]:null;let all=collect().filter(s=>s.date<=today&&s.rows.some(r=>r.done));let start=new Date(today+'T12:00:00');start.setDate(start.getDate()-(start.getDay()+6)%7);let cutoff=dateStr(start);let best=personalRecords(all);$('pxGreeting').textContent='Добро пожаловать, '+(athletePreview?clientName:me.name)+'!';$('pxTrainerName').textContent=athleteTrainer?.name||'Тренер не указан';$('pxNextWorkout').textContent=p?.title||'Программа пока не назначена';$('pxNextDetails').textContent=p?'День '+(ids.indexOf(next)+1)+' · '+p.e.reduce((n,g)=>n+g.length,0)+' упражнений':'Обратитесь к тренеру';$('pxStartWorkout').disabled=!p;$('pxProfileName').textContent=athletePreview?clientName:me.name;$('pxProfileTrainer').textContent='Тренер: '+(athleteTrainer?.name||'не указан');let metrics=$('pxHomeMetrics');metrics.replaceChildren();for(let [label,value] of [['Тренировки',all.length],['За неделю',all.filter(s=>s.date>=cutoff).length],['Масса тела',latestAthleteWeight()],['Личные рекорды',best.length]]){let isRecords=label==='Личные рекорды',isWeight=label==='Масса тела';let card=node(isRecords||isWeight?'button':'div','');card.className='px-home-metric'+(isRecords||isWeight?' px-records-link':'');card.append(node('b',String(value)),node('small',label));if(isRecords){card.type='button';card.setAttribute('aria-label','Личные рекорды: '+value+'. Открыть список');card.append(node('span','›'));card.onclick=()=>{$('pxRecordSearch').value='';showView('records')};}if(isWeight){card.type='button';card.append(node('span','›'));card.onclick=()=>showView('measurements');}metrics.append(card);}renderRecentResults(all);renderAthleteStats();renderAthleteProfile();}
function renderRecentResults(all){let box=$('pxRecentResults');box.replaceChildren();let latest=new Map();for(let s of all.slice().reverse()){for(let r of s.rows){if(!r.done||latest.has(r.name))continue;let candidates=s.rows.filter(x=>x.done&&x.name===r.name);let top=candidates.reduce((a,b)=>(b.weight??0)>(a.weight??0)||(b.weight??0)===(a.weight??0)&&(b.reps??0)>(a.reps??0)?b:a);latest.set(r.name,top);}}for(let [name,r] of [...latest].slice(0,3)){let line=node('div','');line.className='px-recent-row';let value=r.timed?(r.reps===null?'—':fmt(r.reps)+' сек'):(r.weight===null?'':fmt(r.weight)+' кг · ')+(r.reps===null?'—':fmt(r.reps)+' повт.');line.append(node('span',name),node('strong',value));box.append(line);}if(!latest.size)box.append(node('p','Результаты появятся после первой тренировки.'));}
function startAthleteWorkout(){if(!isAthleteWorkspace()||!activeDays().length)return;selectStartupTraining();render();showView('training');}
function showView(v){if(['measurements','nutrition'].includes(v)&&!clientId)return;if(['home','profile','records','stats'].includes(v)&&!isAthleteWorkspace())return;if(athletePreview&&!['home','profile','records','stats','measurements','training','analytics','library','nutrition'].includes(v))return;if(!['records','measurements'].includes(v))profileReturnView='';view=v;for(let b of $('pxAthleteNav').querySelectorAll('button'))b.classList.toggle('active',b.dataset.view===(['records','stats','measurements'].includes(v)?(profileReturnView==='profile'?'profile':'home'):v==='analytics'?'home':v));if(v==='home'||v==='profile')renderAthleteHome();if(v==='records')renderPersonalRecords();if(v==='stats')renderAthleteStats();if(v==='measurements')renderMeasurements();for(let x of ['training','analytics','library','coach','users','home','profile','records','stats','measurements','nutrition'])$(x+'View').hidden=x!==v;for(let [x,id] of [['training','navTrain'],['analytics','navAnalytics'],['library','navLibrary'],['coach','navCoach'],['users','navUsers'],['nutrition','navNutrition']])$(id).classList.toggle('active',x===v);if(v==='training')pxEnsureMicOnce();if(v==='users')renderUsers();if(v==='nutrition')pxNLoad();if(v==='analytics')analytics();if(v==='library')renderLibrary();if(v==='coach'&&coach)renderCoach();pxSyncCoachFloatSave();window.scrollTo(0,0)}function viewAnalytics(open){showView(open?'analytics':'training')}
function collect(){return Object.entries(db).map(([k,s])=>({key:k,date:k.split('|')[0],day:+k.split('|')[1],finished:!!s.finished,rows:rows(k,s)})).sort((a,b)=>a.key.localeCompare(b.key));}
let selectedExercise='',swipeStart=null,progressData=null;
function updateExerciseFilter(){exerciseNames=[...new Set([...(config.plan||[]).filter(p=>!p.archived).flatMap(p=>p.e.flatMap(g=>g.map(a=>a[0]))),...collect().flatMap(s=>s.rows.map(r=>r.name))])];if(!exerciseNames.includes(selectedExercise))selectedExercise=exerciseNames[0]||'';}
function moveExercise(step){if(!exerciseNames.length)return;let i=exerciseNames.indexOf(selectedExercise);selectedExercise=exerciseNames[(i+step+exerciseNames.length)%exerciseNames.length];if(progressData)renderExerciseProgress(progressData.all,progressData.sessions);}
function renderExerciseProgress(all,sessions){progressData={all,sessions};let name=selectedExercise; $('exerciseName').textContent=name||'Нет упражнений';$('exercisePosition').textContent=exerciseNames.length?(exerciseNames.indexOf(name)+1)+' / '+exerciseNames.length:'';let history=all.flatMap(s=>s.rows.filter(r=>r.done&&r.name===name));let timed=history.some(r=>r.timed);$('repsTitle').textContent=timed?'Максимальное время, сек':'Максимум повторений';for(let [measure,id,record,unit] of [['weight','weightChart','weightRecord',' кг'],['reps','repsChart','repsRecord',timed?' сек':' повт.']]){let points=[];for(let s of sessions){let vs=s.rows.filter(r=>r.done&&r.name===name&&(measure!=='weight'||!r.timed)).map(r=>r[measure]).filter(v=>v!==null);if(vs.length)points.push({label:s.date+' · '+(s.day+1),value:Math.max(...vs)})}chart(id,points);let records=history.filter(r=>measure!=='weight'||!r.timed).map(r=>r[measure]).filter(v=>v!==null);$(record).textContent=records.length?'Рекорд: '+fmt(Math.max(...records))+unit:'Рекорд пока не записан.';}let volume=sessions.flatMap(s=>s.rows.filter(r=>r.done&&r.name===name)).reduce((a,r)=>a+(r.volume??0),0);$('exerciseVolume').textContent='Тоннаж упражнения за период: '+fmt(volume)+' кг';}
$('progressSwipe').addEventListener('touchstart',e=>{swipeStart=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;},{passive:true});
$('progressSwipe').addEventListener('touchend',e=>{if(!swipeStart)return;let t=e.changedTouches[0],dx=t.clientX-swipeStart[0],dy=t.clientY-swipeStart[1];swipeStart=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)moveExercise(dx<0?1:-1);},{passive:true});
$('progressSwipe').addEventListener('touchcancel',()=>{swipeStart=null;},{passive:true});
const catalogGroups={
'Спина':{'Блок':['Тяга верхнего блока','Тяга верхнего блока широким хватом','Тяга верхнего блока узким хватом','Тяга верхнего блока нейтральным хватом','Тяга верхнего блока обратным хватом','Тяга верхнего блока одной рукой','Горизонтальная тяга','Горизонтальная тяга широким хватом','Горизонтальная тяга одной рукой','Тяга нижнего блока узким хватом','Тяга нижнего блока канатом к поясу','Тяга блока одной рукой','Пуловер','Тяга прямыми руками','Шраги на нижнем блоке'],'Гантели':['Тяга гантели','Тяга гантели с упором в скамью','Тяга одной гантели в наклоне без упора','Тяга двух гантелей в наклоне','Тяга гантелей с опорой грудью','Пуловер с гантелью','Шраги с гантелями'],'Штанга':['Тяга штанги в наклоне','Тяга штанги в наклоне обратным хватом','Тяга Пендли','Тяга Т-грифа','Становая тяга','Становая тяга на прямых ногах','Тяга с плинтов','Шраги со штангой'],'Тренажёр':['Рычажная тяга','Тяга Хаммера сверху','Тяга Хаммера сверху одной рукой','Тяга Хаммера горизонтальная','Тяга в тренажёре сидя','Тяга в Смите в наклоне','Гиперэкстензия','Гиперэкстензия с весом'],'Собственный вес':['Подтягивания','Подтягивания широким хватом','Подтягивания узким хватом','Подтягивания обратным хватом','Подтягивания нейтральным хватом','Подтягивания с отягощением','Подтягивания в гравитроне','Негативные подтягивания','Австралийские подтягивания']},
'Грудь':{'Штанга':['Жим штанги лёжа','Жим штанги лёжа с паузой','Жим штанги на наклонной скамье','Жим штанги на наклонной скамье 30°','Жим штанги на наклонной скамье 45°','Жим штанги на скамье с обратным наклоном','Жим штанги узким хватом'],'Гантели':['Жим гантелей лёжа','Жим гантелей с паузой','Жим гантелей на наклонной скамье','Жим гантелей на наклонной скамье 30°','Жим гантелей на скамье с обратным наклоном','Жим гантелей нейтральным хватом','Жим гантели одной рукой','Разведение гантелей лёжа','Разведение гантелей на наклонной скамье','Жим-сведение (Свенд-пресс)'],'Блок':['Кроссовер сверху','Кроссовер снизу','Кроссовер на уровне груди','Кроссовер одной рукой','Сведение в кроссовере сидя на наклонной','Сведения в кроссовере стоя','Жим в кроссовере'],'Тренажёр':['Жим от груди','Жим от груди одной рукой','Жим в Хаммере','Жим в Хаммере на наклонной','Бабочка','Бабочка одной рукой','Жим в Смите лёжа','Жим в Смите на наклонной скамье'],'Собственный вес':['Отжимания','Отжимания с широкой постановкой рук','Отжимания с узкой постановкой рук','Отжимания на брусьях','Отжимания с ногами на возвышении','Отжимания с отягощением','Отжимания от опоры','Отжимания на кольцах','Плиометрические отжимания']},
'Дельты':{'Гантели':['Махи в стороны','Махи в стороны с паузой','Махи в стороны сидя','Махи в стороны одной рукой с опорой','Махи на заднюю дельту','Разведения в наклоне с гантелями','Махи в наклоне с опорой','Жим гантелей сидя','Жим гантелей сидя нейтральным хватом','Жим гантелей стоя','Жим гантели одной рукой стоя','Жим Арнольда','Подъём гантелей перед собой','Протяжка с гантелями','Тяга гантелей к подбородку'],'Блок':['Махи в сторону на нижнем блоке','Махи в сторону с канатом','Отведение руки в кроссовере из-за спины','Обратные разведения в кроссовере','Тяга каната к лицу','Тяга каната ко лбу','Подъём рук перед собой на блоке','Протяжка на нижнем блоке'],'Штанга':['Жим штанги стоя','Армейский жим','Жим штанги сидя','Жим штанги из-за головы','Тяга штанги к подбородку','Тяга штанги к груди широким хватом'],'Тренажёр':['Жим сидя в тренажёре','Жим в Хаммере на плечи','Жим в Смите сидя','Обратная бабочка','Обратная бабочка одной рукой','Махи в тренажёре','Махи в тренажёре одной рукой']},
'Ноги':{'Штанга':['Присед со штангой','Присед с паузой','Присед с широкой постановкой','Присед с узкой постановкой','Присед со штангой на ящик','Фронтальный присед','Зерчер-присед','Присед со штангой над головой','Румынская тяга','Присед плие (как становая)','Становая тяга сумо','Выпады со штангой','Выпады назад со штангой','Выпады в движении со штангой','Болгарские выпады со штангой','Сплит-присед со штангой','Зашагивания со штангой','Подъём на носки со штангой'],'Гантели':['Выпады','Выпады вперёд с гантелями','Выпады на месте с гантелями','Выпады с прямой задней ногой','Выпады с возвышения','Скрестные выпады с гантелями','Боковые выпады','Шагающие выпады','Гоблет-присед','Гоблет-присед с паузой','Присед с гантелями на плечах','Присед с гантелями по бокам','Болгарские выпады','Зашагивания на тумбу с гантелями','Румынская тяга с гантелями','Румынская тяга на одной ноге','Сисси-присед с гантелью','Подъём на носки с гантелями'],'Гиря':['Гоблет-присед с гирей','Гоблет-присед с двумя гирями','Выпады с гирей','Болгарские выпады с гирей','Румынская тяга с гирей'],'Тренажёр':['Жим ногами','Жим ногами одной ногой','Жим ногами широкой постановкой','Жим ногами узкой постановкой','Жим ногами с высокой постановкой стоп','Жим ногами с низкой постановкой стоп','Гакк-присед','Гакк-присед лицом к тренажёру','Маятниковый присед','Разгибание ног','Разгибание ног по одной ноге','Сгибания','Сгибание ног лёжа','Сгибание ног сидя','Сгибание ног стоя','Сгибание ног по одной ноге','Сведение ног','Присед в Смите','Выпады в Смите','Подъём на носки сидя','Подъём на носки стоя','Икры в тренажёре для жима ногами'],'Собственный вес':['Присед без веса','Присед пистолетик','Пистолетик на скамье','Сисси-присед','Стульчик у стены','Прыжки из приседа','Выпады назад','Выпады вперёд без веса','Скрестные выпады (реверанс)','Болгарские выпады без веса','Зашагивания','Подъём на носок одной ноги'],'Резинка':['Приседания с резинкой','Выпады с резинкой']},
'Ягодицы':{'Штанга':['Ягодичный мостик','Ягодичный мостик с паузой','Ягодичный мостик на одной ноге со штангой','Присед сумо со штангой','Гудморнинг'],'Гантели':['Ягодичный мостик с гантелью','Ягодичный мостик на скамье с гантелью','Лягушка с гантелью','Зашагивания с гантелями','Выпады назад с гантелями','Выпады назад с возвышения с гантелями','Болгарские выпады с акцентом на ягодицы','Кикстенд-румынская тяга'],'Тренажёр':['Разведение','Разведение ног с наклоном вперёд','Разведение ног с паузой','Ягодичный мостик в тренажёре','Ягодичный мостик в тренажёре одной ногой','Жим ногами одной ногой с высокой постановкой','Отведение ноги в тренажёре','Обратная гиперэкстензия','Ягодичный мостик в Смите','Выпады назад в Смите','Румынская тяга в Смите','Гиперэкстензия с акцентом на ягодицы'],'Блок':['Отведение ноги назад','Отведение ноги назад по диагонали','Отведение ноги в сторону','Махи ногой назад в кроссовере','Махи ногой в сторону в кроссовере','Тяга блока между ног','Румынская тяга на нижнем блоке'],'Собственный вес':['Лягушка','Ягодичный мостик без веса','Ягодичный мостик с упором плечами в скамью','Ягодичный мостик одной ногой','Ягодичный мостик с опорой ногой на скамью','Ягодичный мостик с эспандером','Отведение бедра лёжа','Отведение ноги стоя с резинкой','Пожарный гидрант','Ракушка']},
'Руки':{'Штанга':['Сгибание рук со штангой','Сгибание рук с EZ-грифом','Сгибание рук на скамье Скотта с EZ-грифом','Французский жим лёжа','Французский жим сидя','Калифорнийский жим','Жим штанги лёжа узким хватом','Сгибание рук обратным хватом'],'Гантели':['Сгибание рук','Сгибание рук с супинацией','Молотки','Зоттман-сгибания','Концентрированные сгибания','Сгибания на наклонной скамье','Сгибания на наклонной скамье попеременно','Паучьи сгибания','Сгибание рук на скамье Скотта с гантелью','Разгибание руки из-за головы','Разгибание рук с гантелью из-за головы двумя руками','Французский жим с гантелями лёжа','Жим гантелей узким хватом','Разгибание рук в наклоне','Сгибание кистей','Разгибание кистей'],'Блок':['Сгибание рук на нижнем блоке','Сгибание одной руки на нижнем блоке','Высокие сгибания в кроссовере','Сгибание рук с канатом','Молотки на блоке с канатом','Разгибание рук на блоке','Разгибание рук на блоке прямым грифом','Разгибание рук с канатом','Разгибание рук в кроссовере обратным хватом','Разгибание одной руки обратным хватом на блоке','Разгибание рук из-за головы на блоке','Разгибание одной руки на блоке'],'Тренажёр':['Сгибание рук на скамье Скотта','Сгибание рук в тренажёре','Разгибание рук в тренажёре','Отжимания в гравитроне на трицепс'],'Собственный вес':['Узкие отжимания','Алмазные отжимания','Обратные отжимания от скамьи','Обратные отжимания с отягощением']},
'Пресс':{'Собственный вес':['Пресс — жук','Пресс','Скручивания','Косые скручивания','Обратные скручивания','Русский твист','Подъём ног лёжа','Подъём ног на наклонной скамье','Подъём коленей в висе','Подъём ног в висе','Уголок в висе','Велосипед','Птица-собака','Касание пяток','Планка','Планка с касанием плеч','Динамическая планка','Боковая планка','Боковая планка с подъёмом таза','Планка на прямых руках','Полая лодочка','Вакуум','Ролик для пресса'],'Блок':['Скручивания на блоке','Молитва на блоке','Паллоф-пресс','Дровосек'],'Тренажёр':['Скручивания в тренажёре','Скручивания на римском стуле'],'Гантели':['Боковые наклоны с гантелью','Фермерская прогулка']},
'Всё тело':{'Гантели':['Трастеры с гантелями','Взятие гантелей на грудь','Рывок гантели','Выпрыгивания с гантелями','Прогулка фермера с гантелями'],'Гиря':['Махи гирей','Присед с гирей','Турецкий подъём','Тяга гири','Жим гири','Толчок гирь'],'Штанга':['Взятие и жим штанги'],'Собственный вес':['Бёрпи','Альпинист','Прыжки на тумбу'],'Тренажёр':['Гребля (тренажёр)','Тяга саней'],'Резинка':['Тяга резинки к поясу','Разведение резинки','Боковые шаги с резинкой','Отведение бедра с резинкой']}};
const timedNames=new Set(['Планка','Планка с касанием плеч','Динамическая планка','Боковая планка','Боковая планка с подъёмом таза','Планка на прямых руках','Полая лодочка','Уголок в висе','Фермерская прогулка','Прогулка фермера с гантелями','Стульчик у стены','Вакуум']);
const builtin=Object.entries(catalogGroups).flatMap(([group,eq])=>Object.entries(eq).flatMap(([equipment,names])=>names.map(name=>({name,group,equipment,timed:timedNames.has(name)}))));
const technique={ 'Тяга верхнего блока':'Тяни рукоять к верхней части груди, опуская локти вниз. Возвращай вес подконтрольно, без раскачки.', 'Румынская тяга':'Отводи таз назад при слегка согнутых коленях. Держи вес близко к ногам и нейтральную спину. Остановись при доступном растяжении задней поверхности бедра.', 'Ягодичный мостик':'Поднимай таз за счёт разгибания бедра, не переразгибая поясницу. Сделай паузу вверху.', 'Подтягивания':'Начинай из контролируемого виса, веди локти вниз, не раскачивайся.', 'Махи в стороны':'Поднимай руки в стороны с мягким сгибом локтей, без рывков и подъёма плеч.', 'Планка':'Удерживай корпус ровным, не провисай в пояснице, дыши.', 'Боковая планка':'Расположи локоть под плечом и удерживай таз на одной линии с корпусом.', 'Пресс — жук':'Удерживай поясницу стабильно и медленно опускай противоположные руку и ногу.', 'Выпады с прямой задней ногой':'Держи заднюю ногу почти прямой в колене, уводя вес в переднюю ногу и контролируя положение таза.', 'Скрестные выпады (реверанс)':'Уводи свободную ногу по диагонали назад без завала колена впереди стоящей ноги внутрь.', 'Болгарские выпады с акцентом на ягодицы':'Сделай шаг чуть шире и слегка наклони корпус вперёд, сохраняя нейтральную спину.'};
function library(){return [...builtin,...(config.custom||[])].map(a=>({...a,mode:a.mode??inferred(a.name),group:a.group==='Руки'?(/француз|разгибание рук|разгибание одной|разгибание руки|узкие отжимания|обратные отжимания/i.test(a.name)?'Трицепс':'Бицепс и предплечья'):a.group}));}
function initLibrary(){let all=library();for(const [id,field] of [['libGroup','group'],['libEquipment','equipment']]){let el=$(id),v=el.value;el.replaceChildren();let allOpt=node('option','Все');allOpt.value='';el.append(allOpt);for(let n of [...new Set(all.map(x=>x[field]))].sort()){let o=node('option',n);o.value=n;el.append(o)}if([...el.options].some(o=>o.value===v))el.value=v;}}
function renderLibrary(){let q=$('libSearch').value.toLowerCase().trim(),g=$('libGroup').value,eq=$('libEquipment').value,all=library();$('libTarget').textContent=target?'Выбери упражнение для '+(target.mode==='replace'?'замены':target.mode==='linked'?'суперсета':'программы'):`Упражнений в базе: ${all.length}`;let el=$('libList');el.replaceChildren();if(target)el.append(btn('Отмена',()=>{let v=['replace','linked'].includes(target.mode)?'training':'coach';target=null;showView(v)}));let sections={};for(let a of all.filter(a=>(!q||a.name.toLowerCase().includes(q))&&(!g||a.group===g)&&(!eq||a.equipment===eq))){let d=node('div','');d.className='library-row';d.append(node('h3',a.name),node('small',a.group+' · '+a.equipment+(a.timed?' · на время':'')));let det=node('details','');det.append(node('summary','Подробнее'),node('p',a.technique||technique[a.name]||'Описание техники ещё не добавлено.'));det.append(node('p','Варианты для рассмотрения: '+all.filter(x=>x.group===a.group&&x.name!==a.name).slice(0,3).map(x=>x.name).join(', ')+'. Не обязательно равноценная замена.'));if(a.video&&a.video.toLowerCase().startsWith('https://')){let l=node('a','Видео');l.href=a.video;l.target='_blank';l.rel='noopener noreferrer';det.append(l);}d.append(det);if(target)d.append(btn('Выбрать',()=>choose(a)));if(!sections[a.group]){let group=node('details','');group.className='exercise';group.open=!!q||!!g;group.append(node('summary',a.group));sections[a.group]=group;el.append(group)}sections[a.group].append(d);}}
function choose(a){let t=target;if(!t)return;if(t.mode==='linked'){if(t.key!==key())return alert('Тренировка изменилась');insertLinked(t.id,a);target=null;showView('training');return;}if(t.mode==='replace'){if(athletePreview||t.key!==key())return alert('Тренировка изменилась');if(pxReplacementBlocked(t.prefix))return alert('Сначала очисти результаты этого упражнения.');let s=ensure();for(const id of Object.keys(s.sets))if(id.startsWith(t.prefix+'-'))delete s.sets[id];s.replacements??={};s.replacements[t.prefix]={name:a.name,timed:!!a.timed,mode:a.mode||''};s.finished=false;save();target=null;showView('training');render();}else if(coach){let g=draft.plan[t.day].e;if(t.mode==='add')g.push([[a.name,3,a.timed?'30':'12',a.timed?'сек':null,null,a.mode||'']]);else{let old=g[t.i][t.j];g[t.i][t.j]=[a.name,old[1],a.timed?'30':old[3]?'12':old[2],a.timed?'сек':null,null,a.mode||''];}target=null;showView('coach');}}
function coachField(label,control){let field=node('label','');field.className='px-coach-field';field.append(node('span',label),control);return field;}
function pxCoachFilter(all,group,query){const q=query.trim().toLocaleLowerCase('ru').replace(/ё/g,'е');return group?all.map((a,i)=>({a,i})).filter(({a})=>a.group===group&&(!q||a.name.toLocaleLowerCase('ru').replace(/ё/g,'е').includes(q))):[];}
function coachExercisePicker(onPick,label='Добавить упражнение'){const box=node('div','');box.className='px-exercise-picker';const group=document.createElement('select');group.setAttribute('aria-label','Группа мышц');const first=node('option','Выберите группу мышц');first.value='';group.append(first);const all=library().slice().map(a=>({...a,group:String(a.group||'Без группы')})).sort((a,b)=>a.group.localeCompare(b.group,'ru')||a.name.localeCompare(b.name,'ru'));for(const name of [...new Set(all.map(a=>a.group))]){const opt=node('option',name);opt.value=name;group.append(opt);}const search=document.createElement('input');search.type='search';search.placeholder='Поиск по названию в группе';search.setAttribute('aria-label','Поиск упражнения в выбранной группе');const select=document.createElement('select');select.setAttribute('aria-label','Упражнение из выбранной группы');const add=btn(label,()=>{const index=Number(select.value);if(select.value!==''&&Number.isInteger(index)&&pxCoachFilter(all,group.value,search.value).some(x=>x.i===index))onPick(all[index]);},'primary compact');function options(){const items=pxCoachFilter(all,group.value,search.value);select.replaceChildren();const empty=node('option',!group.value?'Сначала выберите группу':items.length?'Выберите упражнение':'Ничего не найдено');empty.value='';select.append(empty);for(const {a,i} of items){const opt=node('option',a.name);opt.value=String(i);select.append(opt);}search.disabled=!group.value;select.disabled=!group.value||!items.length;add.disabled=true;}group.onchange=()=>{search.value='';options();};search.oninput=options;select.onchange=()=>{add.disabled=select.value==='';};options();box.append(coachField('Группа мышц',group),coachField('Поиск',search),coachField('Упражнение',select),add);return box;}
const pxStagedProgramDrafts=new WeakMap();
const pxExerciseAliases=[
  ['Фейс пул','Тяга каната к лицу'],['Фейспул','Тяга каната к лицу'],['Face pull','Тяга каната к лицу'],
  ['Вертикальная тяга блока','Тяга верхнего блока'],['Горизонтальная тяга блока','Горизонтальная тяга'],
  ['Жим гантелей вверх сидя','Жим гантелей сидя'],['Махи гантелями в стороны','Махи в стороны'],
  ['Махи в сторону одной рукой в кроссовере','Махи в сторону на нижнем блоке'],
  ['Сгибание рук с EZ-штангой','Сгибание рук с EZ-грифом'],['Сгибания рук с EZ-грифом','Сгибание рук с EZ-грифом'],
  ['Молотковые сгибания','Молотки'],['Румынская становая тяга','Румынская тяга'],
  ['Мостик со штангой','Ягодичный мостик'],['Ягодичный мост со штангой','Ягодичный мостик'],
  ['Болгарские сплит приседания','Болгарские выпады'],['Гакк приседания','Гакк-присед'],
  ['Подъём ног в висе на турнике','Подъём ног в висе'],['Мёртвый жук','Пресс — жук'],
  ['Выпады с прямой ногой','Выпады с прямой задней ногой'],['Выпады вперёд','Выпады вперёд с гантелями'],
  ['Реверанс','Скрестные выпады (реверанс)'],['Скрестные выпады','Скрестные выпады (реверанс)'],
  ['Ягодичный мост','Ягодичный мостик'],['Румынка','Румынская тяга'],
  ['Жим в Смите','Жим в Смите лёжа'],['Приседания в Смите','Присед в Смите'],
  ['Сгибание ног лежа','Сгибание ног лёжа']
];
const pxExerciseKey=s=>s.normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[\p{Pd}\p{Pi}\p{Pf}"'«»]/gu,' ').replace(/\s+/g,' ').trim();
const pxCatalogWords=s=>new Set(pxExerciseKey(s).match(/[\p{L}\d]+/gu)?.filter(w=>w.length>2)||[]);
function pxExerciseMatcher(all){
  const byKey=new Map(),explicit=new Map(pxExerciseAliases.map(([a,b])=>[pxExerciseKey(a),pxExerciseKey(b)]));
  for(const a of all){
    const key=pxExerciseKey(a.name),prev=byKey.get(key);
    if(!prev)byKey.set(key,[a]);
    else if(!prev.some(p=>p.name===a.name&&(p.mode||'')===(a.mode||'')&&Boolean(p.timed)===Boolean(a.timed)))prev.push(a);
  }
  const pool=[...byKey.values()].flat().map(a=>({a,words:pxCatalogWords(a.name)}));
  return (name,timed,arm)=>{
    const key=pxExerciseKey(name);
    const compatible=a=>(a.timed===undefined||Boolean(a.timed)===timed)&&(!arm||a.mode!=='leg');
    const exact=byKey.get(key)||[];
    if(exact.length===1&&compatible(exact[0]))return {entry:exact[0],choices:[]};
    const alias=byKey.get(explicit.get(key))||[];
    if(!exact.length&&alias.length===1&&compatible(alias[0]))return {entry:alias[0],choices:[]};
    const words=pxCatalogWords(name);
    const choices=pool.filter(x=>compatible(x.a)).map(({a,words:other})=>{
      const shared=[...words].filter(w=>other.has(w)).length;
      return {a,score:shared===0?0:shared/(words.size+other.size-shared)};
    }).filter(x=>x.score>=0.18).sort((a,b)=>b.score-a.score||a.a.name.localeCompare(b.a.name,'ru')).slice(0,5).map(x=>x.a);
    return {entry:null,choices};
  };
}
function pxApplyExerciseMatch(match,index){
  const a=match.exercise,entry=match.choices[index];
  a[0]=entry?.name||match.original;
  a[5]=match.arm?'arm':(entry?.mode||'');
}
function pxProgramParse(text,all){
  const days=[],issues=[],notes=[],matches=[],lookup=new WeakMap();
  const match=pxExerciseMatcher(all);
  const raw=String(text||'').trim();
  if(!raw||raw.length>12000)return {days,issues:[raw?'Текст длиннее 12 000 знаков.':'Вставьте текст программы.'],notes};
  const bits=raw.replace(/\r\n?/g,'\n').split(/\n+|;\s*/u).map(s=>s.trim().replace(/^(?:[-–—•*]\s+|\d{1,2}[.)]\s+)/u,'')).filter(Boolean);
  if(bits.length>400)return {days,issues:['Слишком много строк. Разбейте программу на части.'],notes};
  const armAmount=/^(?:\(\s*)?(?:по\s+(?:1|одной)\s+руке|на\s+(?:1|одну|каждую)\s+руку|для\s+каждой\s+руки|каждой\s+рукой|поочер[её]дно\s+руками|одной\s+рукой)(?![\p{L}\p{N}])/iu;
  const armName=/(?<![\p{L}\p{N}])(?:одной\s+рукой|по\s+(?:1|одной)\s+руке|на\s+(?:1|одну|каждую)\s+руку|поочер[её]дно\s+руками)(?![\p{L}\p{N}])/iu;
  const legName=/(?<![\p{L}\p{N}])(?:на\s+(?:1|одну|каждую)\s+ногу|на\s+одной\s+ноге|одной\s+ногой|поочер[её]дно\s+ногами)(?![\p{L}\p{N}])/iu;
  const extractRest=note=>{
    if(!note)return {rest:null,clean:''};
    const rm=/(?:\(\s*)?отдых\s*[:–—-]?\s*(\d+(?:[.,]\d+)?)(?:\s*[-–—]\s*(\d+(?:[.,]\d+)?))?\s*(мин(?:ут[аы]?)?\.?|м|сек(?:унд[аы]?)?\.?|с)?(?:\s*\))?/iu.exec(note);
    if(!rm)return {rest:null,clean:note};
    const rawVal=Number((rm[2]||rm[1]).replace(',','.'));
    const isMin=/^м/iu.test(rm[3]||'');
    const sec=Math.max(0,Math.min(600,Math.round(rawVal*(isMin?60:1))));
    const clean=note.replace(rm[0],' ').replace(/^[\s,;:.–—-]+|[\s,;:.–—-]+$/gu,'').replace(/\s{2,}/g,' ').trim();
    return {rest:sec>0?sec:null,clean};
  };
  const makeEx=(label,n,repsText,timed,annotation)=>{
    const name=label.replace(/[\s:–—-]+$/gu,'').trim();
    if(!name||name.length>120||!/\p{L}/u.test(name))return null;
    const arm=armAmount.test(annotation)||armName.test(name);
    const leg=!arm&&(legName.test(annotation)||legName.test(name));
    const {rest,clean}=extractRest(annotation);
    const {entry,choices}=match(name,timed,arm);
    const ex=[entry?.name||name,n,repsText,timed?'сек':null,clean||null,arm?'arm':leg?'leg':(entry?.mode||''),rest];
    lookup.set(ex,{exercise:ex,original:name,matched:Boolean(entry),choices,arm});
    return ex;
  };
  const findExercise=s=>{
    // Handle inline supersets: "Упр1 + Упр2 4*12+15 6кг"
    const supInline=/^(.+?\+.+?)(?:\s+|(?<=\)))(\d{1,2})\s*[xх×*]\s*(\d{1,3}(?:\s*\+\s*\d{1,3})+)(.*)$/iu.exec(s);
    if(supInline){
      const names=supInline[1].split(/\s*\+\s*/u).map(x=>x.trim()).filter(Boolean);
      const repsList=supInline[3].split(/\s*\+\s*/u).map(x=>x.trim());
      const n=Number(supInline[2]),tail=supInline[4].replace(/^[\s,:;.!–—-]+/u,'').trim();
      if(names.length>=2&&names.length===repsList.length&&n>=1&&n<=30){
        const group=names.map((nm,idx)=>makeEx(nm,n,repsList[idx],false,tail));
        if(group.every(Boolean))return group;
      }
    }
    // Handle "в сумме 100 раз..."
    const sumM=/^(.+?)\s+(?:в\s+сумме|суммарно)\s+(\d{1,3})\s*(?:раз|повтор\w*)?(.*)$/iu.exec(s);
    if(sumM){
      const ex=makeEx(sumM[1],1,sumM[2],false,('в сумме '+sumM[2]+' раз '+sumM[3]).trim());
      if(ex)return [ex];
    }
    // Standard: "Название 4*10-12 25кг", "Название 3*12/10/10 по 15кг", "Название 3*максимум", "Название 4*в отказ!!"
    const m=/^(.+?)(?:\s+|(?<=\)))(\d{1,2})\s*(?:[xх×*]|(?:подход(?:а|ов)?|сет(?:а|ов)?)\s+по)\s*(?:(\d{1,3}(?:\/\d{1,3})+)|(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?|(максимум|макс|max|в\s*отказ|отказ))(?:\s*(повтор(?:ение|ения|ений|а|ов)?|раз|сек(?:унд[аы]?)?\.?|с|мин(?:ут[аы]?)?\.?)(?=\s|[,.;:!—–-]|$))?(.*)$/iu.exec(s);
    if(!m)return null;
    const [,label,count,slashReps,low,high,wordReps,unit='',tail]=m;
    const n=Number(count);
    if(n<1||n>30)return null;
    let repsText='',timed=false;
    if(slashReps){
      repsText=slashReps;
    }else if(wordReps){
      repsText=/отказ/i.test(wordReps)?'в отказ':'max';
    }else{
      const lo=Number(low),hi=high===undefined?lo:Number(high);
      if(lo<1||hi<lo)return null;
      timed=/^(?:с|сек|мин)/iu.test(unit);
      const factor=/^мин/iu.test(unit)?60:1;
      repsText=high===undefined?String(lo*factor):lo*factor+'–'+hi*factor;
    }
    const annotation=tail.replace(/^[\s,:;.!–—-]+/u,'').trim().slice(0,280);
    const ex=makeEx(label,n,repsText,timed,annotation);
    return ex?[ex]:null;
  };
  let day=null;
  const newDay=title=>{day={title,e:[]};days.push(day);};
  for(let i=0;i<bits.length;i++){
    const s=bits[i], heading=/^(день|тренировка)\s+(\d{1,2})(?:\s*[:.–—-]\s*|\s+)?(.*)$/iu.exec(s);
    if(heading){
      let title=heading[3].trim()||'';
      if(!title&&bits[i+1]&&bits[i+2]&&/^[\p{L}][\p{L}\s,/&+–—-]{0,55}$/u.test(bits[i+1])&&findExercise(bits[i+2]))title=bits[++i];
      const prefix=(/^тренировка/i.test(heading[1])?'Тренировка ':'День ')+heading[2];
      newDay(title?prefix+' — '+title:prefix);
      if(day.title.length>100)issues.push('Слишком длинное название: '+day.title);
      continue;
    }
    if(/^(?:разминка|заминка|греемся|кардио)/iu.test(s)){
      notes.push((day?day.title+': ':'')+s);
      continue;
    }
    const sup=/^суперсет\s*[:–—-]\s*(.+)$/iu.exec(s);
    let g=null;
    if(sup){
      const parts=sup[1].split(/\s*\+\s*/u).map(findExercise);
      if(parts.every(Boolean)&&parts.length>=2&&parts.length<=6)g=parts.flat();
    }else{
      g=findExercise(s);
    }
    if(!g||!g.length){issues.push(s);continue;}
    if(!day)newDay('Тренировка');
    if(day.e.length>=100){issues.push('В одном дне больше 100 групп упражнений.');break;}
    day.e.push(g);for(const exercise of g)matches.push(lookup.get(exercise));
    if(!sup&&g.length===1&&g.some(a=>/дроп.?сет|отказ|кажд(?:ую|ой)\s+ног/iu.test(a[4]||'')||(a[5]!=='arm'&&/кажд(?:ую|ой)\s+рук/iu.test(a[4]||''))))notes.push('«'+g[0][0]+'»: указание сохранено как заметка. Проверьте выполнение в редакторе.');
  }
  if(days.some(d=>!d.e.length))issues.push('В каждом указанном дне должно быть хотя бы одно распознанное упражнение.');
  if(!days.length&&!issues.length)issues.push('Упражнения не найдены.');
  return {days,issues,notes,matches};
}
function pxProgramDraft(prior,parsed,replace){
  if(!parsed.days.length)throw Error('Нет распознанных тренировочных дней.');
  const old=prior.plan||[];
  if(old.length+parsed.days.length>100)throw Error('Лимит 100 слотов: архивные дни тоже считаются. Черновик не изменён.');
  const order=replace?0:Math.max(-1,...old.map((p,i)=>p.order??i))+1;
  const updated=old.map(p=>replace&&!p.archived?{...p,archived:true}:p).concat(parsed.days.map((p,i)=>({...clone(p),order:order+i})));
  if(JSON.stringify({...prior,plan:updated}).length>45000)throw Error('Программа слишком большая. Черновик не изменён.');
  return updated;
}
function pxGuessMuscleGroup(name){
  const n=String(name||'').toLowerCase();
  const groups=[...new Set(library().map(x=>x.group).filter(Boolean))];
  const pick=kw=>groups.find(g=>g.toLowerCase().includes(kw))||'';
  if(/ягодиц|мостик|лягушк/.test(n))return pick('ягодиц')||'Ягодицы';
  if(/икр/.test(n))return pick('икр')||'Икры';
  if(/пресс|планк|скручив|жук/.test(n))return pick('пресс')||'Пресс';
  if(/трицепс|разгибание рук|француз/.test(n))return pick('трицепс')||'Трицепс';
  if(/бицепс|молот|сгибание рук/.test(n))return pick('бицепс')||'Бицепс и предплечья';
  if(/присед|выпад|жим ног|разгибание ног|сгибание ног|квадрицепс|бедр/.test(n))return pick('ног')||'Ноги';
  if(/дельт|мах|жим сидя|плеч/.test(n))return pick('плеч')||'Плечи';
  if(/тяг|подтяг|пуловер|спин|широчайш/.test(n))return pick('спин')||'Спина';
  if(/груд|жим.*штан|жим.*гантел|кроссовер|отжим|бабочк/.test(n))return pick('груд')||'Грудь';
  return groups[0]||'Другое';
}
function pxProgramImportPanel(){
  const panel=node('details','');panel.className='exercise px-import-panel';
  panel.append(node('summary','Вставить программу текстом'),node('p','Вставьте текст из любого чата или документа. Известные названия сопоставятся с библиотекой; для остальных можно выбрать вариант или оставить своё название.'));
  panel.append(node('p','Пример: День 1 — Ноги. Жим ногами 4×8–12. Планка 3×45 сек.'));
  panel.append(node('p','Для суперсета: «Суперсет: Махи 3×12 + Тяга каната 3×15». Сначала появится черновик, атлет его не увидит до сохранения.'));
  const source=document.createElement('textarea');source.rows=6;source.maxLength=12000;source.placeholder='Вставьте текст программы';source.setAttribute('aria-label','Текст программы');
  const preview=node('div','');preview.setAttribute('aria-live','polite');
  const controls=node('div','');controls.className='px-coach-actions';
  const client=clientId, currentDraft=draft, same=()=>coach&&!athletePreview&&clientId===client&&draft===currentDraft&&!switching&&!operations;
  const previewBtn=btn('Разобрать текст',()=>{
    if(!same())return;
    const parsed=pxProgramParse(source.value,library());
    preview.replaceChildren();controls.replaceChildren();
    const matching=new Map((parsed.matches||[]).map(m=>[m.exercise,m]));
    const libGroups=[...new Set(library().map(x=>x.group).filter(Boolean))];
    if(!libGroups.includes('Другое'))libGroups.push('Другое');
    const customQueue=new Map();
    parsed.days.forEach(d=>{
      preview.append(node('h3',d.title));const ul=node('ul','');
      d.e.forEach(g=>{
        const item=node('li',g.length>1?'Суперсет':'');const lines=node('ul','');
        for(const a of g){
          const m=matching.get(a),line=node('li',''),label=node('span','');
          const describe=()=>{label.textContent=a[0]+' · '+a[1]+' × '+a[2]+(a[3]?' '+a[3]:'')+(a[5]==='arm'?' · на каждую руку':a[5]==='leg'?' · на каждую ногу':'')+(a[6]>0?' · отдых '+a[6]+'с':'')+(a[4]?' · '+a[4]:'');};
          describe();line.append(label);
          if(m.matched&&m.original!==a[0])line.append(node('small',' (из текста: '+m.original+')'));
          if(!m.matched){
            const grpSel=document.createElement('select');
            for(const gName of libGroups){const opt=node('option',gName);opt.value=gName;grpSel.append(opt);}
            const skipOpt=node('option','Не добавлять в библиотеку');skipOpt.value='__skip__';grpSel.append(skipOpt);
            grpSel.value=pxGuessMuscleGroup(a[0]);
            const grpWrap=coachField('Добавить «'+m.original+'» в библиотеку (группа мышц)',grpSel);
            customQueue.set(m,{a,grpSel,grpWrap});
            if(m.choices.length){
              const select=document.createElement('select'),initial=node('option','Оставить как в тексте (добавить в библиотеку)');initial.value='';select.append(initial);
              m.choices.forEach((entry,i)=>{const opt=node('option',entry.name);opt.value=String(i);select.append(opt);});
              select.addEventListener('change',()=>{if(same()){const idx=select.value===''?-1:Number(select.value);pxApplyExerciseMatch(m,idx);grpWrap.hidden=idx>=0;describe();}});
              line.append(coachField('Сопоставить «'+m.original+'»',select));
            }else line.append(node('small',' (новое упражнение — будет добавлено в библиотеку)'));
            line.append(grpWrap);
          }
          lines.append(line);
        }
        if(g.length>1){item.append(lines);ul.append(item);}else ul.append(lines.firstElementChild);
      });
      preview.append(ul);
    });
    if(parsed.notes.length){const ul=node('ul','');parsed.notes.forEach(s=>ul.append(node('li',s)));preview.append(ul);}
    if(parsed.issues.length){
      preview.append(node('strong','Что нужно уточнить (строки ниже не войдут в черновик)'));
      const ul=node('ul','');parsed.issues.forEach(s=>ul.append(node('li',s)));preview.append(ul);
      if(!parsed.days.length)return;
    }
    const apply=async(replace,saveNow=false)=>{
      if(!same())return;
      if(replace&&!confirm('Архивировать текущие дни и поставить новую программу? История сохранится.'))return;
      try{
        draft.custom??=[];
        for(const [m,info] of customQueue){
          if(m.matched)continue;
          const gVal=info.grpSel.value;
          if(!gVal||gVal==='__skip__')continue;
          const nm=String(info.a[0]||'').trim();
          if(!nm)continue;
          const exists=library().some(x=>x.name.toLowerCase()===nm.toLowerCase())||draft.custom.some(x=>x.name.toLowerCase()===nm.toLowerCase());
          if(!exists)draft.custom.push({name:nm,group:gVal,equipment:'Свободный вес / тренажёр',technique:info.a[4]||'',video:'',timed:!!info.a[3],mode:info.a[5]||''});
        }
        draft.plan=pxProgramDraft(draft,parsed,replace);if(!pxStagedProgramDrafts.has(draft))pxStagedProgramDrafts.set(draft,configBase);
        if(saveNow){await saveCoach(true);return;}
        renderCoach();$('coachStatus').textContent='Черновик готов. Проверьте дни и нажмите «Сохранить программу», чтобы назначить его атлету.';
      }catch(e){preview.append(node('p',e.message||String(e)));}
    };
    controls.append(btn('Сохранить и назначить сразу',()=>apply(false,true),'primary'),btn('Добавить в черновик',()=>apply(false,false)));
    if(currentDraft.plan.some(p=>!p.archived))controls.append(btn('Заменить и сохранить сразу',()=>apply(true,true)));
  });
  source.addEventListener('input',()=>{preview.replaceChildren();controls.replaceChildren();});
  panel.append(source,previewBtn,preview,controls);return panel;
}

function pxArchiveProgramPlan(plan){
  return plan.map(p=>p.archived?p:{...p,archived:true});
}
function pxRemoveProgramButton(){
  const client=clientId,currentDraft=draft,currentConfig=config;
  if(!coach||athletePreview||!client||!currentDraft||(currentConfig.plan||[]).every(p=>p.archived)||(currentDraft.plan||[]).every(p=>p.archived))return null;
  const same=()=>coach&&!athletePreview&&clientId===client&&draft===currentDraft&&config===currentConfig&&!switching&&!operations;
  return btn('Удалить программу',()=>{
    if(!same())return;
    if(!confirm('Убрать все будущие тренировки у «'+clientName+'»? История и результаты сохранятся. Несохранённые правки тренировочных дней будут отброшены. Изменения вступят в силу после «Сохранить программу».'))return;
    if(!same())return;
    draft.plan=pxArchiveProgramPlan(currentConfig.plan);
    if(!pxStagedProgramDrafts.has(draft))pxStagedProgramDrafts.set(draft,configBase);
    renderCoach();
    $('coachStatus').textContent='Программа помечена на удаление. Нажмите «Сохранить программу», чтобы убрать будущие тренировки у атлета.';
  });
}
const pxOpenCoachDays=new Set(),pxOpenCoachEx=new Set();let pxCoachOpenClient='';
let pxCoachStandalone={date:dateStr(new Date()),title:'Отдельная тренировка',e:[]};
function pxCoachStandalonePanel(){
  const box=node('details','');box.className='exercise px-coach-standalone';
  box.append(node('summary','Создать отдельную тренировку на дату (вне программы)'));
  const dateInp=document.createElement('input');dateInp.type='date';dateInp.value=pxCoachStandalone.date||dateStr(new Date());dateInp.onchange=()=>{pxCoachStandalone.date=dateInp.value;};
  const titleInp=document.createElement('input');titleInp.type='text';titleInp.value=pxCoachStandalone.title;titleInp.placeholder='Название тренировки';titleInp.oninput=()=>{pxCoachStandalone.title=titleInp.value;};
  const fields=node('div','');fields.className='px-coach-fields';
  fields.append(coachField('Дата',dateInp),coachField('Название',titleInp));
  box.append(fields);
  const list=node('div','');list.className='px-standalone-list';
  pxCoachStandalone.e.forEach((g,idx)=>{
    list.append(pxStandaloneRow(g,idx,()=>{pxCoachStandalone.e.splice(idx,1);renderCoach();}));
  });
  box.append(list);
  box.append(coachExercisePicker(a=>{
    pxCoachStandalone.e.push([[a.name,3,a.timed?'30':'12',a.timed?'сек':null,null,a.mode||'']]);
    box.open=true;renderCoach();
  },'Добавить в тренировку'));
  const statusP=node('p','');statusP.setAttribute('role','status');
  const saveBtn=btn('Назначить отдельную тренировку',async()=>{
    try{
      if(!pxCoachStandalone.e.length)return alert('Добавьте хотя бы одно упражнение.');
      const d=pxCoachStandalone.date||dateStr(new Date());
      const slot=pxNextStandaloneSlot(d);
      const title=(pxCoachStandalone.title||'').trim()||'Отдельная тренировка';
      const snap={sets:{},finished:false,standalone:true,plan:{title,e:clone(pxCoachStandalone.e)}};
      const k=d+'|'+slot;
      saveBtn.disabled=true;statusP.textContent='Сохранение…';
      await rpc('saveTrainingV3',password,k,snap,null);
      db[k]=snap;base[k]=JSON.stringify(snap);persist();
      pxCoachStandalone={date:d,title:'Отдельная тренировка',e:[]};
      day=slot;$('date').value=d;renderCoach();render();
      alert('Отдельная тренировка «'+title+'» на '+d.split('-').reverse().join('.')+' создана ✓');
    }catch(err){statusP.textContent='Ошибка: '+(err.message||err);saveBtn.disabled=false;}
  },'primary compact');
  box.append(saveBtn,statusP);
  return box;
}
function pxSyncCoachFloatSave(){const bar=$('pxCoachFloatSave');if(!bar)return;const dirty=!!(coach&&draft&&view==='coach'&&JSON.stringify(draft)!==configBase);bar.hidden=!dirty;}
if($('coachEditor')){$('coachEditor').addEventListener('input',pxSyncCoachFloatSave);$('coachEditor').addEventListener('change',pxSyncCoachFloatSave);}
function renderCoach(){if(!coach)return;if(!draft){draft=clone(config);draft.plan??=[];draft.notes??={};draft.custom??=[];}let el=$('coachEditor');el.replaceChildren();if(clientId&&!athletePreview){el.append(pxProgramImportPanel(),pxCoachStandalonePanel());const remove=pxRemoveProgramButton();if(remove){const actions=node('div','');actions.className='px-coach-actions';actions.append(remove);el.append(actions);}}let active=draft.plan.map((p,d)=>({p,d})).filter(x=>!x.p.archived).sort((a,b)=>(a.p.order??a.d)-(b.p.order??b.d));if(!active.length){let hint=node('p','Программа пока пуста. Добавьте первый тренировочный день, выберите упражнения и сохраните программу.');hint.className='px-program-empty';el.append(hint);}requestAnimationFrame(pxSyncCoachFloatSave);
if(pxCoachOpenClient!==clientId){pxOpenCoachDays.clear();pxOpenCoachEx.clear();pxCoachOpenClient=clientId;}
active.forEach(({p,d},pos,ordered)=>{let card=node('details','');card.className='exercise px-coach-day';card.open=pxOpenCoachDays.has(d);card.addEventListener('toggle',()=>{if(card.open)pxOpenCoachDays.add(d);else pxOpenCoachDays.delete(d);});card.append(node('summary',`День ${pos+1} · ${p.title||'Без названия'} · ${p.e.length} упр.`));let head=node('div','');head.className='px-day-head';let title=document.createElement('input');title.value=p.title;title.oninput=()=>p.title=title.value;head.append(coachField('Название тренировки',title));let dayActions=node('div','');dayActions.className='px-coach-actions';if(pos>0)dayActions.append(btn('↑ День',()=>moveDay(ordered,pos,-1)));if(pos<ordered.length-1)dayActions.append(btn('↓ День',()=>moveDay(ordered,pos,1)));dayActions.append(btn('Копировать день',()=>{if(draft.plan.length>=100)return alert('Лимит 100 дней');let cp=clone(p);cp.title+=' (копия)';cp.order=nextOrder();draft.plan.push(cp);renderCoach()}),btn('Архивировать день',()=>{if(confirm('Убрать день из будущей программы? История сохранится.')){p.archived=true;saveCoach(true)}}));head.append(dayActions);card.append(head);
p.e.forEach((g,i)=>{let group=node('div','');group.className='px-exercise-group';if(g.length>1)group.append(node('small','Суперсет · '+g.length+' упражнения'));g.forEach((a,j)=>{const exKey=`${d}-${i}-${j}`;let row=node('details','');row.className='px-coach-exercise';row.open=pxOpenCoachEx.has(exKey);row.addEventListener('toggle',()=>{if(row.open)pxOpenCoachEx.add(exKey);else pxOpenCoachEx.delete(exKey);});row.append(node('summary',`${a[0]} · ${a[1]} × ${a[2]}${a[3]?' '+a[3]:''}${a[6]>0?' · отдых '+a[6]+'с':''}`));let fields=node('div','');fields.className='px-coach-fields';let count=document.createElement('input');count.type='number';count.min=1;count.max=30;count.value=a[1];count.onchange=()=>{a[1]=Math.max(1,Math.min(30,Math.floor(+count.value||1)));count.value=a[1]};let reps=document.createElement('input');reps.value=a[2];reps.oninput=()=>a[2]=reps.value;let timed=document.createElement('select');for(let [v,t] of [['','Повторы'],['сек','Секунды']]){let o=node('option',t);o.value=v;timed.append(o)}timed.value=a[3]||'';timed.onchange=()=>{a[3]=timed.value||null;};let rest=document.createElement('input');rest.type='number';rest.min=0;rest.max=600;rest.step=15;rest.placeholder='Напр. 90';rest.value=a[6]>0?a[6]:'';rest.onchange=()=>{const v=Math.max(0,Math.min(600,Math.floor(+rest.value||0)));a[6]=v>0?v:null;rest.value=a[6]||'';};fields.append(coachField('Подходы',count),coachField('Повторы / время',reps),coachField('Единица',timed),coachField('Выполнение',modeSelect(a[5]??inferred(a[0]),v=>a[5]=v)),coachField('Отдых (сек)',rest));let detail=document.createElement('textarea');detail.rows=2;detail.maxLength=280;detail.value=a[4]||'';detail.placeholder='Комментарий тренера';detail.oninput=()=>a[4]=detail.value.trim()||null;fields.append(coachField('Заметка к упражнению',detail));row.append(fields);
let actions=node('div','');actions.className='px-coach-actions';let replace=node('details','');replace.className='px-replace-exercise';replace.append(node('summary','Заменить'),coachExercisePicker(x=>{g[j]=[x.name,a[1],x.timed?'30':a[3]?'12':a[2],x.timed?'сек':null,null,x.mode||'',a[6]??null];renderCoach()},'Применить замену'));actions.append(btn('Удалить',()=>{if(confirm('Убрать из будущей программы?')){g.splice(j,1);if(!g.length)p.e.splice(i,1);renderCoach()}}));if(i>0)actions.append(btn('↑',()=>{[p.e[i-1],p.e[i]]=[p.e[i],p.e[i-1]];renderCoach()}));if(i<p.e.length-1)actions.append(btn('↓',()=>{[p.e[i+1],p.e[i]]=[p.e[i],p.e[i+1]];renderCoach()}));if(j===0&&i<p.e.length-1)actions.append(btn('Объединить со следующим',()=>{p.e[i]=[...g,...p.e[i+1]];p.e.splice(i+1,1);renderCoach()}));row.append(actions,replace);group.append(row);});card.append(group);});
let add=node('details','');add.className='px-add-exercise';add.open=!p.e.length;add.append(node('summary','Добавить упражнение'),coachExercisePicker(a=>{p.e.push([[a.name,3,a.timed?'30':'12',a.timed?'сек':null,null,a.mode||'']]);renderCoach();}));card.append(add);el.append(card);});
el.append(btn('+ Новый тренировочный день',()=>{if(draft.plan.length>=100)return alert('Лимит 100 дней');let title=prompt('Название тренировки');if(title&&title.trim()){draft.plan.push({title:title.trim(),e:[],order:nextOrder()});renderCoach()}},'primary'));const archived=draft.plan.map((p,d)=>({p,d})).filter(x=>x.p.archived);if(archived.length){const archBox=node('details','');archBox.className='exercise px-coach-day';archBox.append(node('summary',`Архив тренировок (${archived.length})`));for(const {p} of archived){const row=node('div','');row.className='px-coach-actions';row.style.margin='8px 0';row.style.justifyContent='space-between';row.append(node('span',`${p.title||'Без названия'} · ${(p.e||[]).length} упр.`),btn('Восстановить',()=>{p.archived=false;p.order=nextOrder();renderCoach()},'compact'));archBox.append(row);}el.append(archBox);}}
async function saveCoach(explicit=false){if(!coach||!draft||athletePreview||switching||operations)return;if(pxStagedProgramDrafts.has(draft)&&!explicit){$('coachStatus').textContent='Сначала проверьте изменения и нажмите «Сохранить программу».';return;}$('app').inert=true;try{if(draft.plan.some(p=>!p.archived&&(!p.title.trim()||!p.e.length||p.e.some(g=>g.some(a=>!String(a[2]).trim())))))throw Error('Заполни названия дней и повторения; в каждом дне нужно упражнение.');config=await rpc('saveConfigV3',password,draft,pxStagedProgramDrafts.get(draft)??configBase);configBase=JSON.stringify(config);draft=null;persist();initLibrary();if(!activeDays().includes(day)&&!db[key()])selectStartupTraining();renderCoach();render();$('coachStatus').textContent='Программа сохранена ✓';}catch(e){$('coachStatus').textContent=e.message||e;}finally{$('app').inert=false;}}
async function addCustom(){if(!coach||athletePreview)return;if(draft&&pxStagedProgramDrafts.has(draft)){alert('Сначала проверьте изменения и нажмите «Сохранить программу».');return;}let name=$('customName').value.trim(),group=$('customGroup').value.trim(),equipment=$('customEquipment').value.trim(),video=$('customVideo').value.trim();if(!name||!group||!equipment)return alert('Заполни название, группу и оборудование');if(library().some(x=>x.name.toLowerCase()===name.toLowerCase())||draft?.custom?.some(x=>x.name.toLowerCase()===name.toLowerCase()))return alert('Упражнение уже есть');if(video&&!video.toLowerCase().startsWith('https://'))return alert('Нужна HTTPS-ссылка');draft??=clone(config);draft.plan??=[];draft.custom??=[];draft.custom.push({name,group,equipment,technique:$('customTechnique').value.trim(),video,timed:$('customUnit').value==='sec',mode:$('customMode').value});await saveCoach();}

let calendarDate=new Date(now.getFullYear(),now.getMonth(),1);
function numberOrNull(v){return v===undefined||v===null||String(v).trim()===''||!Number.isFinite(Number(v))||Number(v)<0?null:Number(v)}
const fmt=v=>v===null||v===undefined?'—':Number(v).toLocaleString('ru-RU',{maximumFractionDigits:2});
function node(tag,txt){let e=document.createElement(tag);e.textContent=txt;return e}
function metric(label,value){let e=document.createElement('div');e.className='metric';e.append(node('small',label),node('b',value));$('metrics').append(e)}
function chart(id,points,bars=false){let el=$(id);el.replaceChildren();if(!points.length){el.append(node('p','Пока нет данных за этот период.'));return}let NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 360 200');svg.setAttribute('class','chart');svg.setAttribute('role','img');svg.setAttribute('aria-label','График показателей');el.append(svg);function shape(tag,attrs,txt){let e=document.createElementNS(NS,tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt!==undefined)e.textContent=txt;svg.append(e);return e}let max=Math.max(1,...points.map(p=>p.value)), x=i=>48+(points.length===1?145:i*290/(points.length-1)), y=v=>158-v/max*125;for(let i=0;i<=4;i++){let val=max*i/4,yy=y(val);shape('line',{x1:42,y1:yy,x2:342,y2:yy,stroke:'#33302C'});shape('text',{x:38,y:yy+4,'text-anchor':'end',fill:'#A6A6AA','font-size':9},fmt(val))}let defs=document.createElementNS(NS,'defs'),gradient=document.createElementNS(NS,'linearGradient');gradient.setAttribute('id','pxChartFill-'+id);gradient.setAttribute('x1','0');gradient.setAttribute('y1','0');gradient.setAttribute('x2','0');gradient.setAttribute('y2','1');for(let [offset,opacity] of [['0%','0.22'],['100%','0.015']]){let stop=document.createElementNS(NS,'stop');stop.setAttribute('offset',offset);stop.setAttribute('stop-color','#B8F03A');stop.setAttribute('stop-opacity',opacity);gradient.append(stop);}defs.append(gradient);svg.append(defs);if(!bars&&points.length>1){let coords=points.map((p,i)=>x(i)+','+y(p.value)).join(' ');shape('polygon',{points:x(0)+',158 '+coords+' '+x(points.length-1)+',158',fill:'url(#pxChartFill-'+id+')'});shape('polyline',{points:coords,fill:'none',stroke:'#B8F03A','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round'});}points.forEach((p,i)=>{let xx=bars?42+(i+.5)*300/points.length:x(i), yy=y(p.value),e=bars?shape('rect',{x:xx-Math.min(18,120/points.length),y:yy,width:Math.min(36,240/points.length),height:158-yy,fill:'#B8F03A',rx:2}):shape('circle',{cx:xx,cy:yy,r:3,fill:'#B8F03A'});let title=document.createElementNS(NS,'title');title.textContent=p.label+': '+fmt(p.value);e.append(title);if(i===0||i===points.length-1||i%Math.ceil(points.length/5)===0)shape('text',{x:xx,y:177,fill:'#A6A6AA','font-size':9,'text-anchor':'middle'},p.label.replace(/^(\d{4})-(\d{2})-(\d{2})/,(_,y,m,d)=>d+'.'+m))});let details=document.createElement('details');details.append(node('summary','Значения графика'));for(const p of points)details.append(node('p',p.label+' — '+fmt(p.value)));el.append(details)}
function completedWeekCount(all,today){let monday=new Date(today+'T12:00:00');monday.setDate(monday.getDate()-(monday.getDay()+6)%7);const start=[monday.getFullYear(),String(monday.getMonth()+1).padStart(2,'0'),String(monday.getDate()).padStart(2,'0')].join('-');return all.filter(s=>s.date>=start&&s.date<=today&&s.finished===true&&s.rows.some(r=>r.done)).length;}
function analytics(){updateExerciseFilter();let all=collect(),period=$('period').value,end=$('date').value;let today=new Date();end=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');let cut=new Date(end+'T12:00:00');cut.setDate(cut.getDate()-(Number(period)||1)+1);let cutoff=[cut.getFullYear(),String(cut.getMonth()+1).padStart(2,'0'),String(cut.getDate()).padStart(2,'0')].join('-');let sessions=all.filter(s=>(period==='all'||s.date>=cutoff&&s.date<=end)&&s.rows.some(r=>r.done));$('metrics').replaceChildren();metric('Тренировки за период',sessions.length);metric('Завершено за неделю',completedWeekCount(all,end));metric('Не выполнено в завершённых',sessions.filter(s=>s.finished).reduce((a,s)=>a+s.rows.filter(r=>!r.done).length,0));renderExerciseProgress(all,sessions);let table=document.createElement('table');table.className='analytics-table';let head=document.createElement('tr');for(let h of ['Упражнение','Было','Стало','Рост'])head.append(node('th',h));table.append(head);for(let n of exerciseNames){let vals=sessions.map(s=>s.rows.filter(r=>r.done&&r.name===n&&r.weight!==null).map(r=>r.weight)).filter(v=>v.length).map(v=>Math.max(...v));if(!vals.length)continue;let a=vals.at(-2),b=vals.at(-1),delta=a>0?(b-a)/a*100:null;let tr=document.createElement('tr');for(let v of [n,fmt(a),fmt(b),delta===null?'—':(delta>0?'+':'')+fmt(delta)+'%'])tr.append(node('td',v));tr.lastChild.className=delta>0?'up':delta<0?'down':'';table.append(tr)}$('comparison').replaceChildren(table);if(table.rows.length===1)$('comparison').append(node('p','Пока нет записанных весов.'));drawCalendar(all)}
function calendarMove(n){calendarDate=new Date(calendarDate.getFullYear(),calendarDate.getMonth()+n,1);drawCalendar(collect())}
function drawCalendar(all){let y=calendarDate.getFullYear(),m=calendarDate.getMonth(),el=$('calendar');$('calendarTitle').textContent=calendarDate.toLocaleDateString('ru-RU',{month:'long',year:'numeric'});el.replaceChildren();for(let d of ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'])el.append(node('span',d));for(let i=0;i<(calendarDate.getDay()+6)%7;i++)el.append(node('span',''));for(let i=1;i<=new Date(y,m+1,0).getDate();i++){let date=[y,String(m+1).padStart(2,'0'),String(i).padStart(2,'0')].join('-'),matches=all.filter(s=>s.date===date&&s.rows.some(r=>r.done)),b=node('button',i);b.disabled=!matches.length;if(matches.length){b.className='active';b.title=matches.map(s=>'День '+(s.day+1)).join(', ');b.onclick=()=>{$('date').value=date;day=matches[0].day;render();viewAnalytics(false)}}el.append(b)}}

function nextOrder(){return Math.max(-1,...draft.plan.map((p,i)=>p.order??i))+1;}
function moveDay(list,pos,step){list.forEach((x,i)=>x.p.order=i);let a=list[pos].p,b=list[pos+step].p;[a.order,b.order]=[b.order,a.order];renderCoach();}
function clearExercise(e){if(!confirm('Очистить все введённые данные этого упражнения в выбранной тренировке? Другие тренировки не изменятся.'))return;let s=ensure();for(let id of Object.keys(s.sets))if(id.startsWith(e.prefix+'-'))delete s.sets[id];for(let id of Object.keys(s.linked||{}))if(id.startsWith(e.prefix+'-'))delete s.linked[id];if(s.extra)delete s.extra[e.prefix];s.finished=false;delete s.finishedAt;save();render();}
async function openClient(id,destination='training',prefetched=null,fromCache=false){if(!['training','coach','analytics','home','measurements','athlete','nutrition'].includes(destination))throw Error('Неизвестный раздел');if(switching||busy||(!fromCache&&operations))return alert('Дождись завершения запроса.');if(clientId&&Object.keys(pending).length){await flush();if(Object.keys(pending).length)return alert('Сначала сохрани текущие изменения или экспортируй копию.');}if(draft&&JSON.stringify(draft)!==configBase&&!confirm('Несохранённые изменения программы будут сброшены. Продолжить?'))return;switching=true;$('app').inert=true;try{if(!prefetched){const x=await rpc('bootstrap',password);me=x.me;users=x.users;}const c=users.find(u=>u.id===id&&u.role==='client'&&u.active);if(!c)throw Error('Нет доступа');const result=prefetched?.clientData||await rpc('loadV3',password,id);exerciseEditGrants.clear();exerciseGrantContext='';clientId=id;clientName=c.name;const isSelfAth=me&&id===(me.id+'-athlete');athletePreview=destination==='athlete'&&['admin','trainer'].includes(me.role)&&!isSelfAth;selfAthleteMode=destination==='athlete'&&isSelfAth&&['admin','trainer'].includes(me.role);applyWorkspaceRole();resetAthleteEntry();db={};base={};pending={};draft=null;target=null;cacheKey='protocolx2:'+password+':'+id;try{let cached=JSON.parse(localStorage.getItem(cacheKey)||'null');if(cached){db=cached.db||{};base=cached.base||{};pending=cached.pending||{}}}catch(e){}athleteTrainer=result.trainer||null;mergeCloud(result);$('clientTitle').textContent=clientName;$('navCoach').hidden=!coach;for(let n of ['navTrain','navAnalytics','navLibrary','navNutrition'])$(n).hidden=false;initLibrary();selectStartupTraining();render();showView(destination==='athlete'?'home':destination==='coach'&&!coach?'training':destination);status(fromCache?'Синхронизация…':'История загружена ✓');if(!fromCache&&Object.keys(pending).length)flush();}finally{switching=false;$('app').inert=false;}}
function linkFor(token){const base=($('baseUrl')?.value||'').trim().replace(/#.*$/,'')||(window.location.origin+'/');return base+'#'+token;}
const issuedLinks=new Map();let trainerPreview='';
function displayLink(token,id){if(!personalKey(token))throw Error('Сервер не вернул действительный ключ доступа');const url=linkFor(token);issuedLinks.set(id,{url,token});}
async function copyIssuedLink(el,status){let copied=false;try{if(navigator.clipboard){await navigator.clipboard.writeText(el.value);copied=true;}}catch(e){}if(!copied){try{el.focus();el.select();el.setSelectionRange(0,el.value.length);copied=document.execCommand('copy');}catch(e){}}status.textContent=copied?'Ссылка скопирована полностью ✓':'Выделите ссылку и нажмите Ctrl+C.';if(!copied){el.focus();el.select();}}
function pxShareTelegramInvite(u,tgUrl){
  const uname=(u?.telegramUsername||'').replace(/^@/,'').trim();
  const text=(uname?'@'+uname+', привет! ':'Привет! ')+'Приглашаю тебя в ProtocolX Training. Открой мини-приложение по ссылке — вход сработает автоматически:';
  const shareUrl=`https://t.me/share/url?url=${encodeURIComponent(tgUrl)}&text=${encodeURIComponent(text)}`;
  try{navigator.clipboard?.writeText(text+'\n'+tgUrl).catch(()=>{});}catch(e){}
  if(window.Telegram?.WebApp?.openTelegramLink)window.Telegram.WebApp.openTelegramLink(shareUrl);
  else window.open(shareUrl,'_blank','noopener,noreferrer');
}
function inlineIssuedLink(u,card){const issued=issuedLinks.get(u.id);if(!issued)return;const isAdmin=me&&me.role==='admin';let panel=node('div','');panel.className='px-issued-link';panel.id='px-issued-'+u.id;const tgUrl='https://t.me/ProtocolXTrainingBot?startapp='+issued.token;let actions=node('div','');actions.className='px-user-actions';let status=node('p','');status.setAttribute('role','status');if(!isAdmin){panel.append(node('strong','Приглашение готово · '+u.name),node('p','Нажмите кнопку ниже и выберите клиента в Telegram — ссылка на вход улетит готовым сообщением.'));actions.append(btn('Отправить приглашение в Telegram',()=>pxShareTelegramInvite(u,tgUrl),'primary compact'),btn('Скрыть',()=>{issuedLinks.delete(u.id);renderUsers()},'compact'));panel.append(actions,status);card.append(panel);return;}panel.append(node('strong','Персональная ссылка · '+u.name),node('p','Отправьте приглашение в Telegram или скопируйте ссылку ниже.'));let tgInput=document.createElement('input');tgInput.readOnly=true;tgInput.value=tgUrl;tgInput.setAttribute('aria-label','Ссылка для Telegram');tgInput.onclick=()=>tgInput.select();let input=document.createElement('input');input.readOnly=true;input.value=issued.url;input.setAttribute('aria-label','Персональная веб-ссылка');input.onclick=()=>input.select();panel.append(tgInput,input);let link=node('a','Открыть в браузере ↗');link.href=issued.url;link.target='_blank';link.rel='noopener noreferrer';link.className='px-link-button';actions.append(btn('Отправить приглашение в Telegram',()=>pxShareTelegramInvite(u,tgUrl),'primary compact'),btn('Копировать для Telegram',()=>copyIssuedLink(tgInput,status),'compact'),btn('Копировать веб-ссылку',()=>copyIssuedLink(input,status),'compact'),link,btn('Скрыть ключ',()=>{issuedLinks.delete(u.id);renderUsers()}));panel.append(actions,status);let detail=node('details','');detail.append(node('summary','Показать ключ доступа'));let key=document.createElement('input');key.readOnly=true;key.value=issued.token;key.onclick=()=>key.select();detail.append(key);panel.append(detail);card.append(panel);}
function previewTrainer(id){if(!me||me.role!=='admin'||!users.some(u=>u.id===id&&u.role==='trainer'&&u.active))return;trainerPreview=id;$('pxUserSearch').value='';renderUsers();}
function confirmDeleteUser(u){if(u.role==='trainer'&&users.some(x=>x.role==='client'&&x.trainer===u.id)){alert('Сначала передайте всех клиентов этого тренера другому тренеру, включая архивных.');return;}if(confirm('Удалить пользователя «'+u.name+'»? Персональная ссылка перестанет работать, пользователь исчезнет из списка и архива. История тренировок, программа и замеры сохранятся в базе. Восстановление через интерфейс недоступно.'))userAction(u.id,'delete');}
async function userAction(id,action,value){if(action==='delete'&&id===clientId&&draft&&JSON.stringify(draft)!==configBase)return alert('Сначала сохрани изменения программы.');if(switching||busy||operations||Object.keys(pending).length)return alert('Сначала сохрани изменения текущей тренировки.');try{let r=await rpc('manage',password,id,action,value);users=r.users;if(r.token){displayLink(r.token,id);trainerPreview='';$('pxUserSearch').value='';const owner=users.find(u=>u.id===id);if(owner)pxCollapsedGroups.delete(owner.role==='client'?owner.trainer:owner.id);}if(action==='active'&&!value||action==='delete')issuedLinks.delete(id);if(action==='delete'&&trainerPreview===id)trainerPreview='';if(action==='delete'&&clientId===id){clearTimeout(timer);clientId='';clientName='';db={};base={};pending={};config={plan:[],custom:[],notes:{}};configBase='';draft=null;target=null;cacheKey='';coach=false;athleteTrainer=null;athleteMeasurements={measurements:[],goals:[]};$('clientTitle').textContent='Кабинет';for(const n of ['navTrain','navAnalytics','navLibrary','navCoach','navNutrition'])$(n).hidden=true;showView('users');}renderUsers();if(r.token){const panel=document.getElementById('px-issued-'+id);if(panel)panel.scrollIntoView({block:'nearest'});}}catch(e){alert(e.message||e)}}
function isAthleteWorkspace(){return !!me&&(me.role==='client'||athletePreview||selfAthleteMode);}
function updateAthletePreview(){const preview=!!athletePreview,bar=!!(athletePreview||selfAthleteMode);$('pxAthletePreviewBar').hidden=!bar;$('pxAthletePreviewLabel').textContent=preview?'Кабинет атлета: '+clientName+' · доступ тренера':selfAthleteMode?'Мой кабинет атлета · тренировка и запись':'';$('exercises').inert=false;for(const card of $('measurementsView').querySelectorAll('.px-measure-card')){if(card.querySelector('#pxMeasureSave')||card.querySelector('#pxGoalSave'))card.inert=false;}}
function exitAthletePreview(){if((!athletePreview&&!selfAthleteMode)||switching||operations)return;athletePreview=false;selfAthleteMode=false;applyWorkspaceRole();showView('users');}
function pxNTotal(entries){const out={kcal:0,protein:0,fat:0,carbs:0};for(const e of entries)for(const k of Object.keys(out))out[k]+=e.food[k]*e.amount/100;return out;}
function pxNDelta(value,target,tolerance){if(!(target>0))return {state:'none',amount:null};const amount=value-target,pct=Math.abs(amount)/target*100;return {state:pct<=tolerance+1e-8?'ok':amount<0?'under':'over',amount:Math.abs(amount),pct};}
function pxNFeedbackText(t,g){if(!g)return 'Норма КБЖУ не назначена. Итоговые рекомендации пока недоступны.';const d=pxNDelta(t.kcal,g.kcal,g.tolerance),p=pxNDelta(t.protein,g.protein,g.tolerance),f=pxNDelta(t.fat,g.fat,g.tolerance),a=pxNDelta(t.carbs,g.carbs,g.tolerance),out=[];if([d,p,f,a].every(x=>x.state==='ok'))return 'Все четыре показателя находятся в пределах назначенного допуска.';if(p.state==='under'&&f.state==='over')out.push('Белка меньше цели, жиров больше. В следующий день можно выбрать менее жирные источники белка.');else if(p.state==='under')out.push('Белка меньше цели. При планировании следующего дня проверьте порции белковых продуктов.');if(d.state==='under')out.push('Калорий меньше назначенной нормы. Проверьте полноту записей и обсудите повторяющийся недобор с тренером.');if(d.state==='over')out.push('Калорий больше назначенной нормы. Возвращайтесь к обычному плану питания; компенсировать превышение голоданием не нужно.');if(!out.length)out.push('Есть отклонения от назначенных показателей. Проверьте записи и обсудите распределение продуктов с тренером.');return out.join(' ');}
const pxNKeys=[['kcal','Калории','ккал'],['protein','Белки','г'],['fat','Жиры','г'],['carbs','Углеводы','г']],pxNMeals=[['breakfast','Завтрак'],['lunch','Обед'],['dinner','Ужин'],['snack','Перекус']];
let pxNState=null,pxNBusy=false,pxNLoading=false,pxNSequence=0,pxNSearchSequence=0,pxNSource={source:'manual'},pxNRetry=null;
const pxNRound=x=>fmt(Math.round(x*10)/10);
const pxNCanEdit=()=>!!me&&(me.role==='client'||selfAthleteMode||athletePreview);
const pxNCanCoach=()=>!!me&&['trainer','admin'].includes(me.role)&&!athletePreview&&!selfAthleteMode;
let pxNEditId=null;
const pxNOnlineCache=new Map();
function pxNReset(){pxNOnlineCache.clear();pxNSequence++;pxNSearchSequence++;pxNState=null;pxNRetry=null;pxNLoading=false;pxNBusy=false;$('pxNContent').hidden=true;$('pxNDate').value=dateStr(new Date());$('pxNStatus').textContent='';pxNHideForm();}
function pxNLock(){
  const locked=pxNBusy||pxNLoading;
  $('pxNDate').disabled=locked;$('pxNPrev').disabled=locked;$('pxNNext').disabled=locked||$('pxNDate').value>=($('pxNDate').max||dateStr(new Date()));
  for(const button of $('nutritionView').querySelectorAll('[data-px-n-write]'))button.disabled=locked||button.id==='pxNGoalSave'&&(!pxNState||pxNState.day.closed||pxNState.day.date!==pxNState.today);
  $('pxNAddForm').inert=pxNBusy;
}
async function pxNLoad(){if(!clientId||switching&&view!=='nutrition'||pxNBusy||pxNLoading)return;const seq=++pxNSequence,id=clientId,today=dateStr(new Date()),date=$('pxNDate').value||today;$('pxNDate').value=date;$('pxNDate').max=today;pxNLoading=true;pxNState=null;pxNLock();$('pxNContent').hidden=true;$('pxNStatus').textContent='Загрузка питания…';pxNHideForm();try{const x=await rpc('nutritionLoad',password,date);if(seq!==pxNSequence||id!==clientId)return;pxNState=x;$('pxNDate').max=x.today;$('pxNStatus').textContent='';pxNRender();}catch(e){if(seq===pxNSequence)$('pxNStatus').textContent='Не удалось загрузить питание: '+(e.message||e);}finally{if(seq===pxNSequence){pxNLoading=false;pxNLock();}}}
function pxNShift(delta){if(pxNBusy||pxNLoading)return;const d=new Date(($('pxNDate').value||dateStr(new Date()))+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+delta);const v=d.toISOString().slice(0,10);if(v>($('pxNDate').max||dateStr(new Date()))||v<'2000-01-01')return;$('pxNDate').value=v;pxNLoad();}
function pxNRender(){if(!pxNState)return;const {day,goal,week}=pxNState,t=pxNTotal(day.entries),editable=pxNCanEdit(),staff=pxNCanCoach();$('pxNContent').hidden=false;$('pxNKcal').textContent=pxNRound(t.kcal);$('pxNRing').style.setProperty('--px-n-angle',(goal?Math.min(360,t.kcal/goal.kcal*360):0)+'deg');$('pxNGoalLabel').textContent=goal?'Цель: '+pxNRound(goal.kcal)+' ккал':'Суточная норма не назначена';$('pxNRemaining').textContent=goal?(t.kcal<=goal.kcal?'Осталось ':'Сверх цели ')+pxNRound(Math.abs(goal.kcal-t.kcal))+' ккал':'—';$('pxNDayState').textContent=day.closed?'День завершён ранее':'';const macro=$('pxNMacros');macro.replaceChildren();for(const [k,label,unit] of pxNKeys.slice(1)){const row=node('div','');row.className='px-n-macro';const line=node('div','');line.className='px-n-macro-line';line.append(node('span',label),node('strong',pxNRound(t[k])+(goal?' / '+pxNRound(goal[k]):'')+' '+unit));const track=node('div','');track.className='px-n-track';const fill=node('span','');fill.style.width=(goal?Math.min(100,t[k]/goal[k]*100):0)+'%';fill.style.background=k==='protein'?'#8FB69C':k==='carbs'?'#8DACC9':'#B8F03A';track.append(fill);row.append(line,track);macro.append(row);}
$('pxNFeedback').hidden=!day.closed&&!day.entries.length;const fb=$('pxNFeedbackBody');fb.replaceChildren();if(day.closed||day.entries.length){if(!day.closed)fb.append(node('p','По внесённым продуктам. День может быть неполным.'));for(const [k,label,unit] of pxNKeys){if(!goal)break;const x=pxNDelta(t[k],goal[k],goal.tolerance),row=node('p','');row.className='px-n-'+x.state;row.textContent=label+': '+(x.state==='ok'?'в пределах допуска':(x.state==='under'?'недобор ':'превышение ')+pxNRound(x.amount)+' '+unit+' ('+pxNRound(x.pct)+'%)');fb.append(row);}if(day.closed||!goal)fb.append(node('p',pxNFeedbackText(t,goal)));}
$('pxNStaff').hidden=!staff;$('pxNGoalSave').disabled=day.date!==pxNState.today||day.closed;for(const [k,id] of [['kcal','pxNGoalKcal'],['protein','pxNGoalProtein'],['fat','pxNGoalFat'],['carbs','pxNGoalCarbs'],['tolerance','pxNGoalTolerance']])$(id).value=goal?.[k]??(k==='tolerance'?5:'');$('pxNGoalNote').textContent=day.date!==pxNState.today?'Для назначения нормы выберите сегодняшний день.':day.closed?'День завершён. Новую норму можно назначить после открытия дневника атлетом.':'Допуск применяется к каждому из четырёх показателей.';
const meals=$('pxNMeals');meals.replaceChildren();if(editable&&!day.closed&&Array.isArray(pxNState.recent)&&pxNState.recent.length){const qCard=node('article','');qCard.className='px-athlete-card px-n-quick-card';qCard.append(node('h3','Быстро добавить'));const chips=node('div','');chips.className='px-n-quick-chips';const hr=new Date().getHours(),defMeal=hr<12?'breakfast':hr<16?'lunch':hr<21?'dinner':'snack';for(const food of pxNState.recent.slice().reverse().slice(0,6)){chips.append(btn('+ '+food.name,()=>{pxNShowForm(defMeal);pxNSelectFood(food);$('pxNAmount')?.focus();},'compact px-n-quick-chip'));}qCard.append(chips);meals.append(qCard);}for(const [key,label] of pxNMeals){const rows=day.entries.filter(x=>x.meal===key),sum=pxNTotal(rows),card=node('article','');card.className='px-athlete-card';const head=node('div','');head.className='px-n-meal-head';const title=node('div','');title.append(node('h3',label),node('small',pxNRound(sum.kcal)+' ккал'));head.append(title);if(editable&&!day.closed){const b=pxNWriteButton('+',()=>pxNShowForm(key));b.setAttribute('aria-label','Добавить продукт: '+label);head.append(b);}card.append(head);for(const e of rows){const row=node('div','');row.className='px-n-food';const info=node('div','');const amount=pxNTotal([e]);info.append(node('strong',e.food.name),node('small',pxNQuantityLabel(e)+' · '+pxNRound(amount.kcal)+' ккал · Б '+pxNRound(amount.protein)+' / Ж '+pxNRound(amount.fat)+' / У '+pxNRound(amount.carbs)),node('small',e.food.source==='off'?'Источник: Open Food Facts · '+e.food.code:'Ручной ввод по этикетке'));row.append(info);if(editable&&!day.closed){const actions=node('div','');actions.className='px-n-food-actions';pxNEntryActions(actions,e);row.append(actions);}card.append(row);}meals.append(card);}
$('pxNReopen').hidden=!(editable&&day.closed);$('pxNComment').textContent=day.comment||'Комментариев пока нет';$('pxNCommentEditor').hidden=!staff;$('pxNCommentInput').value=day.comment||'';const w=$('pxNWeek');w.replaceChildren();const logged=week.filter(x=>x.count>0);$('pxNWeekSummary').textContent='Дней с записями: '+logged.length+' из 7'+(logged.length?' · среднее по внесённым записям: '+pxNRound(logged.reduce((s,x)=>s+x.total.kcal,0)/logged.length)+' ккал':'');for(const d of week.slice().reverse()){const row=node('div','');row.className='px-n-weekrow';const info=node('div','');info.append(node('strong',d.date.split('-').reverse().join('.')),node('small',d.closed?'Завершён ранее':d.count?'Есть записи':'Нет записей'));if(d.count)info.append(node('small','Б '+pxNRound(d.total.protein)+' · Ж '+pxNRound(d.total.fat)+' · У '+pxNRound(d.total.carbs)));row.append(info,node('strong',d.count?pxNRound(d.total.kcal)+' ккал':'—'),btn('›',()=>{$('pxNDate').value=d.date;pxNLoad()}));w.append(row);}if(!editable||day.closed)pxNHideForm();}
let pxNUnitFromCard=false;
let pxNQueryTimer=null;
function pxNWriteButton(label,action){
  const button=btn(label,action);button.dataset.pxNWrite='';return button;
}
function pxNEntryActions(actions,e,confirming=false){
  if(confirming){
    const remove=pxNWriteButton('Да, удалить',()=>pxNMutate('remove',{id:e.id}));
    const cancel=pxNWriteButton('Отмена',()=>pxNEntryActions(actions,e));
    remove.setAttribute('aria-label','Да, удалить: '+e.food.name);
    actions.replaceChildren(remove,cancel);remove.focus({preventScroll:true});return;
  }
  const edit=pxNWriteButton('Изменить',()=>pxNEdit(e)),remove=pxNWriteButton('Удалить',()=>pxNEntryActions(actions,e,true));
  edit.setAttribute('aria-label','Изменить: '+e.food.name);remove.setAttribute('aria-label','Удалить: '+e.food.name);
  actions.replaceChildren(edit,remove);
}
function pxNManual(){pxNUnitFromCard=false;if(pxNPieceEstimate&&$('pxNPieceSize').value===String(pxNPieceEstimate[0]))$('pxNPieceSize').value='';pxNPieceEstimate=null;pxNSource={source:'manual'};pxNPreview();}
function pxNInput(id,required=true){const v=$(id).value.trim(),n=Number(v);if(v===''||!Number.isFinite(n)){if(required)throw Error('Заполните все числовые поля');return null;}return n;}
function pxNFoodFromForm(){const name=$('pxNFoodName').value.trim(),unit=$('pxNUnit').value;if(!name||!unit)throw Error('Укажите название и основу этикетки');return {name,unit,...pxNSource,kcal:pxNInput('pxNFoodKcal'),protein:pxNInput('pxNFoodProtein'),fat:pxNInput('pxNFoodFat'),carbs:pxNInput('pxNFoodCarbs')};}
const pxNPieceReferences={"167762":[12,"средняя ягода клубники"],"168409":[301,"огурец с кожурой, около 21 см"],"169097":[131,"средний апельсин без кожуры"],"169145":[82,"сырая свёкла, около 5 см"],"169251":[18,"средний шампиньон"],"170026":[213,"средняя сырая картофелина с кожурой"],"170393":[61,"средняя сырая морковь"],"170438":[136,"варёная картофелина без кожуры, около 6 см"],"170457":[123,"средний помидор"],"170567":[1.2,"одно ядро миндаля"],"171287":[50,"крупное яйцо без скорлупы"],"171688":[182,"среднее яблоко с кожурой, без сердцевины"],"171705":[201,"целый авокадо без кожуры и косточки"],"172183":[33,"белок одного крупного яйца"],"172684":[32,"обычный ломтик ржаного хлеба"],"173424":[50,"крупное варёное яйцо без скорлупы"],"173944":[118,"средний банан без кожуры"]};
let pxNPieceEstimate=null;
function pxNAmountModeChanged(){if($('pxNAmountMode').value==='pieces'&&pxNPieceEstimate&&$('pxNUnit').value==='g'&&!$('pxNPieceSize').value)$('pxNPieceSize').value=String(pxNPieceEstimate[0]);pxNPreview();}
function pxNPieceForFood(food){if(food.unit!=='g')return null;if(food.source==='catalog')return pxNPieceReferences[food.fdcId]||null;if(food.source!=='manual')return null;const item=pxNCommons.find(([id,name,,kcal,protein,fat,carbs])=>Object.prototype.hasOwnProperty.call(pxNPieceReferences,id)&&name===food.name&&kcal===food.kcal&&protein===food.protein&&fat===food.fat&&carbs===food.carbs);return item?pxNPieceReferences[item[0]]:null;}
function pxNPortionUnits(){const unit=$('pxNUnit').value,ml=unit==='ml',basis=unit==='g'?'100 г':ml?'100 мл':'100 единиц';
$('pxNUnitField').hidden=pxNUnitFromCard&&(unit==='g'||ml);
for(const [id,title] of [['pxNFoodKcalLabel','Ккал'],['pxNFoodProteinLabel','Белки, г'],['pxNFoodFatLabel','Жиры, г'],['pxNFoodCarbsLabel','Углеводы, г']])$(id).textContent=unit?title+' / '+basis:title;
$('pxNBaseMeasure').textContent=ml?'мл':'г';$('pxNPieceLabel').textContent=ml?'Объём одной штуки, мл':'Вес одной штуки, г';$('pxNPieceField').hidden=$('pxNAmountMode').value!=='pieces';const hint=$('pxNPieceHint');hint.hidden=pxNPieceEstimate===null||ml;if(!hint.hidden)hint.textContent='Справочно: ≈'+String(pxNPieceEstimate[0]).replace('.',',')+' г ('+pxNPieceEstimate[1]+'). Вес можно изменить.';}
function pxNQuantity(){const value=pxNInput('pxNAmount');if(value<0.01||value>10000)throw Error('Проверьте количество');if($('pxNAmountMode').value!=='pieces')return {amount:value};const perPiece=pxNInput('pxNPieceSize',false);if(perPiece===null||perPiece<0.01||perPiece>10000)throw Error($('pxNUnit').value==='ml'?'Укажите объём одной штуки в мл.':'Укажите вес одной штуки в граммах.');const amount=value*perPiece;if(!Number.isFinite(amount)||amount<0.01||amount>10000)throw Error('Проверьте общий вес или объём');return {amount,pieces:{count:value,perPiece}};}
function pxNQuantityLabel(e){const amount=pxNRound(e.amount)+' '+(e.food.unit==='ml'?'мл':'г');return e.pieces?pxNRound(e.pieces.count)+' шт. ('+amount+')':amount;}
function pxNPreview(){$('pxNFormError').textContent='';pxNPortionUnits();try{const food=pxNFoodFromForm(),{amount}=pxNQuantity(),t=pxNTotal([{food,amount}]);$('pxNPortion').textContent=amount>0?pxNRound(t.kcal)+' ккал · Б '+pxNRound(t.protein)+' / Ж '+pxNRound(t.fat)+' / У '+pxNRound(t.carbs):'';}catch(e){$('pxNPortion').textContent='';}}
function pxNSetFoodFields(open){$('pxNFoodFields').hidden=!open;$('pxNManualOpen').hidden=open;}
function pxNOpenManual(){pxNClearSearch();pxNUnitFromCard=false;$('pxNUnit').value='g';pxNSource={source:'manual'};pxNSetFoodFields(true);pxNPreview();$('pxNFoodName').focus();}
function pxNClearSearch(){clearTimeout(pxNQueryTimer);pxNQueryTimer=null;pxNSearchSequence++;pxNResults([]);$('pxNOnline').hidden=true;$('pxNSearchStatus').textContent='';}
function pxNSelectFood(food){pxNClearSearch();pxNSetFoodFields(true);pxNSource=food.source==='off'?{source:'off',code:food.code}:{source:'manual'};$('pxNFoodName').value=food.name;$('pxNUnit').value=['g','ml'].includes(food.unit)?food.unit:'';pxNUnitFromCard=Boolean($('pxNUnit').value);pxNPieceEstimate=pxNPieceForFood(food);$('pxNPieceSize').value='';for(const [k,id] of [['kcal','pxNFoodKcal'],['protein','pxNFoodProtein'],['fat','pxNFoodFat'],['carbs','pxNFoodCarbs']])$(id).value=food[k];pxNAmountModeChanged();}
function pxNResults(items){const box=$('pxNSearchResults');box.replaceChildren();for(const food of items){const row=node('div','');row.className='px-n-result';const info=node('div','');info.append(node('strong',food.name),node('small',pxNRound(food.kcal)+(' ккал / 100'+(food.unit==='g'?' г':food.unit==='ml'?' мл':'')+' · Б ')+pxNRound(food.protein)+' · Ж '+pxNRound(food.fat)+' · У '+pxNRound(food.carbs)),node('small',food.source==='off'?'Open Food Facts':food.source==='catalog'?'Справочник USDA · на 100 г':'Ранее добавленный продукт'));row.append(info,btn('Выбрать',()=>{pxNSelectFood(food);$('pxNFoodFields').scrollIntoView({block:'nearest'});}));box.append(row);}}
function pxNFormMode(id){pxNEditId=id;$('pxNFormTitle').textContent=id?'Изменить продукт':'Добавить продукт';$('pxNSubmit').textContent=id?'Сохранить изменения':'Добавить в дневник';$('pxNSearchPanel').hidden=Boolean(id);}
function pxNEdit(e){if(!pxNCanEdit()||!pxNState||pxNState.day.closed||pxNBusy||!pxNState.day.entries.some(x=>x.id===e.id))return;pxNFormMode(e.id);$('pxNMeal').value=e.meal;$('pxNAmountMode').value='base';pxNSelectFood(e.food);$('pxNAmount').value=e.pieces?.count??e.amount;$('pxNAmountMode').value=e.pieces?'pieces':'base';$('pxNPieceSize').value=e.pieces?.perPiece??'';$('pxNAddForm').hidden=false;pxNPreview();$('pxNAddForm').scrollIntoView({block:'start'});}
function pxNShowForm(meal){if(!pxNCanEdit()||!pxNState||pxNState.day.closed||pxNBusy)return;pxNFormMode(null);pxNClearSearch();pxNSetFoodFields(false);pxNSource={source:'manual'};$('pxNMeal').value=meal;for(const id of ['pxNQuery','pxNFoodName','pxNUnit','pxNFoodKcal','pxNFoodProtein','pxNFoodFat','pxNFoodCarbs','pxNAmount','pxNPieceSize'])$(id).value='';$('pxNFormError').textContent='';$('pxNAmountMode').value='base';pxNPieceEstimate=null;pxNUnitFromCard=false;pxNPortionUnits();$('pxNPortion').textContent='';$('pxNSearchStatus').textContent=pxNState.recent.length?'Недавние продукты':'Введите название или данные с этикетки';pxNResults(pxNState.recent.slice().reverse().slice(0,8));$('pxNAddForm').hidden=false;$('pxNAddForm').scrollIntoView({block:'start'});}
function pxNHideForm(){$('pxNAddForm').hidden=true;pxNFormMode(null);pxNSetFoodFields(false);pxNClearSearch();pxNSource={source:'manual'};}

const pxNCommons=[[171287,"Яйцо куриное, сырое","яйцо яйца яиц",143,12.56,9.51,0.72],[173424,"Яйцо куриное, вкрутую","яйцо яйца яиц вареное",155,12.58,10.61,1.12],[172183,"Яичный белок, сырой","белок яйца яиц яйцо",52,10.9,0.17,0.73],[170685,"Гречка, сухая крупа","гречка гречневая крупа",346,11.73,2.71,74.95],[170686,"Гречка, варёная","гречка гречневая готовая",92,3.38,0.62,19.94],[169756,"Рис белый, сухой","рис крупа",365,7.13,0.66,79.95],[169757,"Рис белый, варёный","рис готовый отварной",130,2.69,0.28,28.17],[173904,"Овсяные хлопья, сухие","овсянка геркулес хлопья",379,13.15,6.52,67.7],[173905,"Овсянка на воде, готовая","овсяные хлопья геркулес каша",71,2.54,1.52,12],[171077,"Куриная грудка без кожи, сырая","курица филе курицы куриное",120,22.5,2.62,0],[171477,"Куриная грудка без кожи, запечённая","курица филе курицы куриное готовое",165,31.02,3.57,0],[171098,"Грудка индейки, сырая","индейка филе индейки",114,23.66,1.48,0.14],[174030,"Говяжий фарш 10% жира, сырой","говядина фарш мясо",176,20,10,0],[175167,"Лосось атлантический, сырой","семга сёмга рыба лосось",208,20.42,13.42,0],[175168,"Лосось атлантический, запечённый","семга сёмга рыба лосось готовый",206,22.1,12.35,0],[173709,"Тунец консервированный в воде, без жидкости","рыба консервы тунец",86,19.44,0.96,0],[172179,"Творог зернёный со сливками","творог творожок зернистый",98,11.12,4.3,3.38],[172182,"Творог зернёный 2%, без добавок","творог зернистый",81,10.45,2.27,4.76],[172217,"Молоко цельное 3,25%","молоко",61,3.15,3.27,4.78],[171284,"Йогурт натуральный из цельного молока","йогурт без добавок",61,3.47,3.25,4.66],[170845,"Моцарелла из цельного молока","сыр моцарелла",299,22.17,22.14,2.4],[171241,"Сыр Гауда","сыр гауда твёрдый полутвёрдый",356,24.94,27.44,2.22],[173414,"Сыр Чеддер","сыр чеддер чедар твёрдый",403,22.87,33.31,3.37],[170848,"Сыр Пармезан, твёрдый","сыр пармезан пармиджано твёрдый",392,35.75,25,3.22],[173420,"Сыр Фета","сыр фета рассольный",265,14.21,21.49,3.88],[172177,"Сыр Бри","сыр бри мягкий",334,20.75,27.68,0.45],[170851,"Сыр Рикотта из цельного молока","сыр рикотта мягкий",150,7.54,10.18,7.27],[173418,"Сыр сливочный","сыр сливочный крем чиз кремчиз творожный мягкий",350,6.15,34.44,5.52],[173419,"Сыр Эдам","сыр эдам эдамер полутвёрдый",357,24.99,28.57,1.43],[171251,"Сыр швейцарского типа","сыр швейцарский швейцарского типа твёрдый",393,26.96,30.99,1.44],[173944,"Банан","банан бананы",89,1.09,0.33,22.84],[171688,"Яблоко с кожурой","яблоко яблоки",52,0.26,0.17,13.81],[169097,"Апельсин","апельсин апельсины",47,0.94,0.12,11.75],[167762,"Клубника","клубника земляника",32,0.67,0.3,7.68],[171711,"Голубика","голубика ягоды",57,0.74,0.33,14.49],[171705,"Авокадо","авокадо",160,2,14.66,8.53],[170026,"Картофель с кожурой, сырой","картошка картофель",77,2.05,0.09,17.49],[170438,"Картофель варёный без соли, без кожуры","картошка картофель готовый",87,1.87,0.1,20.13],[170457,"Помидор, сырой","помидор помидоры томат",18,0.88,0.2,3.89],[168409,"Огурец с кожурой, сырой","огурец огурцы",15,0.65,0.11,3.63],[170393,"Морковь, сырая","морковь морковка",41,0.93,0.24,9.58],[170379,"Брокколи, сырая","брокколи капуста",34,2.82,0.37,6.64],[169967,"Брокколи, отварная без соли","брокколи капуста готовая",35,2.38,0.41,7.18],[169145,"Свёкла, сырая","свекла бурак",43,1.61,0.17,9.56],[169146,"Свёкла, варёная","свекла бурак",44,1.68,0.18,9.96],[169975,"Капуста белокочанная, сырая","капуста белая",25,1.28,0.1,5.8],[169251,"Шампиньоны, сырые","шампиньоны грибы шампиньон",22,3.09,0.34,3.26],[172420,"Чечевица, сухая","чечевица бобовые",352,24.63,1.06,63.35],[172421,"Чечевица, варёная без соли","чечевица бобовые готовая",116,9.02,0.38,20.13],[173757,"Нут, варёный без соли","нут бобовые горох",164,8.86,2.59,27.42],[175194,"Фасоль красная, варёная без соли","фасоль бобовые красная",127,8.67,0.5,22.8],[169736,"Макароны пшеничные, сухие","паста макароны макаронные",371,13.04,1.51,74.67],[172684,"Хлеб ржаной","хлеб ржаной",259,8.5,3.3,48.3],[171413,"Масло оливковое","оливковое масло",884,0,100,0],[173430,"Масло сливочное несолёное","сливочное масло",717,0.85,81.11,0.06],[170567,"Миндаль","миндаль орех",579,21.15,49.93,21.55],[170563,"Семечки подсолнечные, жареные без соли","семечки подсолнечник семена",582,19.33,49.8,24.07],[900001,"Куриное бедро без кожи и кости, сырое","курица бедро филе бедра",119,19.6,4.1,0],[900002,"Куриное бедро без кожи, запечённое","курица бедро запеченное готовое",179,24.2,8.4,0],[900003,"Куриная голень с кожей, запечённая","курица голень ножка",215,23.8,12.8,0],[900004,"Куриные крылья, запечённые","курица крылья крылышки",254,23.5,17.2,0],[900005,"Куриный фарш","фарш курица куриный",143,17.4,8.1,0],[900006,"Грудка индейки, запечённая","индейка филе запеченная готовая",135,29,1.5,0],[900007,"Фарш из индейки","индейка фарш",148,19.2,7.8,0],[900008,"Говядина постная (вырезка), сырая","говядина мясо вырезка",138,21.5,5.5,0],[900009,"Говядина тушёная / варёная","говядина вареная тушеная",214,25.8,11.9,0],[900010,"Стейк рибай (говядина), жареный","говядина стейк рибай",281,23.2,20.5,0],[900011,"Телятина постная, сырая","телятина мясо",112,20.6,2.9,0],[900012,"Свиная вырезка, сырая","свинина вырезка постная",120,21,3.5,0],[900013,"Свиной карбонад, запечённый","свинина карбонад запеченный",198,25.6,10.2,0],[900014,"Свиная шея, сырая","свинина шея шашлык",267,16.1,22.5,0],[900015,"Баранина постная, сырая","баранина мясо",164,19.8,9.2,0],[900016,"Печень куриная, сырая","печень куриная субпродукты",119,16.9,4.8,0.7],[900017,"Печень говяжья, сырая","печень говяжья",135,20.4,3.6,3.9],[900018,"Утиная грудка без кожи, сырая","утка грудка филе",123,19.9,4.3,0],[900019,"Кролик, тушка сырая","кролик крольчатина",156,21.2,7.8,0],[900020,"Треска, филе сырое","треска рыба белая",82,17.8,0.7,0],[900021,"Треска, запечённая","треска рыба запеченная",105,22.8,0.9,0],[900022,"Минтай, филе сырое","минтай рыба",72,15.9,0.9,0],[900023,"Хек, филе сырое","хек рыба",86,16.6,2.2,0],[900024,"Скумбрия атлантическая, сырая","скумбрия рыба",205,18.6,13.9,0],[900025,"Скумбрия, запечённая","скумбрия запеченная",242,21.8,16.8,0],[900026,"Сельдь слабосолёная","сельдь селедка рыба",217,17.7,15.4,0],[900027,"Горбуша, сырая","горбуша лосось рыба",140,20.5,6.5,0],[900028,"Форель радужная, сырая","форель рыба красная",141,19.9,6.2,0],[900029,"Сёмга / форель слабосолёная","семга форель слабосоленая красная рыба",202,20.4,13.4,0],[900030,"Тунец свежий, сырой","тунец филе стейк",109,24.4,0.5,0],[900031,"Сибас, сырой","сибас рыба",97,18.4,2,0],[900032,"Дорадо, сырая","дорадо дорада рыба",96,18,2.2,0],[900033,"Креветки очищенные, сырые","креветки морепродукты",85,20.1,0.5,0],[900034,"Креветки отварные","креветки вареные",99,24,0.3,0.2],[900035,"Кальмар, тушка сырая","кальмар кальмары морепродукты",92,15.6,1.4,3.1],[900036,"Мидии варёные","мидии морепродукты",172,23.8,4.5,7.4],[900037,"Икра красная лососевая","икра красная",252,31.5,13.2,1],[900038,"Яйцо перепелиное, сырое","яйцо перепелиное яйца",158,13.1,11.1,0.4],[900039,"Яичница-глазунья без масла","яичница яйцо жареное",153,12.6,10.6,0.8],[900040,"Омлет из 2 яиц с молоком","омлет яйца",154,10.6,11.5,1.9],[900041,"Творог обезжиренный 0%","творог 0 обезжиренный",71,16.5,0.2,1.3],[900042,"Творог 5%","творог 5 процентный",121,17.2,5,1.8],[900043,"Творог 9%","творог 9 процентный",159,16.7,9,2],[900044,"Творог мягкий 0,1%","творог мягкий",55,10,0.1,3.5],[900045,"Творог мягкий 5%","творог мягкий 5",97,9,5,4],[900046,"Молоко 1,5%","молоко 1.5 обезжиренное",44,2.8,1.5,4.7],[900047,"Молоко 2,5%","молоко 2.5",52,2.8,2.5,4.7],[900048,"Кефир 1%","кефир 1",40,3,1,4],[900049,"Кефир 2,5%","кефир 2.5",53,2.9,2.5,4],[900050,"Ряженка 2,5%","ряженка 2.5",54,2.9,2.5,4.2],[900051,"Ряженка 4%","ряженка 4",67,2.8,4,4.2],[900052,"Сметана 10%","сметана 10",116,3,10,2.9],[900053,"Сметана 15%","сметана 15",158,2.6,15,3],[900054,"Сметана 20%","сметана 20",206,2.8,20,3.2],[900055,"Греческий йогурт 0%","йогурт греческий обезжиренный",59,10.2,0.4,3.6],[900056,"Греческий йогурт 2%","йогурт греческий 2",67,8,2,4.2],[900057,"Греческий йогурт 5%","йогурт греческий 5",94,7.5,5,4.5],[900058,"Сливки 10%","сливки 10",119,2.7,10,4.5],[900059,"Сливки 20%","сливки 20",205,2.5,20,3.7],[900060,"Сыр Адыгейский","сыр адыгейский",240,19.8,18,1.5],[900061,"Сыр Сулугуни","сыр сулугуни",285,20.5,22,0.4],[900062,"Сыр Брынза","сыр брынза",260,17.9,20.1,0],[900063,"Сыр Российский","сыр российский полутвердый",363,23.2,29.5,0],[900064,"Сыр Тильзитер","сыр тильзитер",340,24.5,26,0],[900065,"Сывороточный протеин (порошок)","протеин сывороточный whey изолят",380,80,3.5,6],[900066,"Казеиновый протеин (порошок)","протеин казеин",365,80,2,5],[900067,"Рис бурый, сухой","рис бурый коричневый сухой",362,7.5,2.7,76.2],[900068,"Рис бурый, варёный","рис бурый коричневый вареный",112,2.3,0.8,23.5],[900069,"Рис басмати, сухой","рис басмати сухой",356,8,0.6,78],[900070,"Рис басмати, варёный","рис басмати вареный",121,3.5,0.4,25.2],[900071,"Пшено, сухая крупа","пшено пшенка крупа сухая",348,11.5,3.3,66.5],[900072,"Пшённая каша на воде","пшено пшенка каша вареная",119,3.5,1.1,23.7],[900073,"Перловая крупа, сухая","перловка крупа сухая",320,9.3,1.1,66.9],[900074,"Перловая каша на воде","перловка вареная",109,3.1,0.4,22.2],[900075,"Булгур, сухой","булгур крупа сухая",342,12.3,1.3,75.9],[900076,"Булгур, варёный","булгур вареный",83,3.1,0.2,18.6],[900077,"Кускус, сухой","кускус кус-кус сухой",376,12.8,0.6,77.4],[900078,"Кускус, варёный","кускус кус-кус вареный",112,3.8,0.2,23.2],[900079,"Киноа, сухая","киноа сухая",368,14.1,6.1,64.2],[900080,"Киноа, варёная","киноа вареная",120,4.4,1.9,21.3],[900081,"Манная крупа, сухая","манка крупа сухая",333,10.3,1,70.6],[900082,"Кукурузная крупа, сухая","кукурузная крупа полента сухая",337,8.3,1.2,75],[900083,"Макароны из твёрдых сортов, варёные","макароны паста спагетти вареные",131,4.8,0.8,26],[900084,"Лапша гречневая соба, сухая","лапша соба гречневая",336,14.4,0.7,74.8],[900085,"Хлеб пшеничный","хлеб белый пшеничный",266,8,3.2,49.4],[900086,"Хлеб цельнозерновой","хлеб цельнозерновой зерновой",247,12.5,3.4,41.3],[900087,"Хлеб Бородинский","хлеб бородинский ржаной",208,6.9,1.3,40.7],[900088,"Лаваш армянский тонкий","лаваш тонкий",236,7.9,1,47.6],[900089,"Хлебцы ржаные цельнозерновые","хлебцы ржаные",295,11,2.3,57],[900090,"Хлебцы рисовые","хлебцы рисовые",387,7.9,2.8,81.5],[900091,"Мука пшеничная высший сорт","мука пшеничная",364,10.3,1,76.3],[900092,"Сырники из творога, без сахара","сырники творожники",215,18,8.5,16.5],[900093,"Блины классические на молоке","блины блинчики",233,6.1,12.3,26],[900094,"Фасоль красная, сухая","фасоль красная сухая",337,22.5,1.1,61.3],[900095,"Фасоль белая, варёная","фасоль белая вареная",139,9.7,0.4,25.1],[900096,"Горох колотый, сухой","горох сухой",341,23.8,1.2,60.1],[900097,"Горох, варёный","горох пюре вареный",118,8.3,0.4,21.1],[900098,"Нут, сухой","нут сухой",378,20.5,6,63],[900099,"Маш, сухой","маш бобы мунг",347,23.9,1.2,62.6],[900100,"Тофу классический","тофу соевый сыр",76,8.1,4.8,1.9],[900101,"Бобы эдамаме, варёные","эдамаме соя бобы",121,11.9,5.2,8.9],[900102,"Перец болгарский сладкий, сырой","перец сладкий болгарский",27,1,0.3,6],[900103,"Кабачок, сырой","кабачок кабачки цукини",17,1.2,0.3,3.1],[900104,"Баклажан, сырой","баклажан баклажаны",25,1,0.2,5.9],[900105,"Лук репчатый, сырой","лук репчатый",40,1.1,0.1,9.3],[900106,"Лук зелёный, свежий","лук зеленый перо",32,1.8,0.2,7.3],[900107,"Чеснок, свежий","чеснок",149,6.4,0.5,33.1],[900108,"Цветная капуста, сырая","капуста цветная",25,1.9,0.3,5],[900109,"Цветная капуста, отварная","капуста цветная вареная",23,1.8,0.5,4.1],[900110,"Брюссельская капуста, сырая","капуста брюссельская",43,3.4,0.3,9],[900111,"Пекинская капуста, сырая","капуста пекинская",16,1.5,0.2,2.2],[900112,"Шпинат, свежий","шпинат зелень",23,2.9,0.4,3.6],[900113,"Салат Айсберг","салат айсберг листья",14,0.9,0.1,3],[900114,"Рукола, свежая","рукола руккола зелень",25,2.6,0.7,3.7],[900115,"Фасоль стручковая зелёная","фасоль стручковая спаржевая",31,1.8,0.2,7],[900116,"Кукуруза консервированная сладкая","кукуруза консервированная",86,2.9,1.2,18.7],[900117,"Горошек зелёный консервированный","горошек зеленый консервированный",55,4.1,0.3,9.8],[900118,"Тыква, сырая","тыква",26,1,0.1,6.5],[900119,"Батат (сладкий картофель), сырой","батат сладкий картофель",86,1.6,0.1,20.1],[900120,"Батат, запечённый","батат запеченный",90,2,0.2,20.7],[900121,"Редис, свежий","редис редиска",16,0.7,0.1,3.4],[900122,"Сельдерей, стебель","сельдерей стебель",14,0.7,0.2,3],[900123,"Спаржа зелёная, сырая","спаржа",20,2.2,0.1,3.9],[900124,"Капуста квашеная","капуста квашеная",19,0.9,0.1,4.3],[900125,"Огурцы маринованные","огурцы маринованные соленые",16,0.6,0.2,3],[900126,"Груша, свежая","груша",57,0.4,0.1,15.2],[900127,"Киви","киви",61,1.1,0.5,14.7],[900128,"Мандарин","мандарин мандарины",53,0.8,0.3,13.3],[900129,"Грейпфрут","грейпфрут",42,0.8,0.1,10.7],[900130,"Лимон","лимон",29,1.1,0.3,9.3],[900131,"Виноград","виноград",69,0.7,0.2,18.1],[900132,"Персик","персик персики",39,0.9,0.3,9.5],[900133,"Нектарин","нектарин",44,1.1,0.3,10.6],[900134,"Слива","слива сливы",46,0.7,0.3,11.4],[900135,"Абрикос","абрикос абрикосы",48,1.4,0.4,11.1],[900136,"Вишня, свежая","вишня ягоды",50,1,0.3,12.2],[900137,"Черешня","черешня ягоды",63,1.1,0.2,16],[900138,"Малина, свежая","малина ягоды",52,1.2,0.7,11.9],[900139,"Смородина чёрная","смородина черная ягоды",63,1.4,0.4,15.4],[900140,"Арбуз","арбуз",30,0.6,0.2,7.6],[900141,"Дыня","дыня",34,0.8,0.2,8.2],[900142,"Ананас, свежий","ананас",50,0.5,0.1,13.1],[900143,"Манго, свежий","манго",60,0.8,0.4,15],[900144,"Хурма","хурма",70,0.6,0.2,18.6],[900145,"Гранат (зёрна)","гранат зерна",83,1.7,1.2,18.7],[900146,"Изюм","изюм сухофрукты",299,3.1,0.5,79.2],[900147,"Курага","курага урюк абрикос сушеный",241,3.4,0.5,62.6],[900148,"Чернослив","чернослив слива сушеная",240,2.2,0.4,63.9],[900149,"Финики","финики сухофрукты",277,1.8,0.2,75],[900150,"Инжир сушёный","инжир сушеный",249,3.3,0.9,63.9],[900151,"Грецкий орех","орех грецкий орехи",654,15.2,65.2,13.7],[900152,"Кешью, жареный","орехи кешью",553,18.2,43.9,30.2],[900153,"Фундук","орехи фундук лесной",628,15,60.8,16.7],[900154,"Фисташки, жареные","фисташки орехи",562,20.2,45.3,27.2],[900155,"Арахис, жареный","арахис орехи",585,23.7,49.7,21.5],[900156,"Арахисовая паста без сахара","паста арахисовая урбеч",588,25,50,20],[900157,"Семена чиа","чиа семена",486,16.5,30.7,42.1],[900158,"Семена льна","лен льняное семя",534,18.3,42.2,28.9],[900159,"Тыквенные семечки","семечки тыквенные",559,30.2,49.1,10.7],[900160,"Кунжут, семена","кунжут семена",573,17.7,49.7,23.4],[900161,"Масло подсолнечное","масло подсолнечное растительное",884,0,100,0],[900162,"Масло кокосовое","масло кокосовое",862,0,100,0],[900163,"Масло льняное","масло льняное",884,0,100,0],[900164,"Майонез 67%","майонез соус",627,2.8,67,2.6],[900165,"Кетчуп томатный","кетчуп соус",101,1.7,0.3,25.2],[900166,"Соевый соус","соевый соус",53,8.1,0.1,4.9],[900167,"Горчица столовая","горчица соус",162,5.7,6.4,22],[900168,"Мёд натуральный","мед пчелиный",304,0.3,0,82.4],[900169,"Сахар белый","сахар песок",387,0,0,100],[900170,"Шоколад тёмный 70–85%","шоколад темный горький",598,7.8,42.6,45.9],[900171,"Шоколад молочный","шоколад молочный",535,7.7,29.7,59.4],[900172,"Какао-порошок без сахара","какао порошок",228,19.6,13.7,57.9],[900173,"Молоко овсяное","молоко овсяное растительное немолоко",46,1,1.5,6.7],[900174,"Молоко миндальное без сахара","молоко миндальное растительное",15,0.6,1.1,0.6],[900175,"Молоко соевое без сахара","молоко соевое растительное",33,3.3,1.8,1],[900176,"Сок апельсиновый","сок апельсиновый",45,0.7,0.2,10.4],[900177,"Сок яблочный","сок яблочный",46,0.1,0.1,11.3],[900178,"Кофе эспрессо / американо без сахара","кофе эспрессо американо черный",2,0.1,0,0],[900179,"Капучино на обычном молоке","кофе капучино латте",42,2.1,2,3.8],[900180,"Пиво светлое 4,5%","пиво светлое алкоголь",43,0.5,0,3.5],[900181,"Вино сухое (красное/белое)","вино сухое белое красное",72,0.1,0,2.6],[900182,"Протеиновый батончик (средний)","батончик протеиновый фитнес",340,33,11,22],[900183,"Гранола запечённая","гранола мюсли хлопья",430,9.5,14,64],[900184,"Овсяноблин (яйцо + овсянка)","овсяноблин блин овсяный",175,9.5,6.5,19.5],[900185,"Куриный бульон","бульон куриный суп",15,1.8,0.6,0.4],[900186,"Борщ с говядиной","борщ суп",58,3.2,2.5,5.5],[900187,"Хумус классический","хумус нут",166,7.9,9.6,14.3],[900188,"Пельмени с говядиной и свининой, варёные","пельмени вареные",248,10.5,11.2,26],[900189,"Ветчина из индейки","ветчина индейка нарезка",115,16.5,4,3],[900190,"Крабовые палочки","крабовые палочки сурими",88,6.5,1,13.5],[900191,"Морская капуста (ламинария)","морская капуста ламинария салат",25,0.9,0.2,4.5],[900192,"Оливки / маслины без косточки","оливки маслины",115,0.8,10.7,6.3],[900193,"Зефир классический","зефир сладости",326,0.8,0,79.8],[900194,"Пастила яблочная без сахара","пастила белевская",265,1,0,65],[900195,"Мармелад","мармелад жевательный",321,0.5,0.1,79.5],[900196,"Мороженое пломбир","мороженое пломбир",227,3.7,15,20.4],[900197,"Варенье / джем ягодный","варенье джем конфитюр",250,0.4,0.1,63],[900198,"Квас хлебный","квас напиток",27,0.2,0,5.2],[900199,"Энергетик без сахара / кола зеро","кола зеро энергетик без сахара",1,0,0,0],[900200,"Вода минеральная / питьевая","вода",0,0,0,0]];
function pxNNormal(q){return String(q).toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim();}
function pxNFoodQuery(q){return pxNNormal(q).split(' ').map(t=>/^(сыр[ауеы]|сыром|сыров|сырам|сырами|сырах)$/.test(t)?'сыр':t).join(' ');}
function pxNFoodTerm(t,p){return p===t||(t!=='сыр'&&t.length>=2&&p.startsWith(t));}
function pxNLocalFood(q){
  if(/^\d{8,14}$/.test(q))return [];
  const query=pxNFoodQuery(q);
  if(query.length<2)return [];
  const tokens=query.split(' ');
  return pxNCommons.map(([fdcId,name,aliases,kcal,protein,fat,carbs])=>{
    const clean=pxNNormal(name),parts=pxNNormal(name+' '+aliases).split(' ');
    const match=tokens.every(t=>parts.some(p=>pxNFoodTerm(t,p)));
    const score=!match?0:clean===query?3:clean.startsWith(query)?2:1;
    return {score,food:{fdcId,name,unit:'g',source:'catalog',kcal,protein,fat,carbs}};
  }).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,12).map(x=>x.food);
}
function pxNLocalMatches(q){
  const commons=pxNLocalFood(q),normal=pxNFoodQuery(q),words=normal.split(' ');
  const recent=pxNState.recent.filter(x=>{
    const name=pxNFoodQuery(x.name),parts=name.split(' ');
    return x.code===q||Boolean(normal&&(words.includes('сыр')?words.every(t=>parts.some(p=>pxNFoodTerm(t,p))):name.includes(normal)));
  });
  return [...commons,...recent.filter(x=>!commons.some(y=>pxNNormal(y.name)===pxNNormal(x.name)))];
}
function pxNQueryChanged(){
  pxNClearSearch();
  if(!pxNState||pxNEditId||$('pxNAddForm').hidden)return;
  const q=$('pxNQuery').value.trim(),state=$('pxNSearchStatus');
  if(!q){pxNResults(pxNState.recent.slice().reverse().slice(0,8));state.textContent=pxNState.recent.length?'Недавние продукты':'';return;}
  if(/^\d+$/.test(q)&&![8,12,13,14].includes(q.length)){state.textContent='Введите штрихкод целиком';return;}
  if(q.length<2){state.textContent='Введите минимум 2 символа';return;}
  const local=pxNLocalMatches(q);
  if(local.length||pxNOnlineCache.has(q.toLowerCase())){pxNSearch(false,false,local);return;}
  pxNSearch(false,true,local);
  pxNQueryTimer=setTimeout(()=>{if($('pxNQuery').value.trim()===q&&!$('pxNAddForm').hidden)pxNSearch();},500);
}
let pxNExternal=null;
async function pxNFetchOnline(id,key,q,isCurrent){
  while(pxNExternal&&(pxNExternal.id!==id||pxNExternal.key!==key)){
    try{await pxNExternal.promise;}catch(e){}
    if(!isCurrent())return null;
  }
  if(!isCurrent())return null;
  if(pxNExternal)return pxNExternal.promise;
  const job={id,key,promise:null};
  job.promise=rpc('nutritionSearch',password,q).finally(()=>{if(pxNExternal===job)pxNExternal=null;});
  pxNExternal=job;
  return job.promise;
}
async function pxNSearch(online=false,localOnly=false,known=null){
  clearTimeout(pxNQueryTimer);pxNQueryTimer=null;
  if(!pxNCanEdit()||!pxNState||pxNBusy||pxNEditId)return;
  const q=$('pxNQuery').value.trim(),state=$('pxNSearchStatus'),extra=$('pxNOnline'),seq=++pxNSearchSequence,id=clientId;
  extra.hidden=true;
  if(q.length<2){pxNResults([]);state.textContent='Введите минимум 2 символа';return;}
  if(/^\d+$/.test(q)&&![8,12,13,14].includes(q.length)){pxNResults([]);state.textContent='Введите штрихкод целиком';return;}
  const local=known??pxNLocalMatches(q),key=q.toLowerCase(),cached=pxNOnlineCache.get(key);
  const results=found=>{const all=[...local,...found.filter(x=>!local.some(y=>y.code&&y.code===x.code))];pxNResults(all.slice(0,20));state.textContent=all.length?'Показано: '+Math.min(all.length,20):'Продукт не найден. Добавьте вручную.';};
  if((online||!local.length)&&cached?.until>Date.now()){results(cached.items);return;}
  if(cached?.until<=Date.now())pxNOnlineCache.delete(key);
  pxNResults(local.slice(0,20));
  if(!online&&local.length){state.textContent='Найдено в справочнике и недавних: '+local.length;extra.hidden=false;return;}
  const current=()=>seq===pxNSearchSequence&&id===clientId&&!pxNBusy&&!pxNEditId&&!$('pxNAddForm').hidden&&$('pxNQuery').value.trim()===q;
  if(localOnly){state.textContent='Ищу продукты…';return;}
  state.textContent='Поиск в Open Food Facts…';
  try{
    const found=await pxNFetchOnline(id,key,q,current);
    if(found===null)return;
    if(id===clientId){if(pxNOnlineCache.size>=24)pxNOnlineCache.delete(pxNOnlineCache.keys().next().value);pxNOnlineCache.set(key,{items:found,until:Date.now()+120000});}
    if(current())results(found);
  }catch(e){
    if(!current())return;
    state.textContent=local.length?'Внешняя база не ответила. Справочник доступен.':/script\.external_request|UrlFetchApp\.fetch|authorization is required/i.test(String(e.message||e))?'Поиск пока не подключён: требуется разрешение владельца ProtocolX. Можно добавить продукт вручную.':'Внешняя база временно недоступна. Можно добавить продукт вручную.';
    extra.hidden=false;
  }
}
function pxNWithDay(state,day,remember=null){
  const goal=day.closed?day.goalSnapshot:state.goal;
  const week=state.week.map(d=>d.date===day.date?{...d,closed:day.closed,goal,count:day.entries.length,total:pxNTotal(day.entries)}:d);
  const recent=remember?[...state.recent.filter(f=>!Object.keys(remember).every(k=>remember[k]===f[k])||Object.keys(f).length!==Object.keys(remember).length),remember].slice(-60):state.recent;
  return {...state,day,goal,week,recent};
}
async function pxNMutate(action,payload){
  if(!pxNState||pxNBusy||pxNLoading)return;
  const before=pxNState,id=clientId,date=before.day.date,revision=before.day.revision,seq=pxNSequence;
  const foodAction=['add','edit','remove'].includes(action),inForm=action==='add'||action==='edit',signature=JSON.stringify({id,date,action,payload,revision});
  if(!pxNRetry||pxNRetry.signature!==signature)pxNRetry={signature,requestId:crypto.randomUUID()};
  const requestId=pxNRetry.requestId,current=()=>clientId===id&&seq===pxNSequence,label=action==='remove'?'Удаление':'Сохранение';
  pxNBusy=true;
  if(action==='remove'){pxNState=pxNWithDay(before,{...before.day,entries:before.day.entries.filter(e=>e.id!==payload.id)});pxNRender();}
  pxNLock();$('pxNStatus').textContent=label+'…';
  if(inForm){$('pxNFormError').textContent='';$('pxNFormProgress').textContent=label+'…';}
  const slow=setTimeout(()=>{if(!current())return;const msg=label+' ещё не подтверждено Google. Остальные разделы доступны.';$(inForm?'pxNFormProgress':'pxNStatus').textContent=msg;},3000);
  try{
    const x=await rpc('nutritionSave',password,date,action,payload,revision,requestId,foodAction);
    if(!current())return;
    const saved=inForm?x.day.entries.find(e=>e.id===(action==='add'?requestId:payload.id))?.food:null;
    pxNState=Array.isArray(x.week)?x:pxNWithDay(before,x.day,saved);
    pxNRetry=null;pxNRender();
    if(inForm||action==='remove'&&pxNEditId===payload.id)pxNHideForm();
    $('pxNStatus').textContent=action==='remove'?'Удалено ✓':'Сохранено ✓';
  }catch(e){
    if(!current())return;
    if(action==='remove'){pxNState=before;pxNRender();}
    $(inForm?'pxNFormError':'pxNStatus').textContent=(action==='remove'?'Удаление не подтверждено: ':'Не удалось сохранить: ')+(e.message||e);
    if(inForm)$('pxNStatus').textContent='';
  }finally{clearTimeout(slow);if(current()){$('pxNFormProgress').textContent='';pxNBusy=false;pxNLock();}}
}
function pxNAdd(){try{if(!pxNCanEdit())return;const food=pxNFoodFromForm(),quantity=pxNQuantity();if([food.kcal,food.protein,food.fat,food.carbs].some(x=>x<0))throw Error('Проверьте КБЖУ');return pxNMutate(pxNEditId?'edit':'add',{...(pxNEditId?{id:pxNEditId}:{}),meal:$('pxNMeal').value,food,...quantity});}catch(e){$('pxNFormError').textContent=e.message;}}
function pxNSaveGoal(){if(!pxNCanCoach())return;try{const payload={kcal:pxNInput('pxNGoalKcal'),protein:pxNInput('pxNGoalProtein'),fat:pxNInput('pxNGoalFat'),carbs:pxNInput('pxNGoalCarbs'),tolerance:pxNInput('pxNGoalTolerance')};if(Object.values(payload).some(x=>x<0)||payload.tolerance>30||[payload.kcal,payload.protein,payload.fat,payload.carbs].some(x=>x<=0))throw Error('Укажите положительные нормы и допуск от 0 до 30%');const implied=4*payload.protein+9*payload.fat+4*payload.carbs;if(Math.abs(implied-payload.kcal)/payload.kcal>.1&&!confirm('Калории заметно отличаются от расчёта 4/9/4 по БЖУ. Сохранить введённую норму?'))return;pxNMutate('goal',payload);}catch(e){$('pxNStatus').textContent=e.message;}}
function pxNSaveComment(){if(pxNCanCoach())pxNMutate('comment',{text:$('pxNCommentInput').value});}
function pxNReopenDay(){if(!pxNCanEdit()||!pxNState?.day.closed)return;if(confirm('Открыть дневник для исправления?'))pxNMutate('reopen',{});}

function applyWorkspaceRole(){let admin=me&&me.role==='admin',staff=me&&['admin','trainer'].includes(me.role);document.body.classList.toggle('px-desktop',!!staff&&!athletePreview&&!selfAthleteMode);let athlete=isAthleteWorkspace();document.body.classList.toggle('px-athlete-preview',!!athletePreview);updateAthletePreview();document.body.classList.toggle('px-athlete',!!athlete);$('pxAthleteBrand').hidden=!athlete;$('pxAthleteNav').hidden=!athlete;$('pxAdminStats').hidden=!admin;$('pxAdminSearch').hidden=!staff;$('navUsers').textContent=admin?'Пользователи':'Клиенты';$('navCoach').textContent='Программа';$('usersView').querySelector('h2').textContent=admin?'Пользователи':'Мои клиенты';$('usersView').querySelector('p').textContent=admin?'Управляйте тренерами, клиентами и программами.':'Создавайте клиентов, составляйте программы и отслеживайте прогресс.';}
function renderAdminStats(){if(!me||me.role!=='admin')return;let el=$('pxAdminStats');el.replaceChildren();let trainers=users.filter(u=>u.role==='trainer'&&u.active).length;let clients=users.filter(u=>u.role==='client'&&u.active).length;let archived=users.filter(u=>!u.active).length;for(let [label,value] of [['Активные тренеры',trainers],['Активные клиенты',clients],['В архиве',archived]]){let card=node('div','');card.className='metric';card.append(node('small',label),node('b',String(value)));el.append(card);}}
function filterAdminUsers(){if(!me||me.role==='client')return;let q=$('pxUserSearch').value.trim().toLocaleLowerCase('ru');for(let group of $('userList').querySelectorAll('.px-owner-group')){let header=group.querySelector('.px-owner-title');let matchOwner=header&&header.textContent.toLocaleLowerCase('ru').includes(q);let visible=0;for(let card of group.querySelectorAll('.px-client-card')){let title=card.querySelector('h3');let match=!q||matchOwner||title&&title.textContent.toLocaleLowerCase('ru').includes(q);card.hidden=!match;if(match)visible++;}group.hidden=!!q&&!matchOwner&&!visible;if(q&&!group.hidden){group.open=true;for(let archive of group.querySelectorAll('.px-archive-group')){let hasMatch=Array.from(archive.querySelectorAll('.px-client-card')).some(c=>!c.hidden);archive.hidden=!hasMatch;if(hasMatch)archive.open=true;}}else for(let archive of group.querySelectorAll('.px-archive-group'))archive.hidden=false;}}
const pxCollapsedGroups=new Set();
function renderUsers(){if(!me||me.role==='client')return;let list=$('userList');list.replaceChildren();const selfAthlete=users.find(u=>u.role==='client'&&u.active&&u.id===(me.id+'-athlete'));if(selfAthlete){const switcher=node('div','');switcher.className='exercise';const row=node('div','');row.className='px-user-actions';row.append(btn('Мой кабинет атлета',()=>openClient(selfAthlete.id,'athlete').catch(e=>alert(e.message||e)),'primary compact'),btn('Моя программа (редактор)',()=>openClient(selfAthlete.id,'coach').catch(e=>alert(e.message||e)),'compact'));switcher.append(node('strong','Режим работы: Тренер / Атлет'),node('p','Вы авторизованы как тренер. Ведите клиентов ниже или переключитесь в свой личный кабинет атлета и программу.'),row);list.append(switcher);}if(trainerPreview&&me.role==='admin'){const t=users.find(u=>u.id===trainerPreview&&u.active&&u.role==='trainer');if(!t)trainerPreview='';else{const banner=node('div','');banner.className='exercise';banner.append(node('strong','Просмотр клиентов тренера: '+t.name),node('p','Вы остаётесь администратором. Это не авторизация от имени тренера.'),btn('Вернуться ко всем пользователям',()=>{trainerPreview='';renderUsers()}));list.append(banner);}}let trainers=users.filter(u=>['admin','trainer'].includes(u.role)&&u.active);
const owners=users.filter(u=>['admin','trainer'].includes(u.role));if(!owners.some(u=>u.id===me.id))owners.unshift(me);
const clientsAll=users.filter(u=>u.role==='client');
function controls(u,card){let actions=node('div','');actions.className='px-user-actions';const go=v=>openClient(u.id,v).catch(e=>alert(e.message||e));if(u.role==='client'&&u.active){const shortcuts=node('div','');shortcuts.className='px-client-shortcuts px-client-shortcuts-v2';shortcuts.append(btn('Кабинет атлета',()=>go('athlete'),'primary compact'),btn('Программа',()=>go('coach'),'compact'),btn('Питание',()=>go('nutrition'),'compact'));card.append(shortcuts);}if(u.role==='trainer'&&u.active&&me.role==='admin')actions.append(btn('Войти в кабинет тренера',()=>previewTrainer(u.id),'primary compact'));if(u.role==='client'&&u.active){actions.append(btn('Дневник',()=>go('training')),btn('Аналитика',()=>go('analytics')),btn('Замеры и цели',()=>go('measurements')));}if(u.role!=='admin'&&u.id!==me.id){actions.append(btn('Telegram @ник',()=>{const cur=u.telegramUsername?'@'+u.telegramUsername:'';const next=prompt('Ник в Telegram для авто-входа (пусто — отвязать):',cur);if(next!==null)userAction(u.id,'tg',next);}),btn('Новая ссылка',()=>{if(confirm('Старая ссылка перестанет работать. Продолжить?'))userAction(u.id,'rotate')}),btn(u.active?'Архивировать':'Восстановить',()=>{if(confirm('Изменить доступ? История останется.'))userAction(u.id,'active',!u.active)}));actions.append(btn('Удалить',()=>confirmDeleteUser(u),'compact px-user-delete'));}if(actions.childElementCount){const more=node('details','');more.className='px-client-more';more.append(node('summary','Управление, аналитика и настройки'),actions);card.append(more);}if(me.role==='admin'&&u.role==='client'){let row=node('div','');row.className='px-user-actions';let s=document.createElement('select');s.setAttribute('aria-label','Назначить тренера');if(!trainers.some(t=>t.id===u.trainer)){let o=node('option','Текущий тренер недоступен');o.value=u.trainer;o.disabled=true;s.append(o);}for(let t of trainers){let o=node('option',t.name);o.value=t.id;s.append(o)}s.value=u.trainer;row.append(s,btn('Назначить тренера',()=>{if(s.value!==u.trainer&&confirm('Передать клиента выбранному тренеру?'))userAction(u.id,'assign',s.value)}));card.append(row);}inlineIssuedLink(u,card);}
function clientCard(u){let card=node('div','');card.className='px-client-card'+(u.active?'':' px-user-archived');let title=node('h3',u.name);card.append(title,node('small',(u.active?'Активный клиент':'Архивный клиент')+(u.telegramUsername?' · @'+u.telegramUsername:'')));controls(u,card);return card;}
function group(owner,members){let key=owner?owner.id:'__unassigned__';let box=node('details','');box.className='px-owner-group';box.open=!pxCollapsedGroups.has(key);box.addEventListener('toggle',()=>{if(box.open)pxCollapsedGroups.delete(key);else pxCollapsedGroups.add(key)});let head=node('summary','');let label=node('span',owner?(owner.id===me.id?'Мои клиенты · '+owner.name:owner.name):'Без доступного тренера');label.className='px-owner-title';let meta=node('small', (owner?(owner.role==='admin'?'Администратор':'Тренер')+(owner.active?'':' · Архив')+' · ':'')+members.filter(u=>u.active).length+' активных / '+members.length+' всего');head.append(label,meta);box.append(head);let body=node('div','');body.className='px-owner-body';if(owner&&owner.id!==me.id)controls(owner,body);let active=members.filter(u=>u.active),archived=members.filter(u=>!u.active);if(!members.length)body.append(node('p','Нет клиентов'));for(let u of active)body.append(clientCard(u));if(archived.length){let a=node('details','');a.className='px-archive-group';a.append(node('summary','Архив · '+archived.length));for(let u of archived)a.append(clientCard(u));body.append(a);}box.append(body);list.append(box);}
owners.sort((a,b)=>Number(b.id===me.id)-Number(a.id===me.id)||Number(b.active)-Number(a.active)||a.name.localeCompare(b.name,'ru'));for(let owner of owners.filter(t=>!trainerPreview||t.id===trainerPreview))group(owner,clientsAll.filter(u=>u.trainer===owner.id));let orphan=clientsAll.filter(u=>!owners.some(t=>t.id===u.trainer));if(orphan.length&&!trainerPreview)group(null,orphan);
let s=$('newTrainer');s.replaceChildren();for(let t of trainers){let o=node('option',t.name);o.value=t.id;s.append(o)}$('newRole').hidden=me.role!=='admin';$('newTrainer').hidden=me.role!=='admin';let clients=users.filter(u=>u.role==='client'&&u.active);for(let id of ['copyFrom','copyTo']){let el=$(id);el.replaceChildren();for(let c of clients){let o=node('option',c.name);o.value=c.id;el.append(o)}}if(clients.length>1)$('copyTo').selectedIndex=1;renderAdminStats();filterAdminUsers();}
async function createUser(){if(operations||switching)return;let tg=$('newTg').value.trim(),role=me.role==='admin'?$('newRole').value:'client';if(!tg)return alert('Введите Telegram @ник');const st=$('newUserStatus');try{if(st)st.textContent='Создание…';let r=await rpc('create',password,'',role,$('newTrainer').value,tg);users=r.users;$('newTg').value='';trainerPreview='';$('pxUserSearch').value='';const created=users.find(u=>u.id===r.id)||{telegramUsername:tg.replace(/^@/,'')};if(created?.id)pxCollapsedGroups.delete(created.role==='client'?created.trainer:created.id);renderUsers();const tgUrl='https://t.me/ProtocolXTrainingBot?startapp='+r.token;pxShareTelegramInvite(created,tgUrl);if(st){st.replaceChildren(node('p','Аккаунт @'+tg.replace(/^@/,'')+' создан ✓ Ссылка скопирована.'),btn('Открыть отправку в Telegram',()=>pxShareTelegramInvite(created,tgUrl),'primary compact'));}}catch(e){if(st)st.textContent='';alert(e.message||e)}}
async function copyProgram(){let from=$('copyFrom').value,to=$('copyTo').value;if(!from||!to||from===to)return alert('Выбери двух разных клиентов');if(busy||switching||operations||Object.keys(pending).length)return alert('Сначала сохрани изменения');if(!confirm('Заменить будущую программу клиента? Старые дни архивируются, история сохранится.'))return;try{await rpc('copy',password,from,to);alert('Программа скопирована');if(clientId===to){draft=null;await refreshCloud();}}catch(e){alert(e.message||e)}}

pxRestoreRestState();connect();
