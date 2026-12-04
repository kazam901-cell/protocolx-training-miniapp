// Pure server-side policy. Store must implement atomic transact(key, callback).
// Callback receives current record or null and returns {record, result}.
// Production adapter must commit before returning result; exceptions deny access.
const PX_SESSION_TTL = 8 * 60 * 60;
const PX_RATE_WINDOW = 60;
const PX_RATE_LIMIT = 60;
function pxValidId(id) { return typeof id === 'string' && /^[1-9]\d{0,15}$/.test(id); }
function pxValidToken(token) { return typeof token === 'string' && /^[a-f0-9]{64}$/.test(token); }
function pxValidTime(now) { return Number.isSafeInteger(now) && now > 0 && now < Number.MAX_SAFE_INTEGER-PX_SESSION_TTL; }
function pxActiveUser(user,id) { return !!user && user.telegram_id === id && user.status === 'active' && ['trainer','athlete'].includes(user.role); }

// digest and randomToken are trusted server dependencies. Only hashes are persisted.
function pxCreateSession(user, store, digest, randomToken, now) {
  if (!user || !pxValidId(user.telegram_id) || !pxActiveUser(user,user.telegram_id) || !pxValidTime(now)) return {ok:false};
  try {
    const token = randomToken();
    if (!pxValidToken(token)) return {ok:false};
    const hash = digest(token);
    if (!pxValidToken(hash)) return {ok:false};
    return store.transact('session:'+hash, current => current ?
      {record:current,result:{ok:false}} :
      {record:{id:user.telegram_id,role:user.role,expires:now+PX_SESSION_TTL,lastSequence:0,revoked:false},
       result:{ok:true,token,expires:now+PX_SESSION_TTL}});
  } catch (_) { return {ok:false}; }
}

// Consume an authenticated request sequence before dispatch; retry must use a new
// sequence. This is anti-replay, not exactly-once business mutation semantics.
function pxAuthorizeSession(token, sequence, store, digest, lookupUser, now) {
  if (!pxValidToken(token) || !Number.isSafeInteger(sequence) || sequence < 1 || !pxValidTime(now)) return {ok:false};
  try {
    const hash = digest(token);
    if (!pxValidToken(hash)) return {ok:false};
    return store.transact('session:'+hash, record => {
      const deny = {record,result:{ok:false}};
      if (!record || record.revoked !== false || !pxValidId(record.id) ||
          !Number.isSafeInteger(record.expires) || now >= record.expires ||
          !Number.isSafeInteger(record.lastSequence) || sequence <= record.lastSequence) return deny;
      const user = lookupUser(record.id);
      if (!pxActiveUser(user,record.id) || user.role !== record.role) return deny;
      return {record:{...record,lastSequence:sequence},result:{ok:true,actor:{id:record.id,role:record.role}}};
    });
  } catch (_) { return {ok:false}; }
}
function pxRevokeSession(token,store,digest) {
  if (!pxValidToken(token)) return {ok:false};
  try {
    const hash=digest(token);
    if (!pxValidToken(hash)) return {ok:false};
    return store.transact('session:'+hash, record=>({record:record?{...record,revoked:true}:null,result:{ok:true}}));
  } catch (_) { return {ok:false}; }
}

// Atomic fixed-window limiter keyed by verified Telegram ID, not user input or IP.
function pxRateLimit(id,store,now) {
  if (!pxValidId(id) || !pxValidTime(now)) return {ok:false};
  try {
    return store.transact('rate:'+id, record=>{
      const window=Math.floor(now/PX_RATE_WINDOW);
      if (record && (!Number.isSafeInteger(record.window) || record.window>window ||
          !Number.isSafeInteger(record.count) || record.count<0)) return {record,result:{ok:false}};
      const count=record && record.window===window ? record.count : 0;
      if (count>=PX_RATE_LIMIT) return {record,result:{ok:false}};
      return {record:{window,count:count+1},result:{ok:true}};
    });
  } catch (_) { return {ok:false}; }
}

// Narrow read policy only. The caller must load relationship and resource
// ownership from trusted storage. No write permission is granted here.
function pxCanReadAthlete(actor,athleteId,lookupRelationship) {
  if (!actor || !pxValidId(actor.id) || !pxValidId(athleteId)) return false;
  if (actor.role==='athlete') return actor.id===athleteId;
  if (actor.role!=='trainer' || typeof lookupRelationship!=='function') return false;
  try {
    const link=lookupRelationship(actor.id,athleteId);
    return !!link && link.trainerId===actor.id && link.athleteId===athleteId && link.status==='active';
  } catch (_) { return false; }
}
