# ProtocolX domain schema 0.1.0-draft

Status: technical draft, synthetic staging only. Full approved specification has not been recovered. No migration or activation authorized by this document.

## Tables

| Sheet | Columns | Constraints |
|---|---|---|
| SCHEMA | key, value | Unique key; version 0.1.0-draft; environment synthetic-only; fixture_clock_unix 1800000000 |
| USERS | telegram_id, username, first_name, last_name, language_code, role, status, created_at, updated_at, last_login_at | Existing header contract; canonical positive decimal safe integer IDs; unique identity; active trainer/athlete required for access |
| RELATIONSHIPS | trainer_id, athlete_id, status | Unique ordered pair; no self-link; active links require both active users with correct roles |
| INVITATIONS | token_hash, trainer_id, expires_at, status | Unique lowercase 64-hex SHA-256 digest; expiry Unix seconds; active trainer; pending is provisional |

SCHEMA is metadata, not an authorization boundary. Unknown statuses never grant access. IDs are preferably text cells; numeric IDs must be safe integers. No live data or secrets in fixtures. Synthetic IDs 101/201/202, link 101→201, one synthetic pending invitation; fixed fixture time, not live validity. No real user identity mapping.

## Draft transaction

Internal pxAcceptInvitationDraft(input,deps) is disabled unless trusted deps.enabled is explicitly true and a trusted policy function returns exactly true. Actor must come from verified server session, not request payload. Transaction adapter must serialize concurrent operations, read trusted current users and state consistently, and commit both invite consumption and link creation atomically or leave both unchanged. Planner uses immutable top-level record replacement and provisional used/acceptedBy fields. acceptedBy is draft transaction metadata, not an existing Sheets column. Storage mapping, schema migration and persistent atomicity are not implemented. Sequential duplicate redemption is denied in memory tests; no guarantee of exactly-once retries or concurrent production writes. Never enable with separate uncoordinated appendRow and update calls. A script lock alone does not guarantee rollback.

Unresolved business decisions: invite TTL, issuance, registration, cardinality, reassignment, revocation/history, retry semantics. No production defaults. Current read-only repository remains unchanged; no doPost route added. Existing databases and main protected. Real GAS staging acceptance still required.
