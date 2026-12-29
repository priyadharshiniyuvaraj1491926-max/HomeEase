# Backend API contract

Auth uses an HttpOnly session cookie (8 hours). Errors are `{"error": "..."}`.

| Method and path | Access | Body |
|---|---|---|
| GET /health | public | |
| POST /auth/api/register | public | name, email, password (8-128) |
| POST /auth/api/login | public | email, password |
| GET /auth/api/me | signed in | |\n| PATCH /auth/api/me | signed in | name (1-100 characters) |
| POST /auth/api/logout | signed in | |
| POST /bookings/api | signed in | service_id, scheduled_at |
| GET /bookings/api | signed in (own only) | |
| POST /bookings/api/<id>/cancel | owner | |
| GET /admin/api/bookings | admin | |
| PATCH /admin/api/bookings/<id>/status | admin | status |
| GET, POST /admin/api/providers | admin | name, service_id |
| GET /admin/api/audit-events | admin | |

Make an admin: `flask --app app make-admin <email>` (register first).

Set `SECRET_KEY` (otherwise sessions reset on restart) and `SESSION_COOKIE_SECURE=1` behind HTTPS.

Bookings created before this change have no owner and are hidden from customers.


## Booking details and admin lists

- `GET /bookings/api/<id>`: owner only.
- `GET /admin/api/bookings` accepts `status`, `limit` (max 100) and `offset`.
- `GET /admin/api/audit-events` accepts `limit` and `offset`.


## Admin catalogue management

- Providers: `GET`, `PATCH` (name) `/admin/api/providers/<id>`.
- Categories: `GET`, `POST /admin/api/categories`; `PATCH .../<id>` (name).
- Services: `GET`, `POST /admin/api/services`; `PATCH .../<id>` (name, price).
- Providers, categories and services: `POST .../<id>/activate` or `/deactivate`.
