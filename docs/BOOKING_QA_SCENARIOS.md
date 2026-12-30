# Booking workflow QA scenarios

| ID | Scenario | Steps | Expected result |
|---|---|---|---|
| BK-01 | Signed-in customer books an active service | Select service, choose future date/time, submit | Booking is created with pending status. |
| BK-02 | Visitor starts booking while signed out | Select Book this service | Visitor is directed to sign in. |
| BK-03 | Past date is selected | Submit a past date/time | UI or API rejects the request. |
| BK-04 | Date has no timezone in API request | Send an ISO date without offset | API returns a validation error. |
| BK-05 | Unknown service is selected | Submit an unknown service ID | API rejects the unavailable service. |
| BK-06 | Customer opens booking history | Sign in and open history | Only the signed-in customer's bookings appear. |
| BK-07 | Another customer requests a booking | Sign in as a different customer | Original customer's booking is not returned. |
| BK-08 | Pending booking is cancelled | Cancel an owned pending booking | Status changes to cancelled. |
| BK-09 | Unknown booking is cancelled | Submit a nonexistent booking ID | API returns not found. |
| BK-10 | Anonymous user requests booking history | Call the endpoint without a session | API returns authentication required. |

Record test data using synthetic accounts only. Clean up test databases after execution and never use real customer records in QA evidence.
