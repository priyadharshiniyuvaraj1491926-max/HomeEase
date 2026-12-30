# API error response reference

HomeEase APIs return JSON error objects for handled failures, generally using the shape `{"error":"..."}`.

| Status | Meaning | Client action |
|---|---|---|
| 400 | Invalid or incomplete request data | Show the validation message and let the user correct the input. |
| 401 | Authentication is missing or expired | Ask the customer to sign in again. |
| 403 | Authenticated user lacks administrator permission | Do not retry with the same account; contact an authorized administrator. |
| 404 | Requested record or route was not found | Refresh the relevant list or return to the catalogue. |
| 409 | Conflict, duplicate record, or invalid state transition | Refresh current data before trying again. |
| 429 | Too many authentication attempts | Wait before retrying. |
| 500 | Unexpected server-side failure | Show a generic message and retain no sensitive request data in logs. |

## Client guidance

- Do not expose stack traces, SQL details, session cookies, or password values.
- Treat network failures separately from HTTP errors.
- Avoid automatically retrying non-idempotent booking creation requests.
- Use the server response as the source of truth for booking status.
- Keep user-facing messages concise and actionable.

This reference covers the current application behavior; verify route-specific contracts when adding endpoints.
