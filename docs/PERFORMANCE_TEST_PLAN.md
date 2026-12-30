# HomeEase performance test plan

## Goals

Measure response time, error rate, and resource usage for the customer-facing catalogue and authenticated workflows. Establish a baseline before setting numeric service-level targets.

## Test environment

- Use a dedicated local or staging environment.
- Use synthetic catalogue entries and test accounts.
- Record application version, Python and Node.js versions, database size, and machine resources.
- Do not load-test production without explicit approval and agreed limits.

## Workloads

1. Repeated `GET /health` requests to measure basic process responsiveness.
2. Catalogue listing with no filters.
3. Catalogue search and category filtering.
4. Customer login and current-session lookup.
5. Booking history for a test account with a controlled number of records.
6. Booking creation at a low, controlled request rate.

## Measurements

Capture request count, median and p95 latency, HTTP status distribution, CPU and memory usage, database file size, and any SQLite lock errors.

## Execution

1. Warm up the application with a small number of requests.
2. Run each workload at a documented concurrency and duration.
3. Repeat the run to check consistency.
4. Compare results against the previous baseline.
5. Investigate regressions before increasing load.

## Exit criteria

Document the measured baseline and known bottlenecks. Define acceptable latency and error thresholds with the project owner before treating the results as release gates.
