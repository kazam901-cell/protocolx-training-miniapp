// Draft, read-only domain repository. Not wired to doPost or any live database.
// book and lookupUser must be trusted server dependencies; never client arguments.
// A scan bound is an operational safeguard, not a limit on trainer clients.
function pxDomainRows(book, name, required, maxRows) {
  const sheet = book.getSheetByName(name);
  if (!sheet) throw Error('Missing domain sheet');
  const n = sheet.getLastRow(), w = sheet.getLastColumn();
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(w) || n < 1 || n > maxRows+1 || w < required.length || w > 64) throw Error('Invalid domain dimensions');
  const values = sheet.getRange(1,1,n,w).getValues();
  if (!Array.isArray(values) || values.length !== n || values.some(row=>!Array.isArray(row)||row.length!==w)) throw Error('Invalid snapshot');
  const header = values[0], indices = required.map(k=>{
    const i=header.indexOf(k);
    if(i<0 || i!==header.lastIndexOf(k)) throw Error('Invalid domain header');
    return i;
  });
  return values.slice(1).filter(row=>row.some(v=>v!=='' && v!==null)).map(row=>Object.fromEntries(required.map((k,i)=>[k,row[indices[i]]])));
}
function pxDomainId(value) {
  const id=typeof value==='number' && Number.isSafeInteger(value) ? String(value) : value;
  if (!pxValidId(id) || !Number.isSafeInteger(Number(id))) throw Error('Invalid domain ID');
  return id;
}
function pxDomainStatus(value) {
  if(typeof value!=='string' || !/^[a-z][a-z0-9_]{0,31}$/.test(value)) throw Error('Invalid domain status');
  return value;
}
function pxCreateDomainRepository(book, lookupUser, maxRows=10000) {
  if(!Number.isSafeInteger(maxRows)||maxRows<1||maxRows>100000||typeof lookupUser!=='function') throw Error('Invalid repository configuration');
  function active(id,role) {
    const u=lookupUser(id);
    return pxActiveUser(u,id) && u.role===role;
  }
  function relationships() {
    const seen=new Set();
    return pxDomainRows(book,'RELATIONSHIPS',['trainer_id','athlete_id','status'],maxRows).map(row=>{
      const trainerId=pxDomainId(row.trainer_id), athleteId=pxDomainId(row.athlete_id), status=pxDomainStatus(row.status);
      const key=trainerId+':'+athleteId;
      if(trainerId===athleteId||seen.has(key))throw Error('Ambiguous relationship');
      seen.add(key);
      return {trainerId,athleteId,status};
    });
  }
  function findRelationship(trainerId,athleteId) {
    try {
      if(!pxValidId(trainerId)||!pxValidId(athleteId))return null;
      const link=relationships().find(r=>r.trainerId===trainerId&&r.athleteId===athleteId);
      return link && link.status==='active' && active(trainerId,'trainer') && active(athleteId,'athlete') ? link : null;
    } catch (_) {return null;}
  }
  function listAthleteIds(actor) {
    try {
      if(!actor||!pxValidId(actor.id)||actor.role!=='trainer'||!active(actor.id,'trainer'))return {ok:false};
      const ids=relationships().filter(r=>r.trainerId===actor.id&&r.status==='active').map(r=>r.athleteId);
      if(ids.some(id=>!active(id,'athlete')))return {ok:false};
      return {ok:true,athleteIds:ids};
    } catch (_) {return {ok:false};}
  }
  function auditRelationships() {
    try {
      const rows=relationships();
      let invalid=0;
      for(const row of rows)if(row.status==='active'&&(!active(row.trainerId,'trainer')||!active(row.athleteId,'athlete')))invalid++;
      return {ok:invalid===0,records:rows.length,invalidActiveReferences:invalid};
    } catch (_) {return {ok:false};}
  }
  // Internal proof lookup only: no invitation creation, acceptance or consumption.
  function findInvitation(hash) {
    if(!pxValidToken(hash))return null;
    try {
      const seen=new Set();
      const rows=pxDomainRows(book,'INVITATIONS',['token_hash','trainer_id','expires_at','status'],maxRows).map(row=>{
        if(!pxValidToken(row.token_hash)||seen.has(row.token_hash)||!pxValidTime(row.expires_at))throw Error('Invalid invitation');
        seen.add(row.token_hash);
        return {tokenHash:row.token_hash,trainerId:pxDomainId(row.trainer_id),expiresAt:row.expires_at,status:pxDomainStatus(row.status)};
      });
      const record=rows.find(r=>r.tokenHash===hash);
      return record&&active(record.trainerId,'trainer')?record:null;
    } catch (_) {return null;}
  }
  return Object.freeze({findRelationship,listAthleteIds,auditRelationships,findInvitation});
}
// Technical proof only; even true never grants access or creates a relationship.
// Caller supplies trusted SHA-256 digest and explicit time. No default TTL.
function pxInspectInvitationProof(token,repository,digest,now) {
  try {
    if(!pxValidToken(token)||!pxValidTime(now))return false;
    const hash=digest(token);
    if(!pxValidToken(hash))return false;
    const record=repository.findInvitation(hash);
    if(!record||!pxValidToken(record.tokenHash)||!pxValidTime(record.expiresAt))return false;
    let mismatch=0;
    for(let i=0;i<64;i++)mismatch|=hash.charCodeAt(i)^record.tokenHash.charCodeAt(i);
    return mismatch===0&&record.status==='pending'&&now<record.expiresAt;
  } catch (_) {return false;}
}
