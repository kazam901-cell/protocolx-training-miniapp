// Isolated read-only handler. Not connected to doPost. Trusted dependencies only.
function pxHandleTrainerRoster(body,deps,now) {
  const deny={ok:false};
  try {
    if(!deps || deps.enabled!==true || !pxValidTime(now) || typeof body!=='string' || body.length>32768)return deny;
    const req=JSON.parse(body), p=req && req.payload;
    if(!req || req.action!=='trainer_roster' || !p || typeof p!=='object' || Array.isArray(p))return deny;
    if(Object.keys(p).sort().join(',')!=='sequence,token')return deny;
    const auth=pxAuthorizeSession(p.token,p.sequence,deps.store,deps.digest,deps.lookupUser,now);
    if(!auth.ok || auth.actor.role!=='trainer')return deny;
    if(!pxRateLimit(auth.actor.id,deps.store,now).ok)return deny;
    return pxTrainerRoster(auth.actor,deps.repository,deps.lookupUser);
  } catch (_) {return deny;}
}
