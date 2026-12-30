# Application monitoring runbook

## Routine health checks

- Request `GET /health` and verify an HTTP 200 response with `{"status":"ok"}`.
- Check that the service catalogue responds and contains expected active entries.
- Review application logs for recurring server errors without copying customer secrets into tickets.
- Confirm database storage is available and backups are completing.

## Signals worth tracking

- HTTP 5xx rate and response latency.
- Authentication failures and rate-limit responses.
- Booking creation and cancellation failures.
- SQLite locked-database or disk-space errors.
- Unexpected administrator actions or repeated authorization failures.

## First-response triage

1. Record the time window, environment, release identifier, and affected route.
2. Check health endpoint and application process state.
3. Review sanitized logs and recent deployment changes.
4. Determine whether the issue affects all users or a single workflow.
5. Escalate data integrity or suspected account compromise immediately.
6. Verify recovery with a smoke test and record the outcome.

## Logging rules

Never log passwords, session cookies, secret keys, full payment credentials, or unnecessary personal data. Prefer request IDs, route names, status codes, and sanitized error categories.
