# HomeEase

HomeEase is a customer-facing home-services application with a Flask service-catalogue backend and a React/Vite frontend.

## Project structure

- `app.py`, `services/`, `database.py`: Flask backend and SQLite-backed service catalogue.
- `templates/`, `static/`: Flask-rendered catalogue pages and static assets.
- `src/`: React customer-facing frontend.
- `tests/`: Python backend tests.
- `src/**/*.test.jsx` and `src/**/*.test.js`: frontend tests.

## Prerequisites

- Python 3.10 or newer
- Node.js 22.23.5 (the CI runtime) and npm
- Windows PowerShell commands are shown below; equivalent shell commands can be used on other platforms.

## Backend setup

From the repository root:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

The Flask server starts at `http://127.0.0.1:5000`.

Useful backend endpoints:

- `GET /health` — returns `{"status":"ok"}`.
- `GET /services/api/categories` — returns active service categories.
- `GET /services/api` — returns active services. Supports `q`, `category`, `min_price`, `max_price`, and `sort` query parameters.
- `GET /services/<service-slug>` — renders a service detail page.
- `POST /auth/api/register` and `POST /auth/api/login` — create an account or start an authenticated session using an HttpOnly session cookie.\n- `GET /auth/api/me` and `PATCH /auth/api/me` — read or update the signed-in customer's name. Email remains the sign-in identifier.\n- `POST /auth/api/logout` — invalidate the current session.\n- `POST /bookings/api` — create a booking for the signed-in customer.\n- `GET /bookings/api` — list only the signed-in customer's bookings; the email query parameter is not used for authorization.\n- `GET /bookings/api/<id>` and `POST /bookings/api/<id>/cancel` — read or cancel a booking owned by the signed-in customer.

The SQLite database is created automatically at `instance/homeease.sqlite3` by default. Override its location with `HOMEEASE_DATABASE`. No demo service or customer records are inserted automatically; catalogue results remain empty until real records are added through an agreed data-management workflow.

Run backend tests:

```powershell
python -m pytest -q
```

## Frontend setup

Open a second terminal at the repository root:

```powershell
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). During development, Vite proxies `/services/api`, `/auth/api`, and `/bookings/api` requests to the Flask server at `http://127.0.0.1:5000`; start the backend as described above when testing these integrations.

Run frontend tests and create a production build:

```powershell
npm test
npm run build
```

To preview a production build locally:

```powershell
npm run preview
```

## Current integration status

- The service catalogue is connected to the Flask service API.
- Registration, login, session restoration, and logout use the Flask authentication API.
- Customer dashboard and profile read authenticated account data; customers can update their display name.
- Signed-in customers can submit a service booking request with a future date/time, view only their own booking history, and cancel eligible bookings.
- Booking creation and ownership checks are enforced by the backend. Older bookings without an owner are intentionally not exposed to customer accounts.
- The admin API supports provider, category, service, booking-status, and audit-event management. Admin access must be granted through the documented CLI command; public registration never creates administrators.
- No demo users, bookings, services, or provider availability are seeded automatically.

## Configuration and security

- The backend reads `SECRET_KEY`, `HOMEEASE_DATABASE`, and `FLASK_DEBUG` from the environment.
- Set a strong, private `SECRET_KEY` before deployment. Never commit secrets or a local `.env` file.
- Keep debug mode disabled outside local development.
- Do not add real customer data to the repository.

## Contribution workflow

1. Pull the latest `main` before starting work.
2. Create a focused feature branch.
3. Add or update tests for changed behavior.
4. Run the relevant backend and frontend checks.
5. Open a pull request against `main` and describe the scope, validation, and any integration dependencies.
6. Do not merge a pull request until it has been reviewed and its checks pass.
