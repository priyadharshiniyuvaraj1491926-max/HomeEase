# Service catalogue maintenance guide

## Catalogue structure

Each service belongs to an active service category and includes a unique slug, customer-facing name, short description, price, estimated duration, and active flag.

## Price and duration guidance

- Treat the displayed amount as a starting or indicative price unless a provider has confirmed a fixed quote.
- Keep currency and units consistent across catalogue records.
- Use realistic duration estimates and update them when service scope changes.
- Avoid implying that materials, travel, taxes, or additional work are included unless that is true.

## Publishing changes

1. Confirm the service category exists and is active.
2. Check that the slug is unique and readable.
3. Review spelling, description, price, and duration.
4. Verify the public API response and customer-facing card.
5. Confirm booking creation still accepts the service ID.

## Removing a listing

Deactivate a service or category when it should no longer be offered. Prefer deactivation to deleting records referenced by booking history. Verify the inactive entry no longer appears in the public catalogue.

## Data integrity

Use the application admin workflow and validated APIs. Do not modify the SQLite database directly while the app is running.
