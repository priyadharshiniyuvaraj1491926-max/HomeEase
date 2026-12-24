# Frontend integration readiness checklist

This checklist records the customer-facing routes, verified backend endpoints, and the remaining cross-module checks. It is intentionally based on the current repository state; pending APIs are not treated as implemented.

## Customer-facing routes

| Route | Current behavior | Integration status |
| --- | --- | --- |
| `/` | Home page | Frontend available |
| `/services` | Loads the service catalogue from `GET /services/api` | Connected |
| `/login` | Validates email and password fields | Authentication API pending |
| `/register` | Validates email and password fields | Registration API pending |
| `/dashboard` | Customer overview and honest pending state | Customer summary API pending |
| `/profile` | Profile preview and client-side field validation | Profile read/update API pending |
| `/bookings` | Loads booking records from `GET /bookings/api?email=...` with loading, empty, error, and result states | Connected for API smoke/testing; customer identity is not verified by the current backend |

## Verified backend endpoints

- `GET /health` — backend health response.
- `GET /services/api/categories` — active service categories.
- `GET /services/api` — active service catalogue with search and sorting filters.
- `GET /services/<slug>` — server-rendered service detail page.\n- `GET /bookings/api?email=<email>` — returns booking rows filtered by email. The current route does not authenticate the requester or prove booking ownership.

The service detail endpoint currently returns HTML, not a documented JSON resource for the React customer app. Do not assume a JSON contract.

## API contracts required to finish customer integration

Coordinate these contracts with the backend owners before wiring the screens:

- Authentication: registration and login request fields, success/error response shapes, session or token mechanism, logout behavior, and current-user endpoint.
- Customer profile: authenticated profile read and update endpoints, allowed fields, validation errors, and success response.
- Booking history: replace the current email-filtered lookup with an authenticated customer-scoped endpoint before exposing real customer data. The current route accepts an email query parameter without verifying identity.
- Dashboard: whether a summary endpoint exists or whether the frontend should compose profile and booking responses.

The frontend must not store passwords, invent session state, or display fabricated customer/booking records while these contracts are unavailable.

## Local verification

From the repository root, start the backend in one terminal:

```powershell
py -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

Start the frontend in another terminal:

```powershell
npm ci
npm run dev
```

Run the automated checks:

```powershell
npm test
npm run build
python -m pytest -q
```

## End-to-end smoke checklist

Once the backend contracts above are merged:

- [ ] Home, services, login, registration, dashboard, profile, and bookings routes load.
- [ ] Services load from the backend; empty and server-error responses are shown safely.
- [ ] Registration and login use the agreed authentication contract.
- [ ] Authenticated navigation changes correctly after login and logout.
- [ ] Unauthenticated users cannot access protected customer data.
- [ ] Profile values come from the authenticated customer and updates show server success/failure.
- [ ] Booking history is scoped to the signed-in customer (current email-only endpoint is not secure for production) and displays backend status values.
- [ ] Empty booking history is distinct from loading and error states.
- [ ] Mobile navigation and forms remain usable at narrow viewport widths.
- [ ] No secrets, credentials, or fabricated customer records are committed.

## Current release boundary

The frontend foundation, shared navigation, account screens, customer dashboard/profile/booking-history UI, service catalogue connection, and frontend CI are present. The booking-history screen now calls the merged booking endpoint and handles loading, empty, error, and populated responses. However, the endpoint currently filters by an unverified email address, so this is suitable only for controlled testing—not production customer data. Full customer authentication, secure booking ownership, profile persistence, and an end-to-end customer journey remain dependent on the corresponding backend APIs and reviewed module PRs.
