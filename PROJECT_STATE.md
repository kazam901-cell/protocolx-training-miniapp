# ProtocolX Training — PROJECT STATE

Revision: 1.3 | 2026-12-09
Branch: main
Status: PROTOCOLX-TEST WEB PORT (Amber Glass UI + full frontend functionality + Telegram WebApp/localStorage adapter) implemented and browser-verified (PASS on 127.0.0.1:8080 at 390x844); next: HTTPS domain/VPS API + Telegram & VK Mini Apps platform adapter.

## 1. Stable Execution Protocol v1.0
Approved by project owner. One small stage per turn; minimize connector calls and output; prefer one atomic commit per stage; read back after writing; after interruption inspect current state before retrying; concise reports; update this journal at checkpoints; await owner PASS before next stage. Never assume a failed message means a failed write.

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

### PROTOCOLX-TEST WEB PORT checkpoint (2026-12-09 / updated 2026-12-11)
- Owner decision: use `protocolx-test` web version (visuals + functionality) as the basis and port it into `protocolx-training-miniapp` for Telegram.
- Synced to `protocolx-test` commit `f667f5e` (2026-12-10: Mayhew formula with RIR accounting for STR, STR 1-30 reps, collapsed coach days/exercises, standalone workout card spacing, `pxProgramDraft` partial apply).
- Deployed static bundle (`index.html`, `css/`, `js/`, `assets/`) to AdminVPS `152.228.112.46` (`/var/www/xprotocol/`) behind Caddy 2.6.2 (`https://xprotocol.ru/`).
- Ported [index.html](index.html), [css/protocolx-web.css](css/protocolx-web.css) (Amber Glass UI + local `Tektur.ttf` `@font-face`), and [js/protocolx-web.js](js/protocolx-web.js).
- Added Telegram Mini App initialization (`Telegram.WebApp.ready/expand/setHeaderColor/setBackgroundColor`, `initDataUnsafe.user`) and `pxLocalRpc` (`localStorage` key `pxMiniAppLocalState:v1`) fallback replacing `google.script.run` / `google.script.url` when running outside Google Apps Script.
- Fixed `.exercise[data-exercise-prefix]` selector in `pxOpenNextIncomplete()` and `updateExerciseLocks()` so nested `.set-block` elements are not matched during initial render, and guarded `.contains(...)` calls.
- Verified:
  - `node --check js/protocolx-web.js` PASS; all `google.script` references guarded in `rpc()` and `connect()`.
  - Browser verification on `http://127.0.0.1:8080/` (`390x844` mobile viewport): PASS — Athlete Home (Amber Glass theme, brand logo, radar, metrics, next workout) and all 5 `#pxAthleteNav` tabs (`Главная`, `Тренинг`, `Питание`, `Прогресс`, `Профиль`) rendered and switched with 0 console/page errors.
- Architectural direction noted with owner: move off Google Apps Script to a single HTTPS domain/VPS JSON API + single shared frontend with a thin platform auth/init adapter supporting Telegram Mini App, VK Mini Apps (`vk-bridge`), and desktop Web.

## 5. Next stages
1. Deploy static frontend on HTTPS domain (or free HTTPS host) and wire `rpc()` to a unified VPS JSON API (replacing `pxLocalRpc` local-only storage) with Telegram `initData` verification.
2. Verify end-to-end Telegram Mini App flow (`@ProtocolXTrainingBot`: trainer assigns program -> athlete logs workout -> trainer views progress).
3. Add VK Mini Apps platform adapter (`vk-bridge` + launch params signature verification on backend) sharing the same frontend, API, and user database.
4. Legacy UI Kit 2 / Coral Red CSS/JS files (`css/theme.css`, `css/layout.css`, `css/components.css`, `js/app.js`, etc.) remain in repository for reference until final cleanup is approved.
Athlete statistics: STR, END, MUS, DSC, BW; no XP/levels/forecast; actual history, VOL as separate history metric. Detailed approved specification remains authoritative.

## 6. Recovery
Read this file and relevant current source files in a new project chat. Treat historical PASS as recorded status, not a fresh test. If a connector write or response fails, read the target and compare before retrying. Record actual commit/blob identifiers and unresolved checks. No secrets in journal.
This initial journal summarizes approved conversation decisions; it is not a full repository, Figma, server or database audit.
