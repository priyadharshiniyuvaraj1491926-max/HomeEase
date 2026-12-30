# Manual regression checklist

Run this checklist against a local or staging environment after a significant change.

## Public pages

- [ ] Home page loads without console errors.
- [ ] Service catalogue displays active services, indicative prices, and estimated durations.
- [ ] Search returns matching services and a no-results state for unmatched text.
- [ ] Unknown routes display the not-found page.

## Authentication

- [ ] A new customer can register with valid details.
- [ ] Duplicate email registration is rejected with a clear message.
- [ ] A customer can sign in and refresh without losing the session.
- [ ] Invalid credentials do not reveal whether an account exists.
- [ ] Logout returns the customer to a signed-out state.

## Booking

- [ ] Signed-out users are asked to sign in before booking.
- [ ] A future date and time can be submitted.
- [ ] Past or invalid date/time values are rejected.
- [ ] The booking appears in the signed-in customer's history.
- [ ] A customer cannot view another customer's booking.
- [ ] Eligible bookings can be cancelled.

## Profile and administration

- [ ] A customer can update their display name.
- [ ] Customer accounts cannot access admin endpoints.
- [ ] Admin actions produce audit events.

Record the build identifier, environment, tester, date, and any failed step when using this checklist for a release.
