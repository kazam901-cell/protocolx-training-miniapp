# ProtocolX Training — PROJECT STATE

Revision: 1.0 | 2026-12-04
Branch: main
Status: CORAL RED component migration in progress.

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
Cards: 1 Identity 358x156; 2 Workout 358x184; 3 Metric 173x100. Default/Hover equal outer dimensions; Smart Animate ease-out 400ms. Torii and Pagoda 30x30 in both states; right 16px, top 17px/16px respectively. Card 1 hover SVG 329x276, calculated top -100px. Card 2 hover SVG 309x184. Preserve original contours and effects; Glass browser parity unresolved.
Buttons: 1 Primary 326x48, 3 Navigation; 2 removed; preserve numbering, Disabled and behavior.
Background: Figma 210:1482, 390x835, #0D0D0D base, #C8383A Union opacity .65, Layer Blur 144, SVG stdDeviation 72. Original SVG stored; legacy gradient retained until activation.

## 4. Checkpoints
PASS (owner-approved or prior reported verification):
- Design audit and seven typography tokens.
- Card geometry, original hover SVG resources, brand SVG resources and tokens.
- Background extraction and asset synchronization; eight tokens.
- Button 2 removal decision and dependency audit.
- Prior isolated navigation and card tests (historical, not proof of current UI parity).
Verified in this journal session: theme.css blob 8a8199fd5414bbcb3600be4fa9dccaca70376909; background SVG token present, Torii/Pagoda width 30px, identity hover SVG height 276px; no button-type-2 lines in that file.
Button legacy cleanup: prior read reported zero legacy references across 11 known files, 8 trainer and 2 athlete primary buttons. Final functional/Disabled/navigation check interrupted. Do not repeat writes; verify read-only first.

## 5. Next stages
1. BUTTON LEGACY CLEANUP — final read-only verification of primary Default/Hover/Disabled, navigation 3, JS handlers and remaining references. Await PASS.
2. Component implementation: migrate cards and approved SVG/brand effects; verify actual current source before edits.
3. Background activation: decide responsive scaling and scroll behavior with owner; preserve fallback until validated.
4. Logo/icon integration: use current Figma sources; owner catalog edits protected; verify Roboto local font availability and licenses.
5. Trainer/athlete composition and responsive/browser validation (320–430px and wider); reduced motion, touch, pixel parity, Glass limitations.
6. Confirm HTTPS hosting, Telegram connection, auth/API, role access, invites and trainer-athlete links, integration tests, deployment 0.4.0. These are not marked complete.
Athlete statistics: STR, END, MUS, DSC, BW; no XP/levels/forecast; actual history, VOL as separate history metric. Detailed approved specification remains authoritative.

## 6. Recovery
Read this file and relevant current source files in a new project chat. Treat historical PASS as recorded status, not a fresh test. If a connector write or response fails, read the target and compare before retrying. Record actual commit/blob identifiers and unresolved checks. No secrets in journal.
This initial journal summarizes approved conversation decisions; it is not a full repository, Figma, server or database audit.
