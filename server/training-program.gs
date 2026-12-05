function pxTrainingProgramSnapshot(input, exerciseIds) {
  // Draft structural contract. Trusted synthetic inputs only; no authorization or persistence.
  const id = v => typeof v === 'string' && /^[a-z][a-z0-9_-]{0,63}$/.test(v);
  const fields = (v, keys) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === keys.length && keys.every(k => Object.prototype.hasOwnProperty.call(v,k));
  const array = (v, max) => Array.isArray(v) && v.length <= max;
  const name = v => typeof v === 'string' && v.trim().length > 0 && v.length <= 200;
  if (!fields(input,['environment','id','revision','name','sessions']) || input.environment !== 'synthetic-only' || !id(input.id) || !Number.isSafeInteger(input.revision) || input.revision < 1 || !name(input.name) || !array(input.sessions,1000)) throw Error('Invalid program');
  if (!array(exerciseIds,10000)) throw Error('Invalid exercise catalog');
  const catalog = new Set();
  for (const exerciseId of exerciseIds) {
    if (!id(exerciseId) || catalog.has(exerciseId)) throw Error('Invalid exercise catalog');
    catalog.add(exerciseId);
  }
  const sessionIds = new Set(), sessions = [];
  let count = 0;
  for (const session of input.sessions) {
    if (!fields(session,['id','name','items']) || !id(session.id) || sessionIds.has(session.id) || !name(session.name) || !array(session.items,1000)) throw Error('Invalid session');
    sessionIds.add(session.id);
    const itemIds = new Set(), items = [];
    for (const item of session.items) {
      if (++count > 10000 || !fields(item,['id','exerciseId']) || !id(item.id) || itemIds.has(item.id) || !catalog.has(item.exerciseId)) throw Error('Invalid exercise item');
      itemIds.add(item.id);
      items.push(Object.freeze({id:item.id,exerciseId:item.exerciseId}));
    }
    sessions.push(Object.freeze({id:session.id,name:session.name,items:Object.freeze(items)}));
  }
  return Object.freeze({environment:'synthetic-only',id:input.id,revision:input.revision,name:input.name,sessions:Object.freeze(sessions)});
}
