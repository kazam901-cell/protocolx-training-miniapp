// Google Apps Script V8. Read-only authentication endpoint; deploy only to staging first.
function lookupProtocolXUser(dbId, id) {
  const sheet = SpreadsheetApp.openById(dbId).getSheetByName('USERS');
  if (!sheet) return null;
  const last = sheet.getLastRow(), width = sheet.getLastColumn();
  if (last < 2 || width < 1) return null;
  const header = sheet.getRange(1,1,1,width).getValues()[0];
  const required = ['telegram_id','username','first_name','last_name','role','status'];
  const index = Object.create(null);
  for (const key of required) {
    if (header.indexOf(key) < 0 || header.indexOf(key) !== header.lastIndexOf(key)) return null;
    index[key] = header.indexOf(key);
  }
  const normalize = value => typeof value === 'string' && /^[1-9]\d*$/.test(value) ? value :
    typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? String(value) : null;
  const ids = sheet.getRange(2,index.telegram_id+1,last-1,1).getValues();
  let matched = -1;
  for (let i=0;i<ids.length;i++) {
    if (normalize(ids[i][0]) !== id) continue;
    if (matched !== -1) return null; // Ambiguous identity: fail closed.
    matched = i+2;
  }
  if (matched === -1) return null;
  const values = sheet.getRange(matched,1,1,width).getValues()[0];
  if (normalize(values[index.telegram_id]) !== id) return null;
  const row = Object.create(null);
  for (const key of required) row[key] = values[index[key]];
  row.telegram_id = id;
  return row;
}

function handleProtocolXAuthRequest(body, getConfig, lookup, nowSeconds) {
  const deny = () => ({ok:false});
  if (typeof body !== 'string' || body.length > 32768) return deny();
  try {
    const req = JSON.parse(body);
    if (!req || Array.isArray(req) || req.action !== 'authenticate' ||
        !req.payload || Array.isArray(req.payload) || typeof req.payload !== 'object' ||
        typeof req.payload.initData !== 'string') return deny();
    const config = getConfig();
    if (!config || typeof config.botToken !== 'string' || !config.botToken ||
        typeof config.dbId !== 'string' || !config.dbId) return deny();
    return authenticateTelegramUser(req.payload.initData,config.botToken,
      id=>lookup(config.dbId,id),nowSeconds);
  } catch (_) {
    return deny();
  }
}

function doPost(e) {
  let result={ok:false};
  try {
    const props=PropertiesService.getScriptProperties();
    // Explicit staging opt-in; no legacy authentication bypass.
    if(props.getProperty('PROTOCOLX_SESSION_API_ENABLED')==='true'){
      const config={botToken:props.getProperty('PROTOCOLX_BOT_TOKEN'),sessionSecret:props.getProperty('PROTOCOLX_SESSION_SECRET')};
      const dbId=props.getProperty('PROTOCOLX_DB_ID');
      if(dbId && config.botToken && pxValidToken(config.sessionSecret)){
        result=pxHandleSessionRequest(e && e.postData && e.postData.contents,config,
          pxPropertyStore(props,LockService.getScriptLock()),id=>lookupProtocolXUser(dbId,id),Math.floor(Date.now()/1000));
      }
    }
  } catch (_) { result={ok:false}; }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
