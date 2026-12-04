// Server-only Google Apps Script V8 module. Never expose the bot token to the browser.
function verifyTelegramInitData(raw, botToken, nowSeconds = Math.floor(Date.now()/1000), maxAgeSeconds = 900) {
  const deny = () => ({ok:false});
  if (typeof raw !== 'string' || !raw || raw.length > 16384 ||
      typeof botToken !== 'string' || !botToken ||
      !Number.isSafeInteger(nowSeconds) || !Number.isSafeInteger(maxAgeSeconds) ||
      maxAgeSeconds <= 0) return deny();
  try {
    const fields = Object.create(null);
    const decode = s => decodeURIComponent(s.replace(/\+/g,' '));
    for (const pair of raw.split('&')) {
      const i = pair.indexOf('=');
      if (i <= 0) return deny();
      const key = decode(pair.slice(0,i)), value = decode(pair.slice(i+1));
      if (!/^[a-zA-Z0-9_]+$/.test(key) || Object.prototype.hasOwnProperty.call(fields,key) ||
          /[\r\n]/.test(value)) return deny();
      fields[key] = value;
    }
    const hash = fields.hash;
    if (!/^[a-f0-9]{64}$/.test(hash || '')) return deny();
    const check = Object.keys(fields).filter(k=>k !== 'hash').sort().map(k=>k+'='+fields[k]).join('\n');
    const bytes = s => Utilities.newBlob(s).getBytes();
    const secret = Utilities.computeHmacSha256Signature(bytes(botToken),bytes('WebAppData'));
    const expected = Utilities.computeHmacSha256Signature(bytes(check),secret)
      .map(b=>(b & 255).toString(16).padStart(2,'0')).join('');
    let mismatch = 0;
    for (let i=0;i<64;i++) mismatch |= expected.charCodeAt(i)^hash.charCodeAt(i);
    if (mismatch !== 0) return deny();
    if (!/^\d+$/.test(fields.auth_date || '')) return deny();
    const issued = Number(fields.auth_date);
    if (!Number.isSafeInteger(issued) || issued <= 0 ||
        issued > nowSeconds + 30 || nowSeconds-issued > maxAgeSeconds) return deny();
    const user = JSON.parse(fields.user);
    if (!user || typeof user !== 'object' || Array.isArray(user) ||
        !Number.isSafeInteger(user.id) || user.id <= 0) return deny();
    return {ok:true, telegram_id:String(user.id), auth_date:issued};
  } catch (_) {
    return deny();
  }
}

// lookupUser must be a trusted server-side lookup, never supplied by a client.
// Roles and status originate only in the database; no automatic registration.
function authenticateTelegramUser(raw, botToken, lookupUser, nowSeconds, maxAgeSeconds) {
  const verified = verifyTelegramInitData(raw,botToken,nowSeconds,maxAgeSeconds);
  if (!verified.ok || typeof lookupUser !== 'function') return {ok:false};
  try {
    const row = lookupUser(verified.telegram_id);
    if (!row || row.telegram_id !== verified.telegram_id || row.status !== 'active' ||
        !['trainer','athlete'].includes(row.role)) return {ok:false};
    const safeText = key => typeof row[key] === 'string' ? row[key] : '';
    return {ok:true,user:{telegram_id:verified.telegram_id,role:row.role,status:'active',
      username:safeText('username'),first_name:safeText('first_name'),last_name:safeText('last_name')}};
  } catch (_) {
    return {ok:false};
  }
}
