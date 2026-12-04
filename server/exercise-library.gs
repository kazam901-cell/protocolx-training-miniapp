// Draft read-only catalog; trusted synthetic snapshot only. No API wiring.
function pxExerciseLibrary(snapshot) {
  const id = v => typeof v==='string' && /^[a-z][a-z0-9_-]{0,63}$/.test(v);
  const label = v => typeof v==='string' && v.trim().length>0 && v.length<=200;
  const index = rows => {
    if (!Array.isArray(rows) || rows.length>10000) throw Error('Invalid catalog');
    const map=new Map();
    for(const r of rows){if(!r||!id(r.id)||!label(r.name)||map.has(r.id))throw Error('Invalid record');map.set(r.id,{id:r.id,name:r.name});}
    return map;
  };
  if(!snapshot||snapshot.environment!=='synthetic-only')throw Error('Draft only');
  const anatomy=index(snapshot.anatomy),equipment=index(snapshot.equipment),exercises=index(snapshot.exercises);
  const refs=(values,map)=>{
    if(!Array.isArray(values)||new Set(values).size!==values.length||values.some(v=>!map.has(v)))throw Error('Invalid reference');
    return [...values];
  };
  const rows=snapshot.exercises.map(r=>({ ...exercises.get(r.id), anatomyIds:refs(r.anatomyIds,anatomy), equipmentIds:refs(r.equipmentIds,equipment)}));
  const normalize=s=>s.normalize('NFKC').toLowerCase().trim();
  function search(query={}){
    if(!query||typeof query!=='object'||Array.isArray(query)||Object.keys(query).some(k=>!['text','anatomyId','equipmentId','offset','limit'].includes(k)))throw Error('Invalid query');
    const {text='',anatomyId,equipmentId,offset=0,limit=50}=query;
    if(typeof text!=='string'||text.length>200||!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(limit)||limit<1||limit>100)throw Error('Invalid query');
    if(anatomyId!==undefined&&!anatomy.has(anatomyId)||equipmentId!==undefined&&!equipment.has(equipmentId))throw Error('Unknown filter');
    const q=normalize(text);
    const matched=rows.filter(r=>normalize(r.name).includes(q)&&(anatomyId===undefined||r.anatomyIds.includes(anatomyId))&&(equipmentId===undefined||r.equipmentIds.includes(equipmentId)));
    return {total:matched.length,items:matched.slice(offset,offset+limit).map(r=>({...r,anatomyIds:[...r.anatomyIds],equipmentIds:[...r.equipmentIds]}))};
  }
  return Object.freeze({search, anatomy:()=>Array.from(anatomy.values(),r=>({...r})), equipment:()=>Array.from(equipment.values(),r=>({...r}))});
}
