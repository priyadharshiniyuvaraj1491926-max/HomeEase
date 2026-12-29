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
- `GET /bookings/api?email=<email>` — returns booking rows filtered by the supplied email address. This endpoint currently does not authenticate the requester or verify booking ownership; use controlled test data only, never real customer data.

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

Open the local URL printed by Vite (normally `http://localhost:5173`). During development, Vite proxies `/services/api` and `/bookings/api` requests to the Flask server at `http://127.0.0.1:5000`; start the backend as described above when testing these integrations.

Run frontend tests and create a production build:

```powershell
npm test
npm run build
```

To preview a production build locally:

```powershell
npm run preview
```

## Current integration boundaries

- The service catalogue is connected to the existing Flask service API.
- Login and registration screens provide client-side validation only. Authentication endpoints and session handling are not yet implemented.
- The customer dashboard and profile screens are present, but customer summary retrieval and profile read/update persistence are pending authenticated backend contracts.
- Booking history calls `GET /bookings/api?email=<email>` and handles loading, empty, error, and populated responses. Because the endpoint trusts an email query parameter without authenticating the requester or verifying ownership, this integration is for controlled testing only and is not production-safe.
- Do not treat pending states as live functionality or add fabricated users, services, provider availability, or bookings.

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
