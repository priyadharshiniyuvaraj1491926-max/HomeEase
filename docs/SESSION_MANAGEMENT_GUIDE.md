# Customer session management

## Sign-in and registration

Successful registration or login creates a server-managed session associated with the user's ID and current session version. The API returns only public account fields; password hashes are not part of the customer response.

## Session restoration

The frontend checks the current-user endpoint when the application loads. If the session is valid, the customer account is restored. If the request fails or the session is no longer valid, the UI treats the visitor as signed out.

## Logout

Logout increments the user's session version and clears the browser session. This invalidates the previous session version for subsequent authenticated requests.

## Safe handling

- Do not copy session cookies into bug reports or chat messages.
- Use HTTPS in deployed environments.
- Keep the application secret key private and stable across normal restarts.
- Configure cookie security attributes appropriately for the deployment topology.
- Re-authenticate after a session expires or is invalidated.

This guide reflects the current server-side session model and should be updated when authentication behavior changes.
