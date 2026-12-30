# Authentication QA scenarios

| ID | Scenario | Expected result |
|---|---|---|
| AU-01 | Register with valid name, email, and password | Account is created and signed in. |
| AU-02 | Register with malformed email | Request is rejected with a validation response. |
| AU-03 | Register with a password below minimum length | Request is rejected. |
| AU-04 | Register with an email already in use | Conflict response is returned. |
| AU-05 | Register using different email letter casing | Duplicate account is still detected. |
| AU-06 | Sign in with valid credentials | Customer session is created. |
| AU-07 | Sign in with invalid credentials | Generic authentication failure is returned. |
| AU-08 | Load current-user endpoint while signed in | Public account details are returned. |
| AU-09 | Load current-user endpoint anonymously | Authentication-required response is returned. |
| AU-10 | Sign out and reuse prior session | Prior session is rejected. |
| AU-11 | Customer calls administrator API | Forbidden response is returned. |

Use synthetic test accounts and verify response bodies do not contain password hashes or session secrets.
