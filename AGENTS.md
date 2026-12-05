# ProtocolX development guide

Read `PROJECT_STATE.md` before editing. It records approved decisions, current checkpoints, and unresolved requirements.

- Start from `develop/autonomous-mvp`. Make small reviewable changes and keep `main` unchanged. Do not merge or deploy without an explicit request.
- Use only synthetic fixtures for development and tests. Do not access or modify production, the existing trainer tracker or history, live databases, Telegram, Apps Script deployments, Figma, secrets, or paid services.
- Preserve the approved Figma UI Kit and existing assets. Prioritize a functional MVP. Do not infer missing business rules, permissions, or product limits; document what remains undecided.
- For the program validation baseline, run `node --test tests/training-program.test.mjs` from the repository root with Node.js 22. Run relevant neighboring tests for each change. The previous browser check is GitHub Actions run 47473351219 on `ci/protocolx-preview-smoke`. It covered the synthetic trainer and athlete preview, not production or visual acceptance. Use such an authorized CI environment for repeatable browser checks.
- Record meaningful changes in `PROJECT_STATE.md`: files, actual test results, limitations, and the next step. Link the reviewable commit and CI run when available. Never report a test as passed if it was not run.
