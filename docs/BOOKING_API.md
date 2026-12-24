
# HomeEase Booking API – Proposed Contract

> Status: Proposal only. Requires backend team confirmation.

## 1. Create Booking

POST /bookings/api

Purpose:
Submit a new service booking.

Proposed request fields:
- service_id
- scheduled_at

Expected response:
- booking_id
- service_id
- scheduled_at
- status

## 2. Get Customer Booking History

GET /bookings/api

Purpose:
Retrieve bookings belonging to the authenticated customer.

Expected response:
- booking_id
- service_name
- scheduled_at
- status

## 3. Get Booking Details

GET /bookings/api/<booking_id>

Purpose:
Retrieve details of a specific customer booking.

## 4. Cancel Booking

POST /bookings/api/<booking_id>/cancel

Purpose:
Request cancellation of an eligible booking.

Cancellation must follow the approved booking lifecycle rules.

## 5. Error Handling

Possible responses:
- 400 – Invalid booking request.
- 401 – Authentication required.
- 404 – Booking or service not found.
- 409 – Booking conflict or invalid status transition.
- 500 – Internal server error.

## 6. Backend Dependencies

The following details require backend team confirmation:
- Booking database model and field names.
- API endpoint paths.
- Authentication and customer ownership rules.
- Response JSON structure.
- Booking status values.
- Cancellation and availability rules.