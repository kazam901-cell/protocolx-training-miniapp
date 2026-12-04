# ProtocolX Training — PROJECT STATE

Revision: 1.11 | 2026-12-04
Branch: develop/autonomous-mvp (isolated development; main preserved)
Status: autonomous MVP development; approved design preserved; integration and visual acceptance PENDING.

## 1. Stable Execution Protocol v1.0
Approved by project owner. One small stage per turn; minimize connector calls and output; prefer one atomic commit per stage; read back after writing; after interruption inspect current state before retrying; concise reports; update this journal at checkpoints; owner's autonomous-mode instruction supersedes mandatory intermediate approvals; retain isolated commits and readback. Never assume a failed message means a failed write.

## 2. Scope and invariants
- Isolated Telegram Mini App MVP, target additional cost 0 RUB.
- Existing tracker, Darya Training history, production server and databases are protected.
- Trainer First; trainer free/unlimited clients, athlete subscription hypothesis 299 RUB/month later; no payments in MVP.
- Bot @ProtocolXTrainingBot; last reported deployed version 0.3.0; development target 0.4.0. Deployment status not rechecked for this journal.
- Public static frontend; separate Apps Script API; server-side Telegram initData signature, freshness, role/status verification required. No secrets or personal data in public repository.
- Figma UI Kit 2 (140:1280) is authoritative; no independent visual redesign.
- IP/license compliance; preserve original assets and third-party notices. Do not modify icon catalog while owner edits it.

## 3. Approved design
Figma: https://www.figma.com/design/YRbauKlAIhY637Kas12fbC/Protocol-X?node-id=140-1280
CORAL RED #C8383A; surface #252424; text #EBEBEB; secondary #B5B5B5; muted #929292. Padding 16px, gap 12px, radius 15px.
Typography: Tektur 500 32/120%, 24/120%, 16/100%; Tektur 400 12/100%; Roboto 400 20/100%, 14/100%, 12/100%; letter spacing 0; no Auto line height.
Cards: 1 Identity 358x156; 2 Workout 358x184; 3 Metric 173x100. Default/Hover equal outer dimensions; Smart Animate ease-out 400ms. Torii and Pagoda 30x30 in both states; right 16px, top 17px/16px respectively. Card 1 hover SVG 329x276, calculated top -100px. Card 2 hover SVG 309x184. Card 3 hover SVG 213x220, reference offset left -20px/top -100px. Preserve original contours and effects; Glass browser parity unresolved.

### GLOBAL CARD GLOW ISOLATION STANDARD v1.0 (owner approved)
All existing and future cards must clip glow strictly within their own rounded frame; no changes to adjacent components or pixels outside the frame. Preserve original SVG sizes and placement, colors, inner shadow, geometry, typography, responsiveness, Default/Hover dimensions, 400ms ease-out and Reduced Motion. Use shared card classes and do not override clipping. Source implementation: isolation: isolate; overflow: hidden on .card, .card-glass, .stat-card, .forecast-card, .empty-state; Card Accent inherits via base card. Card 1 and Card 3 overflow: visible overrides removed. This source rule is not a substitute for rendered pixel and functional verification.
Buttons: 1 Primary 326x48, 3 Navigation; 2 removed; preserve numbering, Disabled and behavior.
Background: Figma 210:1482, 390x835, #0D0D0D base, #C8383A Union opacity .65, Layer Blur 144, SVG stdDeviation 72. Original SVG activated in .app-shell; legacy gradient token retained until final verification. Owner approved width-proportional scaling, center top positioning, normal page scrolling, no repeat, and #0D0D0D fallback.

## 4. Checkpoints
PASS (owner-approved or prior reported verification):
- Design audit and seven typography tokens.
- Card geometry, original hover SVG resources, brand SVG resources and tokens.
- Background extraction and asset synchronization; eight tokens.
- Button 2 removal decision and dependency audit.
- Prior isolated navigation and card tests (historical, not proof of current UI parity).
Verified in this journal session: theme.css blob 8a8199fd5414bbcb3600be4fa9dccaca70376909; background SVG token present, Torii/Pagoda width 30px, identity hover SVG height 276px; no button-type-2 lines in that file.
Button legacy cleanup: prior static check reported PASS, zero legacy references across 11 known files, 8 trainer and 2 athlete primary buttons. Full functional/Disabled/navigation acceptance remains PENDING. Do not repeat writes without checking current source.

### CORAL RED card checkpoint (2026-12-04)
All commits below concern css/components.css only; historical stages recorded from project conversation. Current source blob verified during this journal update: 1ab7cd056668727cd96e9b5246c85331f3717e44.

| Stage | Commit | Recorded status |
| --- | --- | --- |
| Card 1 Identity implementation | 87ab019f8c48012588032577d6a06d8c3e3cc8d3 | CODE PASS |
| Card 1 overflow fix | 8fede26936cdb80e134d62f96e0d17f396415b27 | CODE PASS; later global clipping supersedes external glow allowance |
| Card 2 Workout implementation | 1cba55be6a4d949f6d2bab50922a9c8563a46ae0 | CODE PASS |
| Card 3 Metric implementation | 4a02bbed0a63cb37f514b26e995cec2106c94254 | CODE PASS |
| Global Card Glow Isolation | 7397a1e187268c39066b6bf7d1b38a5a66cedfaf | CODE PASS; global clipping implemented |

- Card 1 Figma nodes 140:955 / 228:736; Card 2 140:1070 / 228:681; Card 3 140:872 / 140:875. Athlete Torii and Workout Pagoda variants connected; trainer Bonsai retained. Existing development buttons remain disabled. Card 3 legacy gradient no longer referenced by components.css; unused theme token retained for separate cleanup.
- Global source audit and final source check recorded PASS. Seven original SVG files read from GitHub: three hover assets and four Torii/Pagoda variants. Source clipping is present; no overflow: visible remains in components.css. No claim of full rendered parity.
- Earlier isolated tests were reported as local PASS or PARTIAL PASS at widths 320, 360, 375, 390, 414, 430px. These were synthetic fixtures, not full application integration; historical measurements are not independently revalidated here. Card 1 prior +4px overflow and Card 3 overlap motivated fixes. Recheck both against actual app. Card 2 reported fractional height +0.39px and Card 3 reported label wrapping at 320px; do not truncate text or force heights without verification.
- Owner supplied original ZIP pinned to 7397a1e187268c39066b6bf7d1b38a5a66cedfaf. Prior recovery report recorded ZIP integrity PASS, nine matching Git blob hashes and 31/31 extracted files matching archive. These are historical reported results, not fresh measurements in this journal update.
- Local environment recovery and browser harness recorded PARTIAL PASS: Chromium/Playwright and local HTTP server reported available, navigation reported net::ERR_BLOCKED_BY_ADMINISTRATOR; direct GitHub DNS access previously reported blocked. Do not bypass environment security policy. Original api.js reported disabled API configuration; isolated authenticate(verifyWithServer) seam identified, runtime test PENDING. No production API/DB access or deployment authorized.
- FULL INTEGRATION and VISUAL ACCEPTANCE remain PENDING. Open checks: original app render and asset loading; rounded contour pixel mask and neighboring components; six widths plus wider screens; actual typography (local Tektur present, local Roboto absent); Figma Glass parity; text/geometry at 320px; all buttons and focus outline clipping (outline-offset 4px); Forecast chart glow clipping (legacy CSS, not approved MVP feature); touch and Reduced Motion; role/auth integration. No synthetic fixtures as substitutes for integration acceptance.

### CORAL RED background checkpoint (2026-12-04)
- BACKGROUND ACTIVATION SOURCE AUDIT: PASS; Figma UI Kit 2 node 210:1482 read and original resource inspected. Owner approved activation settings.
- BACKGROUND ACTIVATION IMPLEMENTATION: CODE PASS. Commit 72972fd0aa93f61902a7683059b74e1dcdabc3d6 changes css/layout.css only (blob 841c8c7b8449edbf011d4d9de200ded3d07c1b3e). Commit diff rechecked for this journal update.
- Original asset assets/images/protocolx-background.svg (blob 7db9c2575af277723874eab3b66ab96ed3da5df3): 390x835, viewBox 0 0 390 835, matching clip path, base #0D0D0D, Union #C8383A at .65, Gaussian stdDeviation 72. No redraw or additional CSS blur.
- Eight approved theme tokens (theme.css blob 8a8199fd5414bbcb3600be4fa9dccaca70376909):

| Token | Value |
| --- | --- |
| --background-svg | url("../assets/images/protocolx-background.svg") |
| --background-svg-width | 390px |
| --background-svg-height | 835px |
| --background-svg-base-color | #0D0D0D |
| --background-svg-union-color | #C8383A |
| --background-svg-union-opacity | 0.65 |
| --background-svg-layer-blur | 144px |
| --background-svg-gaussian-std-deviation | 72 |

- Active .app-shell rules: background-color: var(--background-svg-base-color); background-image: var(--background-svg); background-size: 100% auto; background-position: center top; background-repeat: no-repeat. Default scroll attachment; image scrolls with page, content height does not stretch image; base color continues below image. Shell max width 600px; html/body outside shell retain #171717. Legacy inline SVG removed from layout; --background-gradient token retained in theme.css. Safe-area and navigation rules unchanged.
- BACKGROUND ACTIVATION SOURCE VERIFICATION: owner-approved PASS. Prior read-only verification of five files confirmed asset/token references, source cascade, fallback, scroll settings and component source integrity (components.css 1ab7cd056668727cd96e9b5246c85331f3717e44; index.html eb78ed9e90fb37a1a971978964c2339aab29cd75). Calculated image heights for shell widths 320/360/375/390/414/430/600px: 685.13/770.77/802.88/835.00/886.38/920.64/1284.62px respectively (height = width * 835 / 390). Calculations are not browser measurements.
- BACKGROUND BROWSER VERIFICATION and FIGMA VISUAL PARITY: PENDING. No new browser run in verification stage. Previously supplied ZIP is pinned to 7397a1e, before activation; previously reported administrative navigation restriction remains unresolved. Test actual asset loading, scaling, scroll, long pages, fallback on load failure, safe areas, cards and sticky navigation in an authorized environment. No deployment or production access authorized. Retain legacy token until final verification.

## 5. Next stages
1. LOGO & ICON INTEGRATION — SOURCE AUDIT (read-only, await owner approval before edits): use current Figma UI Kit 2 sources; owner catalog edits protected; inventory existing original assets, usage, missing states, Roboto availability and licenses.
2. Logo/icon implementation only after owner approves audit and scope.
3. Card/component and background integration in an authorized browser environment, using actual source and original assets; verify open checks listed above. Visual acceptance PENDING.
4. Confirm HTTPS hosting, Telegram connection, auth/API, role access, invites and trainer-athlete links, integration tests, deployment 0.4.0. These are not marked complete.
Athlete statistics: STR, END, MUS, DSC, BW; no XP/levels/forecast; actual history, VOL as separate history metric. Detailed approved specification remains authoritative.

## 6. Recovery
Read this file and relevant current source files in a new project chat. Treat historical PASS as recorded status, not a fresh test. If a connector write or response fails, read the target and compare before retrying. Record actual commit/blob identifiers and unresolved checks. No secrets in journal.
This initial journal summarizes approved conversation decisions; it is not a full repository, Figma, server or database audit.

## 7. Autonomous development (2026-12-04)
Owner authorizes implementation without intermediate approval. Preserve main, existing tracker, databases and deployments; no paid services or unreviewed production releases. UI Kit 2 remains authoritative. Icon catalog and engine frozen. Logo 1 SVG exports generated but byte transfer not confirmed; defer rather than substitute. Google Drive/Sheets metadata access confirmed; Apps Script deployment capability not discovered. Use an isolated branch for new code and tests, do not embed spreadsheet data, secrets or production identifiers in public source. Prior detailed specification was not retrieved in this session; do not invent schema or business rules. Prioritize testable authentication, API contracts, trainer/athlete functionality and data integrity before deployment.

### Foundation security regression checkpoint
Commit b217c3fe73446c7a46bf40bf6d4ea52ac926f180 adds tests/security.test.mjs only (blob 2e4cf6f3224d8dd35380b4aa417547b512d442d4). Actual offline execution in Node.js v22.16.0: 16 tests, 16 passed, 0 failed. Original archived auth.js, api.js, router.js hashes matched current development branch; local test file hash matched GitHub. Tests cover fail-closed authentication, invalid server identity, network failure, stale response/reset races, client role restrictions, logout and disabled API validation. Synthetic identities and injected verifier only; no external calls or database changes. Client tests do not establish server-side authorization or Telegram signature security. API still disabled. No runtime source fix needed for covered cases. Next: implement isolated server-side Telegram initData verification and tests, then authenticated API and schema contract; deployment remains blocked pending Apps Script access and integration acceptance. Main and approved UI untouched.

### Server authentication and API checkpoint
- 4f901722fff16f428192f202526f0a76088ef9b7: server/telegram-auth.gs (blob 412ab33c54de9c2aeaf7f4feca370050f3e973c5), Telegram HMAC-SHA256 validation, signed identity, duplicate/malformed field rejection, trusted role/status lookup, fail closed. Telegram official Mini Apps validation specification consulted. Default freshness window 900 seconds, future skew 30 seconds; session lifetime, replay protection for state-changing requests, and rate limiting remain to be designed.
- e1d411051eb10fe32497a4c8b30127c6b645c81a: tests/telegram-auth.test.mjs (blob 62a987a79941f8893b4c0d7ca9e06ee214f8597a), actual Node.js v22.16.0 execution 23/23 PASS, 115.27 ms.
- 0a9456a1abb93de56887dd2145e1fadd543a1832: server/api.gs (blob 8e889a24e67b1d9a72144617485aff0633af4d7f), read-only doPost/authenticate endpoint, USERS header and duplicate identity validation, Script Properties PROTOCOLX_BOT_TOKEN and PROTOCOLX_DB_ID. No hardcoded real credentials or database IDs. No database writes or automatic registration.
- 279a73050e30819b92c7782096effe2472958fff: tests/server-api.test.mjs (blob 9ab11fa5e745fbc6f7ba81fc1fb0668fc6c5f05a), 13 offline tests. Combined new server suite actually executed: 36/36 PASS, 0 failed, 136.69 ms. All four local Git blob hashes matched remote branch readback. Apps Script Utilities and SpreadsheetApp simulated using Node crypto and in-memory rows; actual GAS runtime, doPost transport/CORS, Script Properties access, real Telegram signatures and live DB behavior not verified. Client API remains disabled. No deployment, real token use or live database access in this stage. Main, Figma and approved UI protected.
- Next: staging-only Apps Script access, deployment configuration and transport test; independent domain schema and trainer-athlete authorization contract using approved specification. Do not treat unit tests as release acceptance. Full integration and visual acceptance PENDING.

### Session and access policy checkpoint
- c6c117d6abde5b86a12f4df2c4d88b263c595df6: server/security-policy.gs (blob f2f2e0a1e688ca989ea45f155f4cabb8b9caeb35). Isolated server policy: 8-hour absolute session TTL, injected secure token generation and digest, revocation, per-request user status/role recheck, monotonic request sequence, 60 requests per fixed 60-second window per verified identity, athlete self-read and trainer read via exact active relationship. No write permission. Fail closed on storage exceptions.
- 3be2e16e4ccf8f1bca879a71bdd1b0035e3e13bd: tests/security-policy.test.mjs (blob daf5f9079059e3a8c6a76321bba46c5d4a042ef7). Actual Node.js v22.16.0 execution: 19/19 PASS, 111.47609 ms. Full server suite rerun: 55/55 PASS, 122.766735 ms. All six local source/test blob hashes matched remote or previously verified remote blobs. Prior 16 client tests not rerun this stage; cumulative recorded 71 PASS.
- Scope limitation: in-memory transaction adapter only. Secure production token generation, persistent atomic storage and cleanup, API wiring, replay prevention at initial initData exchange, request idempotency for mutations, unauthenticated traffic controls, trusted relationship lookup and actual Apps Script concurrency/transport are PENDING. Fixed windows allow boundary bursts; monotonic sequence requires ordered client dispatch. Current authenticate endpoint and disabled client API unchanged. No live database, production, Figma or main writes. Next implement staging atomic storage and session endpoint tests, then verify actual GAS runtime before enabling.

### Persistent session storage checkpoint
- 3ceffa27edb786cff8ca5528549ba551bb3636ef: server/session-api.gs, blob 4d7e50d5a44b882452f6f39e092f3ed24b22e920. Script Properties transaction adapter with script lock, HMAC-derived session tokens using independent externally provisioned 256-bit secret, one-time exchange by verified Telegram hash, retained revocation tombstones, bounded cleanup, authenticate/session_status/logout handler. No live credentials provisioned.
- a10a2e4c81d3ca7eaf34c6df50b91b3105daf14c: tests/session-api.test.mjs, blob 4f035e46acca100e11ca5cc76bd66c1c40515928. Actual local Node.js v22.16.0 test run: 12 passed, 0 failed, 101.669553 ms. Both new files and two dependency files verified against Git blob hashes. PropertiesService/LockService and Utilities simulated; no real Apps Script integration. Historical test counts not rerun here.
- PENDING: doPost wiring, client session lifecycle, actual persistent-store concurrency and quotas, secret provisioning and rotation (rotation must not reopen replay window), staging deployment, cleanup trigger, pre-auth traffic limiting, mutation idempotency, and approved relationship schema. Deterministic HMAC token is not random output; security depends on independent CSPRNG-provisioned secret and protected storage. Revoked records retained until absolute expiry. Existing authenticate endpoint and disabled client API unchanged. No main, Figma, production server or database writes.

### Server/client session integration checkpoint
- 21334f7224c8019bbf770b153cbd041104564fa7: server/api.gs doPost routes exclusively to session handler when PROTOCOLX_SESSION_API_ENABLED is true; default deny. Legacy helper retained for existing tests, not reachable via doPost.
- f44a988ace772402b208ed24479d4036d20ed950: js/session.js memory-only session client, ordered requests, expiry, logout and invalidation. 1c0a26e1caa2aceafa118410d30315131b25b151: js/api.js allowlisted session actions and restricted Apps Script HTTPS endpoint; still disabled. 3d708f24ed856f409fef5815909af8f382f94955: js/app.js session login, navigation checks, 60s monitor, exported logoutApp and route cleanup. No new visual controls.
- 13f9ca990732d8c76f30dfc5554a8b9d83c7083d: tests/client-session.test.mjs. Actual local Node v22.16.0 run: 20/20 passed (8 client, 12 existing server session tests), 126.64158 ms. Local hashes match remote client session/test and prior verified server dependencies. Modified doPost, api.js and app.js not exercised by this run; actual GAS, browser transport and full regression PENDING. No live credentials or deployment. Logout UI wiring pending; local logout on network failure does not guarantee server revocation. Reload requires fresh Telegram initData; secret rotation/replay, storage quotas, cleanup trigger and mutation idempotency remain pending. Next: test actual doPost with mocked GAS, full regression, inspect existing logout control and staging readiness. Historical results are not fresh measurements.

### Full regression and staging readiness
- Fresh local Node.js v22.16.0 execution: 20/20 session tests (123.00473 ms); then all six existing suites 91/91 (192.229011 ms). All 14 source/test Git blob hashes matched current development branch. Local archive and temporary source files actually present; modified API files reconstructed and hashes verified before execution.
- 30ef16719901c795fc00830cc27d9d8fbb240ac6 adds tests/dopost.test.mjs (blob 1df1e79edd99ed65f37ec9fc551cedbf0ea3adbd). Actual doPost invocation with mocked Apps Script services: 7/7 PASS (97.752361 ms). Combined all seven suites: 98/98 PASS, zero failed/skipped (275.98865 ms). New test file readback hash matches local. No defect found in covered tests; production code unchanged this stage.
- 80a2626b5245f697057113b643d16f7e92d5a79b adds server/STAGING.md (blob 1a94af0ce96da72f78b4fcd9d26f05a6eda2d5a5), verified readback; staging isolation, private secret provisioning, release gates, rollback documented. No deployment or secrets provisioned. Direct Apps Script access not established; real GAS runtime, transport and quota/concurrency testing remain PENDING. Client API still disabled. No logout button in trainer/athlete page sources; do not invent visual control, existing logoutApp remains available at code level. Browser app.js and visual acceptance not covered. No main, Figma, existing DB or production writes. Next independent task: recover approved specification and design domain schema/read-only trainer-athlete relationship adapter; staging blocked until authorized environment available. Do not equate unit regression with release acceptance.

### Phase 02 — domain repository checkpoint (2026-12-04)
- Previous read-only Sheets audit: Telegram DB contains USERS with telegram_id, username, first_name, last_name, language_code, role, status, created_at, updated_at, last_login_at. Legacy test DB has PX_Пользователи, PX_Программы and history tabs; do not migrate or modify. Full approved specification was not recovered; no cardinality, registration, reassignment, invite lifetime or acceptance rules inferred. Trainer First, no payments in MVP, and protected history remain in force.
- a55f14d492f8b9ac8eb7f2390f2acccb04b3d8a5 adds server/domain-repository.gs (blob 58cd7eb5c57d29e4d9cfeca68f20c0bb4a5774ec): injected trusted read-only book/user lookup; draft RELATIONSHIPS(trainer_id, athlete_id, status) and INVITATIONS(token_hash, trainer_id, expires_at, status). No sheets created or production schema activated. Pair duplicates, malformed snapshots/headers/IDs, self-links and missing active role references fail closed. Only exact active links grant the existing read policy; no cardinality rule. Trainer listing requires a trusted authenticated actor, never a request-supplied identity. Audit checks structural validity and active references; inactive reference audit is not exhaustive. Technical scan cap defaults to 10000 rows per table (configurable to 100000), fails closed rather than truncating, not a business limit on clients. Capacity and query performance need real staging verification.
- Invitation proof checks 64-hex token, injected trusted SHA-256 digest, exact hash, active trainer, explicit expiry in Unix seconds and provisional pending status; read-only proof is not redemption and deliberately does not consume an invite. No token issuance, TTL default, registration, link creation or acceptance enabled. Atomic consumption/idempotency and approved lifecycle pending. Do not expose repository internals, token hashes or audit to public endpoints.
- 4be3b9f8402fe1cd1285f2e040efcac0de10b93a adds tests/domain-repository.test.mjs (blob a1b6c956092b401772ca9808a12fb62f05a66fc2). Actual container Node v22.16.0 execution: 21/21 PASS, 114.461892 ms. Combined three locally present suites (domain 21, server session 12, client session 8): 41/41 PASS, zero failed/skipped, 122.950563 ms. Eight local source/test hashes matched GitHub current or previously verified dependency blobs. Other historical suites not rerun here; no claim of fresh full 119-test regression. Mocked Sheets only. No doPost/client changes, live Sheets writes, Figma, main or production writes. Next: recover full specification, document draft domain contract and develop isolated test schema and secure atomic invitation workflow only when requirements are grounded; real GAS staging remains blocked. Current checkpoint is not release acceptance.

### Domain schema and isolated fixture checkpoint
- d5da40fc572d51740f8297e1cd9a9f7fbac8d2a3 adds server/invitation-transaction.gs (blob a6cedad4c7ed09ae56fb33b83f6f6255523acfad); disabled draft planner requires explicit trusted policy and atomic snapshot adapter. No production adapter, endpoint or business defaults. 3ad8ce3fc48ad638500b8143267682d282f83bc0 adds tests/invitation-transaction.test.mjs (blob 13b0f954c510823d552217ebba0eef17003c354b). Both local Git hashes matched remote readback. Actual Node v22.16.0 run: baseline 41/41 PASS (131.664414 ms); four local suites after addition 52/52 PASS (184.880746 ms), zero failed/skipped. Atomicity tested in synchronous memory adapter only; persistent/concurrent atomicity and exactly-once retries not established.
- 1857d3d225b2009394753cb28e9fbe257ad55287 adds server/DOMAIN_SCHEMA.md (blob 7a2ddf8c8939b30a74937fbc083fb52461aee957), verified readback. Draft schema 0.1.0, SCHEMA/USERS/RELATIONSHIPS/INVITATIONS, no migration. Local protocolx-domain-test.xlsx created with synthetic records; native Sheets import rejected INVALID_ARGUMENT twice, no cloud database confirmed. Fixture not deployed. Full approved specification remains unavailable. No existing database, production, Figma or main writes; doPost and client unchanged. Next: verify fixture against repository, resolve native import and persistent transaction contract without enabling unapproved policy; independent exercise library schema work when requirements grounded. Historical suites outside these four not rerun.
