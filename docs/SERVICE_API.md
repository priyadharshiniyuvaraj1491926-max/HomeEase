# HomeEase Service Catalogue API

## 1. Get Service Categories
GET /services/api/categories

Returns available service categories from the database.

## 2. Get Service Catalogue
GET /services/api

Supports search, category filtering, price filtering and sorting.

## 3. Get Service Details
GET /services/<service_id>

Displays the selected service information.

## Response Handling
The application handles loading, empty results, invalid service IDs and server errors.
