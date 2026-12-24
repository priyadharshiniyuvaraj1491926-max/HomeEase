
# HomeEase – Booking Lifecycle

## 1. Purpose

This document describes the proposed booking lifecycle, status transitions, validation rules and cancellation rules for HomeEase.

These rules are proposals and must be aligned with the backend API and database contract before implementation.

## 2. Proposed Booking Statuses

| Status | Description |
|---|---|
| Pending | Booking request is submitted and awaiting confirmation. |
| Confirmed | Booking request is accepted. |
| In Progress | Service work has started. |
| Completed | Service has been completed. |
| Cancelled | Booking has been cancelled. |

## 3. Proposed Status Transitions

- Pending → Confirmed
- Pending → Cancelled
- Confirmed → In Progress
- Confirmed → Cancelled
- In Progress → Completed

Completed and Cancelled are terminal states.

No further status changes should be allowed after a terminal state.

## 4. Proposed Cancellation Rules

1. Customers can request cancellation while a booking is Pending or Confirmed.
2. Cancellation is not allowed after the service has started.
3. Completed bookings cannot be cancelled.
4. Cancelled bookings cannot be reopened.
5. Cancellation must be validated on the backend.

## 5. Booking Validation Rules

- Service ID must be a valid positive integer.
- Selected service must exist and be active.
- Booking date and time must be valid ISO 8601 values.
- Booking date and time must include a timezone.
- Booking date and time must be in the future.
- Invalid booking requests must be rejected.

## 6. Testing Requirements

- Valid booking request.
- Invalid service ID.
- Inactive or unavailable service.
- Past booking date.
- Booking date without timezone.
- Allowed status transition.
- Rejected status transition.
- Cancellation before service starts.
- Cancellation after service starts.
- Cancellation of completed booking.

## 7. Backend Integration Dependency

Booking database fields, API endpoints, status values and persistence rules must be aligned with the backend contract owned by the backend team before implementation.
