# ProtocolX — isolated staging runbook

Status: source readiness only. No live deployment is authorized by this document.

## Prerequisites
- Separate Apps Script project, test bot, and disposable spreadsheet with a USERS tab containing telegram_id, username, first_name, last_name, role, status. Use synthetic identities until a real test-bot identity is required. Never point staging at the existing tracker or production database.
- Copy server/api.gs, telegram-auth.gs, security-policy.gs and session-api.gs into the isolated project. Use V8.
- Set Script Properties PROTOCOLX_BOT_TOKEN, PROTOCOLX_DB_ID and PROTOCOLX_SESSION_SECRET privately. The latter must be 32 bytes from a trusted CSPRNG, encoded as 64 lowercase hex characters (for example, generate privately using openssl rand -hex 32). Do not paste secrets into chat, source, logs, URLs or browser configuration.
- Keep PROTOCOLX_SESSION_API_ENABLED false until configuration and access are verified. No legacy fallback.
- Verify project ownership and restricted editor access. Deploy a test web app under the intended execution identity; verify actual permissions and Telegram WebView HTTPS/CORS/redirect behavior before enabling.
- Configure js/api.js with the exact staging script.google.com/macros/s/.../exec HTTPS URL and enable only in a staging build. Never enable main or replace the working bot deployment.

## Tests and release gates
Run node --test tests/*.mjs from repository root with Node 22. Offline tests mock Apps Script services and do not establish deployment security.
Test disabled/missing configuration, valid real test-bot initData, forged/expired/duplicate requests, both roles, blocked account, concurrent requests, revoked and expired sessions, quota failure and cleanup. Check that no secret or token appears in logs, URL or browser persistent storage. Verify actual browser rendering at approved widths and no protected content remains after invalidation.
Check actual Apps Script quotas and script lock behavior; establish capacity and cleanup schedule before release. Do not rotate session secret inside the initData replay window without preserving replay records. Fixed-window rate limiting does not protect unauthenticated traffic; mutation idempotency is not implemented. Reload/reopen requires fresh initData. Logout on failed network revocation remains a local logout only. No existing logout control found in role page source: visual placement remains pending owner design decision.
Before release, require actual staging acceptance, full source regression, backup verification and recovery procedure; no merge or deployment on unit tests alone.

## Rollback
Disable PROTOCOLX_SESSION_API_ENABLED first, disable the staging client, and retain session/replay records until expiry. Restore the last verified staging version if needed. Do not modify production or remove existing user data. Never copy secrets or live security records to public GitHub.
