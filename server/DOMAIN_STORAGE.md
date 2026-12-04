# Domain transaction storage — proposed contract v0.2-draft

Not deployed. No provider selected, no paid services authorized. Preserve existing Sheets and tracker. Current Script Properties snapshot is a bounded test adapter, not production storage.

## Canonical records
- users: canonical telegram_id primary key; trusted role/status; version for concurrent authorization changes.
- relationships: unique composite (trainer_id, athlete_id), indexed by trainer_id/status and athlete_id/status; no self-link; foreign keys to users. No cardinality rule beyond duplicate pair prevention.
- invitations: unique token_hash, trainer_id, explicit expiry, lifecycle state, version; acceptance metadata provisional.
- operation_results: unique (actor_id, operation_id), request fingerprint and minimal result, written in the same transaction as the mutation. Retention and retry policy unresolved.

## Atomic boundary
Use a storage engine supporting durable multi-record transactions, unique constraints and isolation sufficient to prevent concurrent redemption and conflicting relationships. A trusted transaction reads current actor, trainer, athlete, invitation and relationship rows; rechecks policy, expiry, status and versions; consumes invitation and creates link and operation result together, or rolls back all writes. Lock ordering or serializable retry is required. On unknown commit outcome, resolve by operation ID before retrying; never blindly repeat a mutation. Business policy remains disabled until recovered specification defines lifecycle/cardinality. No default invite TTL.

## Consistent reads
Roster must use the same canonical source as mutations, with actor and relationship checks in a consistent read snapshot. Current Sheets read repository and Script Properties write draft are separate and must not be combined as a live system. Read-only projections to Sheets, if needed, are derived, not authoritative, and require version/checkpoint reconciliation and access review. No client may choose its own authorization identity. Pagination and indexes replace full-table scans; no business limit on trainer clients.

## Evaluation and release gates
Evaluate a transactional relational or document store for free-tier capacity, durability, backup/restore, access controls, deployment compatibility and privacy. No provider commitment or migration yet. Test simultaneous redemption, authorization changes, duplicate operation ID with different payload, rollback, ambiguous commit, restart, consistent roster reads and backup restoration in actual staging. Only migrate after verified backup, explicit schema mapping, reconciliation and rollback plan. Current Google Sheets import and actual GAS deployment are blocked. No live writes.
