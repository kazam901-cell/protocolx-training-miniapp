// Disabled staging adapter. Single-property commit avoids split writes across sheets.
// All writers must use the same script lock; never mix with manual property edits.
function pxDraftDomainStore(props, lock, enabled) {
  const key='PX_DRAFT_DOMAIN_SNAPSHOT_V1';
  return Object.freeze({transact(plan){
    if(enabled!==true || typeof plan!=='function') throw Error('Disabled');
    if(!lock.tryLock(5000)) throw Error('Busy');
    try {
      const raw=props.getProperty(key);
      if(typeof raw!=='string') throw Error('Missing snapshot');
      const state=JSON.parse(raw);
      if(state.version!=='0.1.0-draft'||state.environment!=='synthetic-only'||!Array.isArray(state.invitations)||!Array.isArray(state.relationships)) throw Error('Invalid snapshot');
      const next=plan(state);
      if(!next||!next.result||typeof next.result.ok!=='boolean') throw Error('Invalid plan');
      if(next.result.ok!==true)return {ok:false};
      if(!next.record||next.record.version!==state.version||next.record.environment!==state.environment||!Array.isArray(next.record.invitations)||!Array.isArray(next.record.relationships))throw Error('Invalid result');
      const encoded=JSON.stringify(next.record);
      // Conservative UTF-8 upper bound below Apps Script per-value quota.
      if(encoded.length*3>8000)throw Error('Snapshot capacity');
      props.setProperty(key,encoded);
      return {ok:true};
    } finally {lock.releaseLock();}
  }});
}
// Server-only trainer roster; actor must originate from a verified session.
function pxTrainerRoster(actor, repository, lookupUser) {
  try {
    if(!actor||actor.role!=='trainer'||!pxValidId(actor.id))return {ok:false};
    const result=repository.listAthleteIds(actor);
    if(!result.ok)return {ok:false};
    const athletes=result.athleteIds.map(id=>{
      const u=lookupUser(id);
      if(!pxActiveUser(u,id)||u.role!=='athlete')throw Error('Invalid athlete');
      return {telegram_id:id,first_name:typeof u.first_name==='string'?u.first_name:''};
    });
    return {ok:true,athletes};
  } catch (_) {return {ok:false};}
}
