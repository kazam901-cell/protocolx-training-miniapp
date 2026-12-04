// Staging-only session API. Script Properties + script-wide lock; no client DB writes.
function pxPropertyStore(props, lock) {
  return {transact(key, fn) {
    if (!/^(session:[a-f0-9]{64}|rate:[1-9]\d{0,15})$/.test(key)) throw Error('Invalid key');
    if (!lock.tryLock(5000)) throw Error('Busy');
    try {
      const name='PX_SECURITY_'+key, raw=props.getProperty(name);
      const current=raw===null ? null : JSON.parse(raw);
      if (raw!==null && (!current || typeof current!=='object' || Array.isArray(current))) throw Error('Invalid record');
      const next=fn(current);
      if (next.record===null) { if(raw!==null) props.deleteProperty(name); }
      else if(next.record!==current) props.setProperty(name,JSON.stringify(next.record));
      return next.result;
    } finally { lock.releaseLock(); }
  }};
}
function pxHex(bytes) { return bytes.map(b=>(b&255).toString(16).padStart(2,'0')).join(''); }
function pxDigest(value) { return pxHex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,Utilities.newBlob(value).getBytes())); }
// HMAC PRF, independent 256-bit secret provisioned from a CSPRNG outside GAS.
// Same authenticated Telegram hash yields the same token; atomic creation rejects replay.
function pxExchangeToken(hash, secret) {
  if (!pxValidToken(hash) || !pxValidToken(secret)) throw Error('Invalid configuration');
  return pxHex(Utilities.computeHmacSha256Signature(Utilities.newBlob('ProtocolX/session/v1:'+hash).getBytes(),Utilities.newBlob(secret).getBytes()));
}
function pxSignedHash(raw) {
  for(const pair of raw.split('&')) {
    const i=pair.indexOf('=');
    if(decodeURIComponent(pair.slice(0,i).replace(/\+/g,' '))==='hash') return decodeURIComponent(pair.slice(i+1).replace(/\+/g,' '));
  }
  return '';
}
function pxHandleSessionRequest(body, config, store, lookup, now) {
  const deny=()=>({ok:false});
  try {
    if(typeof body!=='string' || body.length>32768 || !pxValidTime(now) || !config || !pxValidToken(config.sessionSecret)) return deny();
    const req=JSON.parse(body), p=req && req.payload;
    if(!p || typeof p!=='object' || Array.isArray(p)) return deny();
    if(req.action==='authenticate') {
      const auth=authenticateTelegramUser(p.initData,config.botToken,lookup,now);
      if(!auth.ok || !pxRateLimit(auth.user.telegram_id,store,now).ok) return deny();
      const token=pxExchangeToken(pxSignedHash(p.initData),config.sessionSecret);
      const session=pxCreateSession(auth.user,store,pxDigest,()=>token,now);
      return session.ok ? {ok:true,user:auth.user,session:{token:session.token,expires:session.expires}} : deny();
    }
    if(!['session_status','logout'].includes(req.action)) return deny();
    const auth=pxAuthorizeSession(p.token,p.sequence,store,pxDigest,lookup,now);
    if(!auth.ok) return deny();
    if(req.action==='logout') return pxRevokeSession(p.token,store,pxDigest);
    if(!pxRateLimit(auth.actor.id,store,now).ok) return deny();
    return {ok:true,actor:auth.actor};
  } catch (_) { return deny(); }
}
// Retain revoked sessions until expiry: deleting early would permit initData replay.
function pxCleanSecurityRecords(props,lock,now) {
  if(!pxValidTime(now) || !lock.tryLock(5000)) return 0;
  try {
    const all=props.getProperties(); let removed=0;
    for(const key of Object.keys(all)) {
      if(removed>=100) break;
      if(!/^PX_SECURITY_(session:[a-f0-9]{64}|rate:[1-9]\d{0,15})$/.test(key)) continue;
      let r; try {r=JSON.parse(all[key]);} catch (_) {continue;}
      if(!r) continue;
      const expired=key.startsWith('PX_SECURITY_session:') ? Number.isSafeInteger(r.expires)&&now>=r.expires : Number.isSafeInteger(r.window)&&r.window<Math.floor(now/60);
      if(expired){props.deleteProperty(key);removed++;}
    }
    return removed;
  } finally {lock.releaseLock();}
}
