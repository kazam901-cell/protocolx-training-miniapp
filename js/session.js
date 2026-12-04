// In-memory only. Never persist bearer tokens or initData to browser storage.
export function createSessionClient(request, now=()=>Math.floor(Date.now()/1000), onInvalid=()=>{}) {
  let session=null, generation=0, queue=Promise.resolve();
  function clear(){generation++;session=null;}
  function invalidate(){clear();onInvalid();}
  async function login(initData){
    clear();
    const g=generation;
    const r=await request('authenticate',{initData});
    if(g!==generation)return {ok:false};
    const s=r?.session,u=r?.user;
    if(r?.ok!==true || !s || !/^[a-f0-9]{64}$/.test(s.token||'') ||
       typeof s.token!=='string' || !Number.isSafeInteger(s.expires) || s.expires<=now() ||
       !u || typeof u.telegram_id!=='string' || !/^[1-9]\d*$/.test(u.telegram_id) ||
       !['trainer','athlete'].includes(u.role) || u.status!=='active')return {ok:false};
    session={token:s.token,expires:s.expires,sequence:0,id:u.telegram_id,role:u.role};
    return {ok:true,user:u};
  }
  function send(action){
    if(!['session_status','logout'].includes(action))return Promise.reject(Error('Unsupported session action'));
    const g=generation;
    const work=async()=>{
      if(g!==generation)return {ok:false};
      if(!session || session.expires<=now()){invalidate();return {ok:false};}
      const s=session;
      try{
        const r=await request(action,{token:s.token,sequence:++s.sequence});
        if(g!==generation)return {ok:false};
        if(action==='logout'){invalidate();return {ok:r?.ok===true};}
        if(r?.ok!==true || r.actor?.id!==s.id || r.actor?.role!==s.role){invalidate();return {ok:false};}
        return {ok:true};
      }catch(e){if(g===generation)invalidate();throw e;}
    };
    const result=queue.then(work);queue=result.catch(()=>{});return result;
  }
  return Object.freeze({login,clear,check:()=>send('session_status'),logout:()=>send('logout'),
    isActive:()=>!!session&&session.expires>now()});
}
