# SQLite backup and restore runbook

## Before backup

1. Confirm the configured database path from `HOMEEASE_DATABASE` or the application configuration.
2. Confirm the environment and maintenance window.
3. Ensure the backup destination is access-controlled and has sufficient free space.
4. Avoid copying a database while writes are active unless using SQLite's online backup mechanism.

## Backup example

Use SQLite's backup command or Python's `sqlite3.Connection.backup` API to produce a consistent copy. Store the backup outside the repository and restrict access to authorized operators.

## Restore procedure

1. Stop the application to prevent concurrent writes.
2. Preserve a copy of the current database before replacing it.
3. Restore the verified backup to the configured database location.
4. Check file ownership and permissions.
5. Start the application and verify `/health`, service catalogue, login, and booking history.
6. Record the restore time, source backup, operator, and validation outcome.

## Important safeguards

- Never commit database files or customer records.
- Do not restore an unverified backup over the only current copy.
- Test restoration periodically in a non-production environment.
- Coordinate schema changes with backup compatibility and release plans.
