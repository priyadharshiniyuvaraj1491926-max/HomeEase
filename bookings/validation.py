from datetime import datetime, timezone


def validate_service_id(value):
    try:
        service_id = int(value)
    except (TypeError, ValueError):
        raise ValueError("Service ID must be a valid integer.")

    if isinstance(value, bool) or service_id <= 0:
        raise ValueError("Service ID must be greater than zero.")

    return service_id


def validate_scheduled_at(value, now=None):
    if not isinstance(value, str) or not value.strip():
        raise ValueError("Booking date and time are required.")

    try:
        scheduled_at = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
    except ValueError:
        raise ValueError("Enter a valid ISO 8601 booking date and time.")

    if scheduled_at.tzinfo is None or scheduled_at.utcoffset() is None:
        raise ValueError("Booking date and time must include a timezone.")

    current_time = now or datetime.now(timezone.utc)

    if scheduled_at <= current_time:
        raise ValueError("Booking date and time must be in the future.")

    return scheduled_at


def validate_booking_request(payload, now=None, service_lookup=None):
    if not isinstance(payload, dict):
        raise ValueError("Booking request must be a valid JSON object.")

    service_id = validate_service_id(payload.get("service_id"))
    scheduled_at = validate_scheduled_at(payload.get("scheduled_at"), now)

    if service_lookup is not None:
        service = service_lookup(service_id)

        if service is None:
            raise ValueError("Selected service is unavailable.")

    return {
        "service_id": service_id,
        "scheduled_at": scheduled_at,
    }
