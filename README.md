# HomeEase – Issue #12: Service Categories, Catalogue and Service Details

This is a focused Flask implementation for Dhivya's assigned GitHub Issue #12. The cloned team repository contained planning documents but no application source code, so this ZIP is a standalone, runnable module scaffold. Coordinate its integration with the team's agreed application structure and API contracts before merging it into the shared application.

## Included
- Database-backed active service categories and services (SQLite).
- Service catalogue and service detail pages.
- Search across service name and descriptions.
- Category and price filters.
- Sorting by name, price, and duration.
- API endpoints returning real database records.
- Loading, empty, error, and not-found states.
- Automated tests.

## Setup (Windows PowerShell)

```powershell
cd HomeEase_Issue12_Service_Catalogue
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000/services/`.

Run tests:

```powershell
python -m pytest -q
```

## Database data
The app creates the schema automatically, but intentionally does not insert fake service records. The catalogue is empty until the team's agreed admin/provider workflow creates real categories and services.

For local development, add records through SQLite using your team's approved data setup or the future provider/admin module. Do not commit real customer data or credentials.

## API
- `GET /services/api/categories`
- `GET /services/api?q=cleaning&category=cleaning&min_price=100&max_price=1000&sort=price_low`
- `GET /services/<service-slug>`

Supported sort values: `name`, `price_low`, `price_high`, `duration`.

## Integration notes
- This scaffold owns the service browsing/catalogue scope only. It does not implement booking creation, provider availability, customer notifications, or authentication.
- Agree category/service field names and API response contracts with Ashwini and Priyadharshini before integrating.
- The UI expects `category` and `service` records from the SQLite schema in `database.py`.
- Before production, configure a strong `SECRET_KEY`, disable debug mode, validate image URLs at the point they are entered, and use the team's shared database and authentication conventions.

## Suggested PR
Title: `Implement service categories and catalogue workflow`
Description:
- Implements database-backed service category browsing and service details.
- Adds catalogue search, category/price filters, and sorting.
- Handles loading, empty, error, and not-found states.
- Adds automated tests.
- Closes #12
