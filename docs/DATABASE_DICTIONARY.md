# Core database dictionary

HomeEase uses SQLite. The schema is initialized by `database.py`.

| Table | Purpose | Important fields |
|---|---|---|
| `service_categories` | Groups catalogue services | `name`, `slug`, `is_active` |
| `services` | Customer-facing service catalogue | `category_id`, `name`, `slug`, `price`, `duration_minutes`, `is_active` |
| `users` | Customer and administrator accounts | `name`, `email`, `password_hash`, `role`, `session_version` |
| `bookings` | Customer service requests | `service_id`, `user_id`, `scheduled_at`, `status` |
| `providers` | Service provider records | `name`, `service_id`, `is_active` |
| `audit_events` | Administrator action history | `actor_id`, `action`, `target_id`, `created_at` |

## Relationships

- Each service belongs to one service category.
- Each booking references a service and may reference the owning customer through `user_id`.
- Each provider references a service.
- Each audit event references the administrator who performed the action.

## Data integrity notes

The schema uses unique constraints for account emails, category names/slugs, and service slugs. Prices must be non-negative, durations must be positive, and booking statuses are restricted to the supported lifecycle values. Use repository functions and parameterized SQL rather than editing database files directly.
