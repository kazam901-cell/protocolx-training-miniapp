// Draft internal transaction planner; no live storage adapter or API entry point.
// store.transact must atomically commit the entire snapshot or leave it unchanged.
function pxAcceptInvitationDraft(input, deps) {
  const deny={ok:false};
  try {
    if (!deps || deps.enabled!==true || typeof deps.policy!=='function' ||
        !input || !pxValidToken(input.token) || !pxValidTime(input.now) ||
        !input.actor || input.actor.role!=='athlete' || !pxValidId(input.actor.id)) return deny;
    const hash=deps.digest(input.token), athleteId=input.actor.id;
    if (!pxValidToken(hash)) return deny;
    return deps.store.transact(current=>{
      const reject={record:current,result:deny};
      if (!current || !Array.isArray(current.invitations) || !Array.isArray(current.relationships)) return reject;
      const matches=current.invitations.filter(i=>i.tokenHash===hash);
      if(matches.length!==1)return reject;
      const invite=matches[0],trainerId=invite.trainerId;
      if(!pxValidId(trainerId)||trainerId===athleteId||invite.status!=='pending'||
          !pxValidTime(invite.expiresAt)||input.now>=invite.expiresAt)return reject;
      const trainer=deps.lookupUser(trainerId), athlete=deps.lookupUser(athleteId);
      if(!pxActiveUser(trainer,trainerId)||trainer.role!=='trainer'||
         !pxActiveUser(athlete,athleteId)||athlete.role!=='athlete')return reject;
      const seen=new Set();
      for(const row of current.relationships){
        if(!row||!pxValidId(row.trainerId)||!pxValidId(row.athleteId)||row.trainerId===row.athleteId)return reject;
        const key=row.trainerId+':'+row.athleteId;
        if(seen.has(key))return reject;
        seen.add(key);
      }
      if(seen.has(trainerId+':'+athleteId))return reject;
      // Explicit injected business policy; no default permission or cardinality.
      if(deps.policy({trainerId,athleteId,relationships:current.relationships.map(r=>({...r}))})!==true)return reject;
      return {record:{...current,invitations:current.invitations.map(i=>i===invite?{...i,status:'used',acceptedBy:athleteId}:i),
        relationships:[...current.relationships,{trainerId,athleteId,status:'active'}]},result:{ok:true}};
    });
  } catch (_) {return deny;}
}
